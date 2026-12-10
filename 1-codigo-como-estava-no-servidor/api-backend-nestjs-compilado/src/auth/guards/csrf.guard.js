"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CsrfGuard = void 0;
const common_1 = require("@nestjs/common");
const nestjs_i18n_1 = require("nestjs-i18n");
let CsrfGuard = class CsrfGuard {
    constructor(i18n) {
        this.i18n = i18n;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        if (request.path === '/auth/refresh' && request.method === 'POST') {
            const origin = request.headers.origin;
            const referer = request.headers.referer;
            if (process.env.NODE_ENV === 'production') {
                const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
                    'http://localhost:5173',
                    'http://localhost:3000',
                ];
                if (origin && !allowedOrigins.includes(origin)) {
                    const lang = nestjs_i18n_1.I18nContext.current()?.lang;
                    throw new common_1.UnauthorizedException(await this.i18n.translate('auth.csrf_origin_not_allowed', { lang }));
                }
                if (referer && origin) {
                    const refererUrl = new URL(referer);
                    const originUrl = new URL(origin);
                    if (refererUrl.origin !== originUrl.origin) {
                        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
                        throw new common_1.UnauthorizedException(await this.i18n.translate('auth.csrf_referer_mismatch', { lang }));
                    }
                }
            }
            if (!request.headers['x-requested-with']) {
                const lang = nestjs_i18n_1.I18nContext.current()?.lang;
                throw new common_1.UnauthorizedException(await this.i18n.translate('auth.csrf_missing_header', { lang }));
            }
        }
        return true;
    }
};
exports.CsrfGuard = CsrfGuard;
exports.CsrfGuard = CsrfGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_i18n_1.I18nService])
], CsrfGuard);
//# sourceMappingURL=csrf.guard.js.map