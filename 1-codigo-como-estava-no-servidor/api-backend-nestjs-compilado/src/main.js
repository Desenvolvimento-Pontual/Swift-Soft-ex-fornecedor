"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const platform_ws_1 = require("@nestjs/platform-ws");
const nestjs_i18n_1 = require("nestjs-i18n");
const zod_validation_pipe_1 = require("./_common/pipes/zod-validation.pipe");
const content_language_interceptor_1 = require("./_common/interceptors/content-language.interceptor");
const request_logger_interceptor_1 = require("./_common/interceptors/request-logger.interceptor");
const cors_config_1 = require("./_config/cors.config");
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const path_1 = require("path");
const express = __importStar(require("express"));
async function bootstrap() {
    console.log('🔧 Configuração do Node.js:');
    console.log('  execArgv:', process.execArgv);
    console.log('  NODE_OPTIONS:', process.env.NODE_OPTIONS);
    console.log('  max-old-space-size:', process.env.NODE_OPTIONS?.includes('--max-old-space-size')
        ? 'Configurado'
        : 'Não configurado');
    const requiredEnvVars = [
        'ACCESS_TOKEN_SECRET',
        'DATABASE_URL',
        'EMAIL_TOKEN_SECRET',
        'ACCESS_TOKEN_TTL',
        'REFRESH_TOKEN_TTL',
        'PASSWORD_RESET_SECRET',
        'ALLOWED_ORIGINS',
        'TRUST_IPV4_PREFIX',
        'TRUST_IPV6_PREFIX',
        'SMTP_HOST',
        'SMTP_PORT',
        'SMTP_SECURE',
        'SMTP_USER',
        'SMTP_PASS',
        'MAIL_FROM',
        'APP_WEB_URL',
        'SUPER_RULE',
    ];
    const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);
    if (missingVars.length > 0) {
        throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        bodyParser: false,
    });
    const instance = app.getHttpAdapter().getInstance();
    const bodyParser = require('body-parser');
    instance.use('/contracts/webhook/autentique', bodyParser.raw({ type: 'application/json', limit: '20mb' }), (req, res, next) => {
        if (Buffer.isBuffer(req.body)) {
            const rawBodyString = req.body.toString('utf8');
            req.rawBody = Buffer.from(rawBodyString, 'utf8');
            try {
                req.body = JSON.parse(rawBodyString);
            }
            catch {
                return res.status(400).json({ error: 'Invalid JSON' });
            }
        }
        next();
    });
    instance.use(bodyParser.json({ limit: '20mb' }));
    instance.use(bodyParser.urlencoded({ limit: '20mb', extended: true }));
    app.useWebSocketAdapter(new platform_ws_1.WsAdapter(app));
    instance.set('trust proxy', 1);
    if (process.env.NODE_ENV !== 'production') {
        app.use((req, res, next) => {
            const safeHeaders = { ...req.headers };
            if (safeHeaders.authorization) {
                safeHeaders.authorization = '***MASKED***';
            }
            if (safeHeaders.cookie) {
                safeHeaders.cookie = '***MASKED***';
            }
            next();
        });
    }
    app.enableCors(cors_config_1.corsConfig);
    app.use((0, cookie_parser_1.default)());
    const publicPath = (0, path_1.join)(process.cwd(), 'public');
    instance.use('/public', express.static(publicPath));
    const i18n = app.get(nestjs_i18n_1.I18nService);
    app.useGlobalPipes(new zod_validation_pipe_1.ZodValidationPipe(i18n));
    app.useGlobalInterceptors(new content_language_interceptor_1.ContentLanguageInterceptor(), new request_logger_interceptor_1.RequestLoggerInterceptor());
    const port = process.env.PORT || 3000;
    await app.listen(port);
    console.log(`🚀 Servidor rodando na porta ${port}`);
}
bootstrap();
//# sourceMappingURL=main.js.map