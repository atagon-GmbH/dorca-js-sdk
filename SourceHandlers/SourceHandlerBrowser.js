/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */


import {createApi, Util} from "../Helpers/Utilities.js";
import {Errors} from "../Helpers/LocalLogger.js";
import {backendURL} from "../Constants.js";


const SourceHandlerBrowser = function (accessToken, apiEndpoint = backendURL) {
    const api = createApi(accessToken, apiEndpoint)


    async function getUploadURL(fileName) {
        return api('/api/v3/source/getUploadURL', {
            fileName: fileName,
        })
    }


    async function uploadCode(deploymentId, source) {
        if (Util.strings.isEmpty(source)) {
            return Errors.message(`The source is empty. (source: ${source})`)
        }

        if (source.startsWith("https://") || source.startsWith("http://") || source.startsWith("git@")) {
            return {success: true, key: source}
        }

        if (source.startsWith("upload://")) {
            return {success: true, key: source}
        }

        if (source.startsWith("registry://")) {
            return {success: true, key: source}
        }

        // docker image references are passed through to the server
        if (source === source.toLowerCase() && !source.endsWith(".tar") && !source.startsWith("./") && !source.startsWith("/")) {
            return {success: true, key: source}
        }


        return Errors.message(`Failed to find source on local file system. If you want to use GitHub as a source, start your source with https://: ${source} `)


    }


    return {
        uploadCode,
        getUploadURL
    }
}


export default SourceHandlerBrowser;