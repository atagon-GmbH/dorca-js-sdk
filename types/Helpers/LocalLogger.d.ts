export declare const Errors: {
    message: (msg: any, bucketName?: any, errorTrace?: any) => {
        success: boolean;
        error: any;
        errorCode: string;
    };
};
export declare const Log: {
    info: (msg: any) => void;
};
