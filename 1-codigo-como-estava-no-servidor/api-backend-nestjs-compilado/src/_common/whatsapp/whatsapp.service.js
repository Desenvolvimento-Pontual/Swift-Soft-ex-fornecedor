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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var WhatsAppService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const whatsapp_web_js_1 = require("whatsapp-web.js");
const path_1 = require("path");
const fs_1 = require("fs");
const qrcode = __importStar(require("qrcode-terminal"));
let WhatsAppService = WhatsAppService_1 = class WhatsAppService {
    constructor(config) {
        this.config = config;
        this.logger = new common_1.Logger(WhatsAppService_1.name);
        this.client = null;
        this.isReady = false;
        const sessionDir = (0, path_1.join)(process.cwd(), '.wwebjs_auth');
        this.sessionPath = sessionDir;
        if (!(0, fs_1.existsSync)(sessionDir)) {
            (0, fs_1.mkdirSync)(sessionDir, { recursive: true });
        }
    }
    get isWhatsAppEnabled() {
        const v = this.config.get('WHATSAPP_ENABLED');
        if (v === undefined || v === '')
            return true;
        return /^(1|true|yes|on)$/i.test(v.trim());
    }
    async onModuleInit() {
        if (!this.isWhatsAppEnabled) {
            this.logger.log('WhatsApp desabilitado (WHATSAPP_ENABLED=false).');
            return;
        }
        await this.initializeClient();
    }
    async initializeClient() {
        try {
            this.logger.log('Inicializando cliente WhatsApp...');
            this.client = new whatsapp_web_js_1.Client({
                authStrategy: new whatsapp_web_js_1.LocalAuth({
                    dataPath: this.sessionPath,
                }),
                puppeteer: {
                    headless: true,
                    args: [
                        '--no-sandbox',
                        '--disable-setuid-sandbox',
                        '--disable-dev-shm-usage',
                        '--disable-accelerated-2d-canvas',
                        '--no-first-run',
                        '--no-zygote',
                        '--disable-gpu',
                    ],
                },
            });
            this.client.on('qr', (qr) => {
                this.logger.log('QR Code gerado. Escaneie com o WhatsApp:');
                qrcode.generate(qr, { small: true });
            });
            this.client.on('authenticated', () => {
                this.logger.log('Autenticação realizada com sucesso!');
            });
            this.client.on('auth_failure', (msg) => {
                this.logger.error(`Falha na autenticação: ${msg}`);
                this.isReady = false;
            });
            this.client.on('ready', () => {
                this.logger.log('Cliente WhatsApp está pronto!');
                this.isReady = true;
            });
            this.client.on('disconnected', (reason) => {
                this.logger.warn(`Cliente desconectado: ${reason}`);
                this.isReady = false;
            });
            this.client.on('error', (error) => {
                this.logger.error(`Erro no cliente WhatsApp: ${error.message}`);
            });
            await this.client.initialize();
        }
        catch (error) {
            this.logger.error(`Erro ao inicializar cliente WhatsApp: ${error?.message || error}`);
            throw error;
        }
    }
    ensureReady() {
        if (!this.client || !this.isReady) {
            throw new Error('Cliente WhatsApp não está pronto. Aguarde a inicialização.');
        }
    }
    formatPhoneNumber(phoneNumber) {
        const cleaned = phoneNumber.replace(/\D/g, '');
        if (!cleaned || cleaned.length < 10) {
            throw new Error(`Número de telefone inválido: ${phoneNumber}`);
        }
        if (!cleaned.startsWith('55') && cleaned.length === 11) {
            return `55${cleaned}`;
        }
        if (cleaned.startsWith('55') && cleaned.length >= 12) {
            return cleaned;
        }
        if (cleaned.length === 10 || cleaned.length === 11) {
            return `55${cleaned}`;
        }
        return cleaned;
    }
    async sendMessageWithRetry(phoneNumber, sendFn) {
        const formattedNumber = this.formatPhoneNumber(phoneNumber);
        let chatId = `${formattedNumber}@c.us`;
        try {
            await sendFn(chatId);
            return;
        }
        catch (error) {
            if (error?.message?.includes('No LID for user') ||
                error?.message?.includes('LID')) {
                if (formattedNumber.length === 13 && formattedNumber.startsWith('55')) {
                    const without9 = formattedNumber.slice(0, 4) + formattedNumber.slice(5);
                    chatId = `${without9}@c.us`;
                    this.logger.log(`Tentando novamente sem o dígito 9: ${without9} (original: ${formattedNumber})...`);
                    try {
                        await sendFn(chatId);
                        this.logger.log(`Mensagem enviada com sucesso para ${without9} (sem dígito 9)`);
                        return;
                    }
                    catch {
                        throw new Error(`Número ${formattedNumber} (e ${without9}) não encontrado no WhatsApp. Certifique-se de que o número está nos seus contatos do WhatsApp.`);
                    }
                }
                throw new Error(`Número ${formattedNumber} não encontrado no WhatsApp. Certifique-se de que o número está nos seus contatos do WhatsApp.`);
            }
            throw error;
        }
    }
    async sendText(phoneNumber, text) {
        this.ensureReady();
        try {
            const formattedNumber = this.formatPhoneNumber(phoneNumber);
            this.logger.log(`Enviando mensagem de texto para ${formattedNumber}...`);
            await this.sendMessageWithRetry(phoneNumber, async (chatId) => {
                await this.client.sendMessage(chatId, text);
            });
            this.logger.log(`Mensagem enviada com sucesso para ${formattedNumber}`);
        }
        catch (error) {
            this.logger.error(`Erro ao enviar mensagem de texto: ${error?.message || error}`);
            throw error;
        }
    }
    async sendImage(phoneNumber, imagePath, caption) {
        this.ensureReady();
        try {
            const formattedNumber = this.formatPhoneNumber(phoneNumber);
            if (!(0, fs_1.existsSync)(imagePath)) {
                throw new Error(`Arquivo de imagem não encontrado: ${imagePath}`);
            }
            const media = whatsapp_web_js_1.MessageMedia.fromFilePath(imagePath);
            this.logger.log(`Enviando imagem para ${formattedNumber}...`);
            await this.sendMessageWithRetry(phoneNumber, async (chatId) => {
                await this.client.sendMessage(chatId, media, { caption });
            });
            this.logger.log(`Imagem enviada com sucesso para ${formattedNumber}`);
        }
        catch (error) {
            this.logger.error(`Erro ao enviar imagem: ${error?.message || error}`);
            throw error;
        }
    }
    async sendImageFromUrl(phoneNumber, imageUrl, caption) {
        this.ensureReady();
        try {
            const formattedNumber = this.formatPhoneNumber(phoneNumber);
            this.logger.log(`Baixando imagem de ${imageUrl}...`);
            const media = await whatsapp_web_js_1.MessageMedia.fromUrl(imageUrl);
            this.logger.log(`Enviando imagem para ${formattedNumber}...`);
            await this.sendMessageWithRetry(phoneNumber, async (chatId) => {
                await this.client.sendMessage(chatId, media, { caption });
            });
            this.logger.log(`Imagem enviada com sucesso para ${formattedNumber}`);
        }
        catch (error) {
            this.logger.error(`Erro ao enviar imagem de URL: ${error?.message || error}`);
            throw error;
        }
    }
    async sendMessage(options) {
        this.ensureReady();
        const { phoneNumber, text, imagePath, imageUrl, caption } = options;
        try {
            if (imagePath) {
                await this.sendImage(phoneNumber, imagePath, caption || text || undefined);
            }
            else if (imageUrl) {
                await this.sendImageFromUrl(phoneNumber, imageUrl, caption || text || undefined);
            }
            else if (text) {
                await this.sendText(phoneNumber, text);
            }
        }
        catch (error) {
            this.logger.error(`Erro ao enviar mensagem: ${error?.message || error}`);
            throw error;
        }
    }
    isClientReady() {
        return this.isReady;
    }
    async disconnect() {
        if (this.client) {
            this.logger.log('Desconectando cliente WhatsApp...');
            await this.client.destroy();
            this.client = null;
            this.isReady = false;
        }
    }
};
exports.WhatsAppService = WhatsAppService;
exports.WhatsAppService = WhatsAppService = WhatsAppService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], WhatsAppService);
//# sourceMappingURL=whatsapp.service.js.map