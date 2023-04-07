/*
 * Copyright (c) 2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import * as tar from "tar";
import fs, {createReadStream, createWriteStream} from "fs";
import {Writable} from "stream";
import path from "path";
import {Errors} from "./LocalLogger.js";

const fs2 = fs.promises;

const Tar = function () {

    async function extract(sourceFile, targetFolder, options = {}) {
        if (!fs.existsSync(sourceFile)) {
            return {success: false, error: `The tar input sourceFile was not found. (sourceFile: ${sourceFile})`};
        }

        await fs2.mkdir(targetFolder, {recursive: true});

        try {
            await tar.extract({
                ...options,
                input: createReadStream(sourceFile, {
                    highWaterMark: 4 * 1024 * 1024, // 4 MiB
                    signal: AbortSignal.timeout(10 * 60_000)
                }),
                cwd: targetFolder,
                filter: (entryPath, entry) => {
                    // For security reasons, we only extract files and directories; otherwise, symlinks can be used to perform malicious actions.
                    if ('type' in entry) {
                        return entry.type === 'File' || entry.type === 'Directory';
                    }
                }
            });
            return {success: true};
        } catch (err) {
            return Errors.message("The Tar extract ran into an error", null, err);
        }

    }

    async function pack(sourceFolder, targetFile, filter) {
        if (!fs.existsSync(sourceFolder)) {
            return {success: false, error: `The tar input sourceFolder was not found. (sourceFolder: ${sourceFolder})`};
        }

        const resolvedSource = path.resolve(sourceFolder);
        const resolvedTarget = path.resolve(targetFile);
        if (resolvedTarget === resolvedSource || resolvedTarget.startsWith(resolvedSource + path.sep)) {
            return {
                success: false,
                error: `The tar output targetFile is inside the sourceFolder and would be packed into itself. (sourceFolder: ${sourceFolder}, targetFile: ${targetFile})`
            };
        }


        await fs2.mkdir(path.dirname(targetFile), {recursive: true});

        try {
            const archive = tar.create({cwd: sourceFolder, filter, gzip: {level: 6}}, ["./"]);

            await archive.pipeTo(
                Writable.toWeb(createWriteStream(targetFile, {
                    highWaterMark: 4 * 1024 * 1024 // 4 MiB
                })),
                {signal: AbortSignal.timeout(10 * 60_000)}
            );

            return {success: true};
        } catch (err) {
            return Errors.message("The Tar pack ran into an error", null, err);
        }

    }

    return {extract, pack};
}();


export default Tar;