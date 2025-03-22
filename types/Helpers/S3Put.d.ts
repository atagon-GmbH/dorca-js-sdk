/**
 * Streams a file to S3 via a presigned PUT URL without buffering the body in memory.
 * @param {string} presignedUrl
 * @param {import("stream").Readable} stream
 * @param {{contentType?: string, contentLength?: number}} [options]
 * @returns {Promise<{status: number, body: string}>}
 */
declare function s3Put(presignedUrl: string, stream: import("stream").Readable, { contentType, contentLength }?: {
    contentType?: string;
    contentLength?: number;
}): Promise<{
    status: number;
    body: string;
}>;
export default s3Put;
