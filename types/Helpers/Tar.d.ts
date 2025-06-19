declare const Tar: {
    extract: (sourceFile: any, targetFolder: any, options?: {}) => Promise<{
        success: boolean;
        error: any;
        errorCode: string;
    } | {
        success: boolean;
        error: string;
    } | {
        error?: undefined;
        success: boolean;
    }>;
    pack: (sourceFolder: any, targetFile: any, filter: any) => Promise<{
        success: boolean;
        error: any;
        errorCode: string;
    } | {
        success: boolean;
        error: string;
    } | {
        error?: undefined;
        success: boolean;
    }>;
};
export default Tar;
