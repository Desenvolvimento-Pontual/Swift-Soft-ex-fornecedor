"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.S3StorageDriver = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
class S3StorageDriver {
    constructor(opts) {
        this.client = new client_s3_1.S3Client({
            region: opts.region,
            endpoint: opts.endpoint || undefined,
            forcePathStyle: !!opts.forcePathStyle,
        });
        this.bucket = opts.bucket;
    }
    async put({ key, body, contentType, contentLength }) {
        const res = await this.client.send(new client_s3_1.PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            Body: body,
            ContentType: contentType,
            ContentLength: contentLength,
        }));
        return { key, bucket: this.bucket, etag: res.ETag };
    }
    async getStream(key) {
        const head = await this.client.send(new client_s3_1.HeadObjectCommand({ Bucket: this.bucket, Key: key }));
        const res = await this.client.send(new client_s3_1.GetObjectCommand({ Bucket: this.bucket, Key: key }));
        return {
            stream: res.Body,
            contentLength: head.ContentLength,
            contentType: head.ContentType,
            metadata: head.Metadata,
        };
    }
    async delete(key) {
        await this.client.send(new client_s3_1.DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
    }
}
exports.S3StorageDriver = S3StorageDriver;
//# sourceMappingURL=s3.driver.js.map