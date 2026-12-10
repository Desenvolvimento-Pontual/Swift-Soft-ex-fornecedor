"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContentLanguageInterceptor = void 0;
const common_1 = require("@nestjs/common");
const nestjs_i18n_1 = require("nestjs-i18n");
let ContentLanguageInterceptor = class ContentLanguageInterceptor {
    intercept(ctx, next) {
        const res = ctx.switchToHttp().getResponse();
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        if (lang)
            res.setHeader('Content-Language', lang);
        return next.handle();
    }
};
exports.ContentLanguageInterceptor = ContentLanguageInterceptor;
exports.ContentLanguageInterceptor = ContentLanguageInterceptor = __decorate([
    (0, common_1.Injectable)()
], ContentLanguageInterceptor);
//# sourceMappingURL=content-language.interceptor.js.map