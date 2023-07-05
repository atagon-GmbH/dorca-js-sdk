/*
 * Copyright (c) 2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

async function getSourceHandler(...args) {

    const isNode = typeof process !== "undefined" && !!process.versions?.node;
    if (isNode) {
        const {default: SourceHandlerNode} = await import("./SourceHandlerNode.js");

        return SourceHandlerNode(...args)
    }
    const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";

    if (isBrowser) {
        const {default: SourceHandlerBrowser} = await import("./SourceHandlerBrowser.js");
        return SourceHandlerBrowser(...args)
    }

    throw new Error("Unsupported runtime environment");
}


export default getSourceHandler;