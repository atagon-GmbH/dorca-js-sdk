/*
 * Copyright (c) 2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {Util} from "../Helpers/Utilities.js";
import Cloud from "../Cloud.js";

function getMarkerId(log) {
    const trimmed = (log ?? "").trim()
    if (trimmed.startsWith("[:[:[") && trimmed.endsWith("]:]:]")) {
        return trimmed.replaceAll("[:[:[", "").replaceAll("]:]:]", "").trim()
    }
    return null
}

export function getOnLogChange(accessToken, apiEndpoint, elementId, callback) {
    let lastLogLength = 0
    let isFetching = false

    // elementId -> { lastLogLength, depth } for every sub element discovered in the logs
    const subElements = new Map()

    function useElement(id) {
        return Cloud(accessToken, apiEndpoint).use(id)
    }

    function registerSubElement(subElementId, parentDepth) {
        if (Util.strings.isEmpty(subElementId)) return null
        if (subElements.has(subElementId)) return null

        const depth = parentDepth + 1
        subElements.set(subElementId, {lastLogLength: 0, depth})
        return {subElementId, depth}
    }

    async function fetchSubElement(subElementId, depth, entries, queue) {
        const state = subElements.get(subElementId)
        if (state === undefined) return

        const subResult = await useElement(subElementId).getLogs()
        if (!subResult?.success) {
            entries.push({
                log: `✗ Failed to get logs for element: ${subElementId} (${subResult?.error ?? "unknown error"})`,
                depth: depth,
                isError: true
            })
            return
        }

        const newLogs = (subResult.logs ?? []).slice(state.lastLogLength)
        state.lastLogLength += newLogs.length

        for (const entry of newLogs) {
            const nestedId = getMarkerId(entry?.log)
            if (nestedId) {
                entries.push({...entry, log: entry?.log ?? nestedId, subElement: nestedId, depth: depth})
                const nested = registerSubElement(nestedId, depth)
                if (nested) queue.push(nested)
                continue
            }
            entries.push({...entry, depth: depth})
        }
    }

    async function reFetch() {
        if (isFetching) return
        isFetching = true

        try {
            const logData = await useElement(elementId).getLogs()

            if (Util.strings.isEmpty(callback)) return
            if (typeof callback !== "function") return
            if (!logData?.logs) return

            const newLogs = logData.logs.slice(lastLogLength)
            lastLogLength += newLogs.length

            const entries = []
            const queue = []

            for (const entry of newLogs) {
                const subElementId = getMarkerId(entry?.log)
                if (subElementId) {
                    entries.push({...entry, log: entry?.log ?? subElementId, subElement: subElementId, depth: 0})
                    registerSubElement(subElementId, 0)
                    continue
                }
                entries.push({...entry, depth: 0})
            }

            // Re-queue every known sub element so their logs keep streaming live.
            for (const [subElementId, state] of subElements) {
                queue.push({subElementId, depth: state.depth})
            }

            while (queue.length > 0) {
                const {subElementId, depth} = queue.shift()
                await fetchSubElement(subElementId, depth, entries, queue)
            }

            if (entries.length > 0) {
                await callback({...logData, logs: entries})
            }
        } finally {
            isFetching = false
        }
    }

    let interval = null

    setTimeout(() => {
        interval = setInterval(async () => {
            reFetch()
        }, 5000)

        interval.unref()

    }, 5000)

    return {
        unsubscribe: () => {
            reFetch()
            if (!Util.strings.isEmpty(interval)) {
                clearInterval(interval)
            }
        },
        reFetch: reFetch
    }
}
