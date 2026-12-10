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
exports.ZodValidationPipe = void 0;
const common_1 = require("@nestjs/common");
const zod_1 = require("zod");
const nestjs_i18n_1 = require("nestjs-i18n");
let ZodValidationPipe = class ZodValidationPipe {
    constructor(i18n) {
        this.i18n = i18n;
    }
    async transform(value, { metatype }) {
        if (!metatype || !metatype.schema) {
            return value;
        }
        try {
            return await metatype.schema.parseAsync(value);
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const translatedErrors = {};
                const details = [];
                const lang = nestjs_i18n_1.I18nContext.current()?.lang;
                for (const err of error.errors) {
                    const key = err.path.join('.') || 'body';
                    const i18nKey = err.message;
                    const { ...args } = err;
                    let translated = String(await this.i18n.translate(i18nKey, { lang, args }));
                    if (translated === i18nKey) {
                        translated = await this.i18n.translate('common.validation_field_unknown', { lang, args: { field: key } });
                    }
                    translatedErrors[key] = translated;
                    details.push({ field: key, message: translated });
                }
                const summary = await this.i18n.translate('validation.failed', {
                    lang,
                });
                throw new common_1.BadRequestException({
                    statusCode: 400,
                    message: summary,
                    errors: translatedErrors,
                    details,
                });
            }
            throw error;
        }
    }
};
exports.ZodValidationPipe = ZodValidationPipe;
exports.ZodValidationPipe = ZodValidationPipe = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_i18n_1.I18nService])
], ZodValidationPipe);
//# sourceMappingURL=zod-validation.pipe.js.map