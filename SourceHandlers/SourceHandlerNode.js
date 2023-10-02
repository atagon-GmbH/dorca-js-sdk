/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import fs from "node:fs";
import {createApi, Util} from "../Helpers/Utilities.js";
import path from "path";
import {glob} from "glob";
import Tar from "../Helpers/Tar.js";
import envPaths from "../Helpers/getPaths.js";
import {nanoid} from "nanoid";
import {Errors} from "../Helpers/LocalLogger.js";
import Log from "../Helpers/Log.js";
import {backendURL} from "../Constants.js";

const paths = envPaths('atagon-cloud-sdk');

const SourceHandlerNode = function (accessToken, apiEndpoint = backendURL) {
    const api = createApi(accessToken, apiEndpoint)


    async function getUploadURL(fileName) {
        return api('/api/v3/source/getUploadURL', {
            fileName: fileName,
        }, {}, {}, 3)
    }

    async function uploadTar(filePath, deploymentId) {
        if (!fs.existsSync(filePath)) {
            return Errors.message(`The file does not exist. (filePath:${filePath})`)
        }

        let stats = fs.statSync(filePath)
        let fileSizesMB = stats.size / (1024 * 1024)

        if (fileSizesMB > 10000) {
            return Errors.message(`The file is to large the limit is 10.000MB. (filePath: ${filePath}, size: ${fileSizesMB}MB)`)
        }

        let fileName = path.basename(filePath);

        let result = await getUploadURL(fileName)
        if (!result?.success) return result;

        try {
            let fileStream = fs.createReadStream(filePath, {
                highWaterMark: 1024 * 1024, // 1MB
            })

            let res = await Util.API.uploadFile(filePath, result.url, fileStream)

            return {success: true, data: res.data, key: result.key}
        } catch (err) {
            return Errors.message(err?.response?.data ?? err?.message ?? "Unknown error")
        }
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


        // if tar exists, upload tar
        if (source.endsWith(".tar")) {
            if (!fs.existsSync(source)) {
                return Errors.message(`The source tar file could not be found. (source: ${source})`)
            }
            Log.info(`Start uploading Tar file source: ${source} `)
            return uploadTar(source, deploymentId)

        }

        // if folder exists upload folder
        if (fs.existsSync(source)) {
            Log.info(`Start uploading local source: ${source} `)

            let tempPath = path.join(paths.temp, "temp-" + nanoid(7)) + "/"
            let targetTar = tempPath + "raw.tar"

            // create temp folders
            fs.mkdirSync(tempPath, {recursive: true});
            Log.info(`Start creating tar file from source folder (source:"${source}", targetTar:"${targetTar}") `)

            let filesToIgnore = []
            let hasCloudIgnoreFile = fs.existsSync(".cloudignore")
            // use gitignore to ignore some folder or files and skip the upload
            let getGitIgnoreFile = async (filePath, rootPath) => {
                let ignorePatterns = [];

                let gitIgnorePath = path.join(source, filePath)

                if (fs.existsSync(gitIgnorePath)) {
                    let gitIgnoreFile = fs.readFileSync(gitIgnorePath, 'utf-8')
                    let ignorePatterns = gitIgnoreFile.split('\n').map(line => line.trim()).filter(line => line && !line.startsWith('#'))
                    const files = await glob(ignorePatterns, {
                        root: rootPath,
                        nodir: false,
                        dot: true
                    })
                    filesToIgnore.push(...files)
                }
            }


            if (hasCloudIgnoreFile) {
                await getGitIgnoreFile(".cloudignore", source)
            } else {
                // add the dockerignore of this folder
                await getGitIgnoreFile(".dockerignore", source)
            }


            // remove useless files
            const fileFilter = (path) => {

                // dont pack node_modules folder
                if (path.includes("node_modules")) {
                    return false
                }

                // don't pack the content of the git ignore
                if (filesToIgnore.some(key => path.startsWith(key))) {
                    return false
                }
                // dont pack next server folder
                if (path.includes(".next")) {
                    return false
                }

                // dont pack ide settings folder
                if (path.includes(".idea")) {
                    return false
                }
                // dont pack git  folder
                if (path.includes(".git")) {
                    return false
                }
                // dont pack git  folder
                if (path.includes("/.venv/")) {
                    return false
                }

                return true

            }

            // tar all the code directly from the source folder
            let tarRes = await Tar.pack(source, targetTar, fileFilter)
            if (!tarRes.success) return tarRes

            let tarFileSize = fs.statSync(targetTar).size;

            let tarSizeMB = (tarFileSize / (1024 * 1024)).toFixed(2)
            Log.info(`Tar file created. Size: ${tarSizeMB}MB. (targetTar: "${targetTar}")`)
            Log.info(`Start upload of tar file to server (targetTar: "${targetTar}",deploymentId: "${deploymentId}")`)

            // uploade the code
            let result = await uploadTar(targetTar, deploymentId)
            // clean up temp folder
            fs.rmSync(tempPath, {recursive: true, force: true});

            if (!result.success) {
                Log.info(`Source Code Upload Failed. ${result?.error ?? ""}`)
                return result
            }


            Log.info(`Source Code Upload Done `)

            return result
        }

        return Errors.message(`Failed to find source on local file system. If you want to use GitHub as a source, start your source with https://: ${source} `)


    }


    return {
        uploadCode
    }
}


export default SourceHandlerNode;