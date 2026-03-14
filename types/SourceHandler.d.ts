declare const SourceHandler: (accessToken: any, apiEndpoint?: string) => {
    uploadTar: (filePath: any, deploymentId: any) => Promise<any>;
    uploadCode: (deploymentId: any, source: any) => Promise<any>;
};
export default SourceHandler;
