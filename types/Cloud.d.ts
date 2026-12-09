declare const Cloud: (accessToken: any, apiEndpoint?: string) => {
    deploy: (options?: {}) => Promise<any>;
    deployStatus: (jobId: any) => Promise<any>;
    getDeploymentLogs: (deploymentId: any) => Promise<any>;
    logDeploymentMessage: (deploymentId: any, message: any) => Promise<any>;
    list: (elementType?: string) => Promise<any>;
    addSecret: (name: any, value: any) => Promise<any>;
    removeSecret: (name: any) => Promise<any>;
    listSecrets: () => Promise<any>;
    getDomainTarget: (domainName: any) => Promise<any>;
    use: (elementId: any) => {
        info: () => Promise<any>;
        remove: () => Promise<any>;
        addMount: (volumeName: any, volumePath: any, volumeSize: any) => Promise<any>;
        removeMount: (volumeName: any) => Promise<any>;
        listMounts: () => Promise<any>;
        addVariable: (variableName: any, variableValue: any) => Promise<any>;
        removeVariable: (variableName: any) => Promise<any>;
        listVariables: () => Promise<any>;
        addDomain: (domainName: any) => Promise<any>;
        removeDomain: (domainName: any) => Promise<any>;
        listDomains: () => Promise<any>;
        getLogs: () => Promise<any>;
        action: (actionName: any) => Promise<any>;
        onLogChange: (callback: any) => {
            unsubscribe: () => void;
            reFetch: () => Promise<void>;
        };
        getDomainTarget: (domainName: any) => Promise<any>;
    };
    find: (searchString: any, elementType?: string) => Promise<any>;
    uploadOrFetchCode: (deploymentId: any, source: any) => Promise<any>;
    deployUpload: (options: any) => Promise<any>;
    cloudStatus: () => Promise<any>;
    getUploadURL: () => Promise<any>;
    checkToken: () => Promise<any>;
    getProfile: () => Promise<any>;
};
export default Cloud;
