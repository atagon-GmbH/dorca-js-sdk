declare const SourceHandlerBrowser: (accessToken: any, apiEndpoint?: string) => {
    uploadCode: (deploymentId: any, source: any) => Promise<{
        success: boolean;
        error: any;
        errorCode: string;
    } | {
        success: boolean;
        key: any;
    }>;
    getUploadURL: (fileName: any) => Promise<any>;
};
export default SourceHandlerBrowser;
