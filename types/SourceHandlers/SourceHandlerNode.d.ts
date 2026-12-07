declare const SourceHandlerNode: (accessToken: any, apiEndpoint?: string) => {
    uploadCode: (deploymentId: any, source: any) => Promise<any>;
};
export default SourceHandlerNode;
