/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import axios from "axios";
import axiosRetry from "axios-retry";
import fs from "node:fs";


const client = axios.create();

client.interceptors.response.use((response) => {
    if (response.data?.success === false) {
        return Promise.reject(new axios.AxiosError(
            response.data.error ?? "The API reported a failure.",
            "ERR_API_SUCCESS_FALSE",
            response.config,
            response.request,
            response
        ));
    }

    return response
});

axiosRetry(client, {
    shouldResetTimeout: true,
    retryCondition: (error) => error?.code === "ERR_API_SUCCESS_FALSE"
        || axiosRetry.isNetworkError(error)
        || [408, 429].includes(error?.response?.status)
        || (error?.response?.status >= 500 && error?.response?.status <= 599),
    retryDelay: (retryCount) => retryCount * 1000
});

const Util = function () {

    const API = function () {

        async function callAPI(urlPath, parameter, body, inputMethod = "POST", headers, retries = 0) {
            let method = inputMethod.toLowerCase()

            if (headers === null || headers === undefined) {
                headers = {'Content-Type': 'application/json'}
            }


            const params = new URLSearchParams(parameter);

            let fullURL = urlPath + "?" + params.toString()

            try {
                let result = await client({
                    method: method,
                    url: fullURL,
                    data: body,
                    headers: headers,
                    maxContentLength: Infinity,
                    maxBodyLength: Infinity,
                    signal: AbortSignal.timeout(120000),
                    'axios-retry': {
                        retries: retries
                    }
                })
                // check if the result is valid
                if (result?.data === undefined || result?.data === null) {
                    return {success: false, error: "The server did not return anything."}
                }

                return result.data
            } catch (error) {
                //  console.error("API call failed:", error?.message ?? error, urlPath);

                let errMsg = error?.message || "Unknown error";

                if (axios.isAxiosError(error)) {
                    if (error.response && error.response.data !== undefined) {
                        errMsg = error.response.data;
                    } else if (error.request) {
                        errMsg = error.code === 'ECONNABORTED' ? "Connection Timeout" : "Network Error: No response received";
                    } else {
                        errMsg = `Request Setup Error: ${error.message}`;
                    }
                }

                if (errMsg === null || typeof errMsg !== 'object') {
                    errMsg = {error: errMsg};
                }

                let errorMessage = errMsg.error ?? errMsg.message ?? "Unknown error";
                if (errorMessage !== null && typeof errorMessage === 'object') {
                    errorMessage = JSON.stringify(errorMessage);
                }

                return {success: false, ...errMsg, error: `${errorMessage} fullURL: ${fullURL}`, url: fullURL};
            }

        }

        function createApi(accessToken, apiEndpoint) {
            if (strings.isEmpty(apiEndpoint)) {
                throw new Error("The apiEndpoint is not set.")
            }

            return (url, body, parameter = {}, headers = {}, retries = 0) => {
                const fullUrl = apiEndpoint.replace(/\/$/, '') + url;
                const authHeaders = {
                    ...headers,
                    'Authorization': accessToken
                };

                return callAPI(fullUrl, parameter, body, "POST", authHeaders, retries);
            };
        }

        function uploadFile(filePath, url, stream) {
            const uploadClient = axios.create()

            axiosRetry(uploadClient, {
                retries: 4,
                shouldResetTimeout: true,
                retryDelay: (retryCount) => retryCount * 1000,
                retryCondition: (error) => {
                    const status = error?.response?.status
                    return axiosRetry.isNetworkError(error) || status === 408 || status === 429 || status >= 500
                },
                onRetry: (retryCount, error, requestConfig) => {
                    requestConfig.data?.destroy?.()
                    requestConfig.data = fs.createReadStream(filePath, {highWaterMark: 1024 * 1024})
                }
            })

            return uploadClient.put(url, stream, {
                headers: {
                    'Content-Type': 'application/octet-stream',
                    'Content-Length': fs.statSync(filePath).size
                },
                maxBodyLength: Infinity,
                maxContentLength: Infinity
            })
        }

        return {callAPI: callAPI, createApi: createApi, uploadFile}

    }()


    const time = function () {
        function sleep(ms) {
            return new Promise((resolve) => {
                setTimeout(resolve, ms);
            });
        }

        /**
         * This returns as the current unix timestamp in seconds
         */
        function now() {
            return Date.now() / 1000
        }

        function addDays(time, numberOfDays = 0) {
            return time + (numberOfDays * 24 * 60 * 60)
        }

        function subDays(time, numberOfDays = 0) {
            return time - (numberOfDays * 24 * 60 * 60)
        }

        function addHours(time, numberOfHours = 0) {
            return time + (numberOfHours * 3600)
        }

        function subHours(time, numberOfHours = 0) {
            return time - (numberOfHours * 3600)
        }

        function addMinutes(time, numberOfMinutes = 0) {
            return time + (numberOfMinutes * 60)
        }

        function subMinutes(time, numberOfMinutes = 0) {
            return time - (numberOfMinutes * 60)
        }

        function asMinutes(time) {
            return time / 60
        }

        function timeout(promise, timeout, fallback, callback) {
            let timer = null;

            return Promise.race([new Promise((resolve, reject) => {
                timer = setTimeout(() => {
                    resolve(fallback)
                    if (callback !== undefined) {
                        callback()
                    }
                }, timeout);
                timer.unref()
                return timer;
            }), promise().then((value) => {
                clearTimeout(timer);
                return value;
            })]);
        }

        function runDelayed(callback, inSec) {
            let timeout = setTimeout(() => {
                callback()
            }, inSec * 1000)
            timeout.unref()
            return timeout
        }

        function runInterval(callback, inSec) {
            let interval = setInterval(() => {
                callback()
            }, inSec * 1000)
            return interval
        }


        return {
            sleep: sleep,
            now: now,
            addDays: addDays,
            subDays: subDays,
            addHours: addHours,
            subHours: subHours,
            addMinutes,
            subMinutes,
            asMinutes,
            timeout,
            runDelayed,
            runInterval
        }
    }()


    const strings = function () {
        function isUndefined(value) {
            return value === undefined || value === null || value.toString() === "undefined" || value.toString() === "null"
        }

        function isEmpty(value) {
            return isUndefined(value) || value === ""
        }


        return {isUndefined, isEmpty}
    }()


    return {API, time, strings}
}()

const callAPI = Util.API.callAPI
const createApi = Util.API.createApi

export {Util, callAPI, createApi}