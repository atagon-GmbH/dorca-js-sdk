/*
 * Copyright (c) 2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */


export const Errors = function () {

    function message(msg, bucketName = null, errorTrace = null) {
        console.error(msg)
        return {success: false, error: msg, errorCode: "none"}
    }


    return {message}
}()

export const Log = function () {
    function info(msg) {
        console.log(msg)
    }


    return {
        info
    }
}()