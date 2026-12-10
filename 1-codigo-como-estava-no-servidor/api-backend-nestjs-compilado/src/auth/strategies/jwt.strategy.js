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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtStrategy = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const passport_jwt_1 = require("passport-jwt");
const nestjs_i18n_1 = require("nestjs-i18n");
const account_block_service_1 = require("../account-block.service");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../administration/users/user.entity");
let JwtStrategy = class JwtStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy) {
    constructor(userRepo, i18n, blocks) {
        super({
            jwtFromRequest: passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.ACCESS_TOKEN_SECRET,
        });
        this.userRepo = userRepo;
        this.i18n = i18n;
        this.blocks = blocks;
    }
    async validate(payload) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const user = await this.userRepo.findOne({
            where: { id: payload.sub, deletedAt: (0, typeorm_2.IsNull)() },
            select: { id: true, email: true, name: true, tokenVersion: true },
        });
        if (!user) {
            throw new common_1.UnauthorizedException(await this.i18n.translate('auth.user_not_found_or_deleted', { lang }));
        }
        if (payload.vs !== user.tokenVersion) {
            throw new common_1.UnauthorizedException(await this.i18n.translate('auth.session_revoked', { lang }));
        }
        if (await this.blocks.isBlockedUser(user.id)) {
            throw new common_1.UnauthorizedException((await this.i18n.translate('auth.account_blocked', { lang })) ||
                'Conta bloqueada.');
        }
        return {
            userId: user.id,
            email: user.email,
            name: user.name,
            exp: payload.exp,
        };
    }
};
exports.JwtStrategy = JwtStrategy;
exports.JwtStrategy = JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        nestjs_i18n_1.I18nService,
        account_block_service_1.AccountBlockService])
], JwtStrategy);
//# sourceMappingURL=jwt.strategy.js.map