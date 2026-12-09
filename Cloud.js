/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {createApi, Util} from "./Helpers/Utilities.js";
import {Errors} from "./Helpers/LocalLogger.js";
import {nanoid} from "nanoid";
import {getOnLogChange} from "./actions/LogChange.js";
import Log from "./Helpers/Log.js";
import {backendURL} from "./Constants.js";
import getSourceHandler from "./SourceHandlers/SourceHandler.js";


const Cloud = function (accessToken, apiEndpoint = backendURL) {
    const api = createApi(accessToken, apiEndpoint)


    async function deploy(options = {}) {
        try {
            options.deploymentId ??= nanoid(7)

            let {source, name, settings, deploymentId} = options

            Log.info(`Start Deployment...`)

            let uploadResult = await uploadCode(deploymentId, source)

            // start deployment
            if (!uploadResult.success) {
                Log.info(`The file upload failed. ${uploadResult?.error ?? ""}`)
                return {success: false, error: `The file upload failed. ${uploadResult?.error ?? ""}`}
            }

            options.source = uploadResult.key

            let startResult = await startDeploy(options)
            if (!startResult.success) return startResult

            let jobId = startResult.jobId

            Log.info(`Started deployment on the server (jobId: ${jobId})`)

            return await pollDeployStatus(jobId)
        } catch (e) {
            return Errors.message(`Unexpected error: ${e?.message}`, null, e)
        }

    }

    async function startDeploy(options) {
        return api('/api/v3/deploy', {options: options}, {}, {}, 3)
    }


    function deployStatus(jobId) {
        // retry 8 high on purpose to handel network failures
        return api('/api/v3/deploy/status', {jobId: jobId}, {}, {}, 8)
    }

    async function pollDeployStatus(jobId, log) {
        let maxIterations = 1000

        for (let i = 0; i < maxIterations; i++) {
            await Util.time.sleep(2500)

            let statusResult = await deployStatus(jobId)
            if (!statusResult.success) return statusResult

            if (statusResult.status === "done") {
                return statusResult.result
            }

        }

        return {
            success: false,
            error: `The deployment status polling timed out after ${maxIterations} attempts. (jobId: ${jobId})`
        }
    }


    async function uploadCode(deploymentId, source) {
        let sourceHandler = await getSourceHandler(accessToken, apiEndpoint);
        return sourceHandler.uploadCode(deploymentId, source)
    }

    async function getUploadURL() {
        let sourceHandler = await getSourceHandler(accessToken, apiEndpoint);
        return sourceHandler.getUploadURL("upload.tar")
    }


    function find(searchString, elementType = "all") {
        return api('/api/v3/find', {searchString: searchString, elementType: elementType}, {}, {}, 3)

    }


    function list(elementType = "all") {
        return api('/api/v3/list', {elementType: elementType}, {}, {}, 3)
    }

    function addSecret(name, value) {
        return api('/api/v3/secrets/add', {name: name, value: value}, {}, {}, 3)
    }

    function removeSecret(name) {
        return api('/api/v3/secrets/remove', {name: name}, {}, {}, 3)
    }

    function listSecrets() {
        return api('/api/v3/secrets/list', {}, {}, {}, 3)
    }

    function cloudStatus() {
        return api('/status', {}, {}, {}, 3)
    }

    function checkToken() {
        return api('/checkToken', {}, {}, {}, 3)
    }

    function getProfile() {
        return api('/api/v3/profile', {}, {}, {}, 3)
    }


    function getDomainTarget(domainName) {
        return api('/api/v3/getDomainTarget', {
            domainName: domainName,
        })
    }

    function use(elementId) {
        function info() {
            return api('/api/v3/element/info', {elementId: elementId}, {}, {}, 3)
        }

        function remove() {
            return api('/api/v3/element/remove', {elementId: elementId}, {}, {}, 3)
        }

        function addMount(volumeName, volumePath, volumeSize) {
            return api('/api/v3/element/addMount', {
                elementId: elementId,
                volumeName: volumeName,
                volumePath: volumePath,
                volumeSize: volumeSize,
            })
        }

        function removeMount(volumeName) {
            return api('/api/v3/element/removeMount', {
                elementId: elementId,
                volumeName: volumeName,
            }, {}, {}, 3)
        }

        function listMounts() {
            return api('/api/v3/element/listMounts', {elementId: elementId}, {}, {}, 3)
        }

        function addVariable(variableName, variableValue) {
            return api('/api/v3/element/addVariable', {
                elementId: elementId,
                variableName: variableName,
                variableValue: variableValue,
            })
        }

        function removeVariable(variableName) {
            return api('/api/v3/element/removeVariable', {
                elementId: elementId,
                variableName: variableName,
            }, {}, {}, 3)
        }

        function listVariables() {
            return api('/api/v3/element/listVariables', {elementId: elementId}, {}, {}, 3)
        }

        function addDomain(domainName) {
            return api('/api/v3/element/addDomain', {
                elementId: elementId,
                domainName: domainName,
            })
        }


        function removeDomain(domainName) {
            return api('/api/v3/element/removeDomain', {elementId: elementId, domainName: domainName}, {}, {}, 3)
        }

        function listDomains() {
            return api('/api/v3/element/listDomains', {elementId: elementId}, {}, {}, 3)
        }

        function getLogs() {
            return api('/api/v3/element/getLogs', {elementId: elementId}, {}, {}, 3)
        }

        function onLogChange(callback) {
            return getOnLogChange(accessToken, apiEndpoint, elementId, callback)
        }

        function action(actionName) {
            return api('/api/v3/element/action', {elementId: elementId, actionName: actionName}, {}, {}, 3)
        }


        return {
            info,
            remove,
            addMount,
            removeMount,
            listMounts,
            addVariable,
            removeVariable,
            listVariables,
            addDomain,
            removeDomain,
            listDomains,
            getLogs,
            action,
            onLogChange,
            getDomainTarget
        }
    }


    return {
        deploy,
        deployStatus,
        list,
        getDomainTarget,
        use,
        find: find,
        addSecret,
        removeSecret,
        listSecrets,
        uploadOrFetchCode: uploadCode,
        deployUpload: startDeploy,
        cloudStatus: cloudStatus,
        getUploadURL: getUploadURL,
        checkToken: checkToken,
        getProfile: getProfile,
    }
}


export default Cloud;