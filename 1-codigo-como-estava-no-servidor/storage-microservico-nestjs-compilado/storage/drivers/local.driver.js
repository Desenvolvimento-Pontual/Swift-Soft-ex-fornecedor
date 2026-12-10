"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalStorageDriver = void 0;
const fs_1 = require("fs");
const path_1 = require("path");
const stream_1 = require("stream");
const mime_types_1 = require("mime-types");
class LocalStorageDriver {
    constructor(root) {
        this.root = root;
    }
    abs(key) {
        return (0, path_1.join)(this.root, key);
    }
    async put({ key, body }) {
        const full = this.abs(key);
        (0, fs_1.mkdirSync)((0, path_1.dirname)(full), { recursive: true });
        await new Promise((resolve, reject) => {
            const ws = (0, fs_1.createWriteStream)(full);
            const rs = Buffer.isBuffer(body) ? stream_1.Readable.from(body) : body;
            rs.pipe(ws).on('finish', resolve).on('error', reject);
        });
        return { key, path: full };
    }
    async getStream(key) {
        const full = this.abs(key);
        const st = (0, fs_1.statSync)(full);
        return {
            stream: (0, fs_1.createReadStream)(full),
            contentLength: st.size,
            contentType: (0, mime_types_1.lookup)(full) || 'application/octet-stream',
        };
    }
    async delete(key) {
        const fs = await Promise.resolve().then(() => require('fs/promises'));
        const full = this.abs(key);
        if ((0, fs_1.existsSync)(full))
            await fs.unlink(full);
    }
    async exists(key) {
        const fs = await Promise.resolve().then(() => require('fs/promises'));
        try {
            await fs.access(this.abs(key));
            return true;
        }
        catch {
            return false;
        }
    }
}
exports.LocalStorageDriver = LocalStorageDriver;
//# sourceMappingURL=local.driver.js.map