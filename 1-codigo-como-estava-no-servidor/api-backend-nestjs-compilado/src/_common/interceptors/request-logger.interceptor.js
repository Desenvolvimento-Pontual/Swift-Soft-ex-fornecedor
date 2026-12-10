"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var RequestLoggerInterceptor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestLoggerInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
let RequestLoggerInterceptor = RequestLoggerInterceptor_1 = class RequestLoggerInterceptor {
    constructor() {
        this.logger = new common_1.Logger(RequestLoggerInterceptor_1.name);
    }
    intercept(ctx, next) {
        const req = ctx.switchToHttp().getRequest();
        const res = ctx.switchToHttp().getResponse();
        const { method, url } = req;
        const start = Date.now();
        const onFinish = () => {
            const status = res.statusCode;
            const ms = Date.now() - start;
            const line = `${method} ${url} -> ${status} ${ms}ms`;
            if (status >= 500) {
                this.logger.error(line);
            }
            else if (status >= 400) {
                this.logger.warn(line);
            }
            else {
                this.logger.log(line);
            }
        };
        res.once('finish', onFinish);
        return next.handle().pipe((0, rxjs_1.tap)({
            error: (err) => this.logger.error(`${method} ${url} ERR(${Date.now() - start}ms): ${err?.message}`),
        }));
    }
};
exports.RequestLoggerInterceptor = RequestLoggerInterceptor;
exports.RequestLoggerInterceptor = RequestLoggerInterceptor = RequestLoggerInterceptor_1 = __decorate([
    (0, common_1.Injectable)()
], RequestLoggerInterceptor);
//# sourceMappingURL=request-logger.interceptor.js.map