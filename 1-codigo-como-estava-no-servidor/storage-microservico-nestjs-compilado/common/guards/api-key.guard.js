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
exports.ApiKeyGuard = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let ApiKeyGuard = class ApiKeyGuard {
    constructor(cfg) {
        this.keys = new Set((cfg.get('API_KEYS') || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean));
        this.healthPublic = (cfg.get('HEALTH_PUBLIC') === true || cfg.get('HEALTH_PUBLIC') === 'true');
    }
    canActivate(ctx) {
        const req = ctx.switchToHttp().getRequest();
        console.log('=== API KEY GUARD DEBUG ===');
        console.log('Request path:', req.path);
        console.log('Request method:', req.method);
        console.log('Health public:', this.healthPublic);
        console.log('Available API keys:', Array.from(this.keys));
        console.log('Headers received:');
        console.log('  x-api-key:', req.headers['x-api-key']);
        console.log('  authorization:', req.headers['authorization']);
        if (this.healthPublic && req.path === '/health' && req.method === 'GET') {
            console.log('✅ Health endpoint - allowing access');
            return true;
        }
        const header = req.headers['x-api-key'] ||
            (req.headers['authorization'] || '').replace(/^(ApiKey|Bearer)\s+/i, '');
        console.log('Extracted header value:', header);
        console.log('Header exists in keys:', this.keys.has(String(header || '')));
        console.log('================================');
        const isValid = this.keys.has(String(header || ''));
        if (!isValid) {
            console.log('❌ AUTHENTICATION FAILED');
            console.log('Expected one of:', Array.from(this.keys));
            console.log('Received:', header || '(empty)');
        }
        else {
            console.log('✅ AUTHENTICATION SUCCESS');
        }
        return isValid;
    }
};
exports.ApiKeyGuard = ApiKeyGuard;
exports.ApiKeyGuard = ApiKeyGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ApiKeyGuard);
//# sourceMappingURL=api-key.guard.js.map