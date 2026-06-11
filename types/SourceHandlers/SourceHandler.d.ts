declare function getSourceHandler(...args: any[]): Promise<{
    uploadCode: (deploymentId: any, source: any) => Promise<any>;
}>;
export default getSourceHandler;
