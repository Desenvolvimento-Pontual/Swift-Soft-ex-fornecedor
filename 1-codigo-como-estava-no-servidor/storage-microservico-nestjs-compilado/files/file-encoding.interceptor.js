"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileEncodingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
let FileEncodingInterceptor = class FileEncodingInterceptor {
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const file = request.file;
        if (file && file.originalname) {
            const correctedName = this.fixFileNameEncoding(file.originalname);
            if (correctedName !== file.originalname) {
                console.log(`Filename encoding fixed: "${file.originalname}" -> "${correctedName}"`);
                file.originalname = correctedName;
            }
        }
        return next.handle().pipe((0, operators_1.tap)(() => {
            if (file && file.originalname) {
                console.log(`Final filename: ${file.originalname}`);
            }
        }));
    }
    fixFileNameEncoding(filename) {
        try {
            if (filename.includes('Ã') || filename.includes('Â')) {
                const buffer = Buffer.from(filename, 'latin1');
                const corrected = buffer.toString('utf8');
                if (corrected && !corrected.includes('Ã') && !corrected.includes('Â')) {
                    return corrected;
                }
            }
            if (filename.includes('%')) {
                try {
                    return decodeURIComponent(filename);
                }
                catch {
                }
            }
            return filename;
        }
        catch (error) {
            console.error('Error fixing filename encoding:', error);
            return filename;
        }
    }
};
exports.FileEncodingInterceptor = FileEncodingInterceptor;
exports.FileEncodingInterceptor = FileEncodingInterceptor = __decorate([
    (0, common_1.Injectable)()
], FileEncodingInterceptor);
//# sourceMappingURL=file-encoding.interceptor.js.map