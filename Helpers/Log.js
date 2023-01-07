/*
 * Copyright (c) 2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

const subscribersKey = '__LogsSubscribers';
if (!globalThis[subscribersKey]) {
    globalThis[subscribersKey] = new Set();
}

const Log = function () {


    const subscribers = globalThis[subscribersKey];

    function info(message) {
        subscribers.forEach(callback => {
            try {
                callback(message);
            } catch (e) {
            }
        });
    }

    function onChange(callback) {
        subscribers.add(callback);
        return function cancel() {
            subscribers.delete(callback);
        };
    }

    return {info, onChange}
}()

export default Log;

