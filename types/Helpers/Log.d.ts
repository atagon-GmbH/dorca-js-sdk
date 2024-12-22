declare const Log: {
    info: (message: any) => void;
    onChange: (callback: any) => () => void;
};
export default Log;
