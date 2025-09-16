declare const Util: {
    API: {
        callAPI: (urlPath: any, parameter: any, body: any, inputMethod: string, headers: any, retries?: number) => Promise<any>;
        createApi: (accessToken: any, apiEndpoint: any) => (url: any, body: any, parameter?: {}, headers?: {}, retries?: number) => Promise<any>;
        uploadFile: (filePath: any, url: any, stream: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    };
    time: {
        sleep: (ms: any) => Promise<any>;
        now: () => number;
        addDays: (time: any, numberOfDays?: number) => any;
        subDays: (time: any, numberOfDays?: number) => number;
        addHours: (time: any, numberOfHours?: number) => any;
        subHours: (time: any, numberOfHours?: number) => number;
        addMinutes: (time: any, numberOfMinutes?: number) => any;
        subMinutes: (time: any, numberOfMinutes?: number) => number;
        asMinutes: (time: any) => number;
        timeout: (promise: any, timeout: any, fallback: any, callback: any) => Promise<any>;
        runDelayed: (callback: any, inSec: any) => NodeJS.Timeout;
        runInterval: (callback: any, inSec: any) => NodeJS.Timeout;
    };
    strings: {
        isUndefined: (value: any) => boolean;
        isEmpty: (value: any) => boolean;
    };
};
declare const callAPI: (urlPath: any, parameter: any, body: any, inputMethod: string, headers: any, retries?: number) => Promise<any>;
declare const createApi: (accessToken: any, apiEndpoint: any) => (url: any, body: any, parameter?: {}, headers?: {}, retries?: number) => Promise<any>;
declare const retryResult: (description: string, task: (attempt: number) => Promise<any>, shouldRetry: (result: any) => boolean, attempts?: number) => Promise<any>;
declare const isPermanentAuthError: (error: any) => boolean;
declare const isRetryable: (error: any) => boolean;
export { Util, callAPI, createApi, retryResult, isPermanentAuthError, isRetryable };
