export declare function getOnLogChange(accessToken: any, apiEndpoint: any, elementId: any, callback: any): {
    unsubscribe: () => void;
    reFetch: () => Promise<void>;
};
