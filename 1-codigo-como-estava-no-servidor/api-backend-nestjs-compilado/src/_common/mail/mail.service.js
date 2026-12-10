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
var MailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const mailer_1 = require("@nestjs-modules/mailer");
let MailService = MailService_1 = class MailService {
    constructor(mailer) {
        this.mailer = mailer;
        this.logger = new common_1.Logger(MailService_1.name);
    }
    async sendLoginUnlockEmail(to, unlockUrl, blockUrl) {
        this.logger.log(`[MAIL_SERVICE] Enviando email de login unlock para: ${to}`);
        try {
            const result = await this.mailer.sendMail({
                to,
                subject: 'Verificação de tentativa de login',
                html: `
          <div style="font-family: Arial, sans-serif; line-height:1.5">
            <h2>Foi você que tentou acessar sua conta?</h2>
            <p>Detectamos várias tentativas de login com este e-mail.</p>
            <p>Confirme abaixo:</p>
            <p>
              <a href="${unlockUrl}" 
                 style="background:#2563eb;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none;display:inline-block;margin-right:8px">
                 Sim, fui eu
              </a>
              ${blockUrl
                    ? `<a href="${blockUrl}" 
                       style="background:#ef4444;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none;display:inline-block">
                       Não fui eu
                     </a>`
                    : ''}
            </p>
            <hr />
            <small>Estes links expiram em ${process.env.EMAIL_TOKEN_TTL || '15m'}.</small>
          </div>
        `,
            });
            this.logger.log(`[MAIL_SERVICE] Email de login unlock enviado com sucesso para: ${to}. MessageId: ${result.messageId}`);
            return result;
        }
        catch (error) {
            this.logger.error(`[MAIL_SERVICE] Erro ao enviar email de login unlock para ${to}:`, error);
            throw error;
        }
    }
    async sendEmailVerificationEmail(to, verifyUrl) {
        this.logger.log(`[MAIL_SERVICE] Enviando email de verificação para: ${to}`);
        try {
            const result = await this.mailer.sendMail({
                to,
                subject: 'Confirme seu e-mail',
                html: `
          <div style="font-family: Arial, sans-serif; line-height:1.5">
            <h2>Confirme seu e-mail</h2>
            <p>Para terminar seu cadastro, confirme seu e-mail clicando no botão abaixo:</p>
            <p>
              <a href="${verifyUrl}"
                 style="background:#16a34a;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none;display:inline-block">
                 Confirmar e-mail
               </a>
             </p>
             <hr />
             <small>Este link expira em ${process.env.EMAIL_TOKEN_TTL || '15m'}.</small>
           </div>
         `,
            });
            this.logger.log(`[MAIL_SERVICE] Email de verificação enviado com sucesso para: ${to}. MessageId: ${result.messageId}`);
            return result;
        }
        catch (error) {
            this.logger.error(`[MAIL_SERVICE] Erro ao enviar email de verificação para ${to}:`, error);
            throw error;
        }
    }
    async sendNewDeviceApprovalEmail(to, approveUrl, blockUrl, ipInfo, uaInfo) {
        this.logger.log(`[MAIL_SERVICE] Enviando email de aprovação de novo dispositivo para: ${to}`);
        this.logger.log(`[MAIL_SERVICE] Device info - IP: ${ipInfo}, UA: ${uaInfo}`);
        try {
            const result = await this.mailer.sendMail({
                to,
                subject: 'Novo acesso detectado - confirme para continuar',
                html: `
          <div style="font-family: Arial, sans-serif; line-height:1.5">
            <h2>Novo dispositivo/IP tentando acessar sua conta</h2>
            <p>Detectamos um acesso a partir de um novo dispositivo ou rede.</p>
            ${ipInfo ? `<p><strong>IP (sub-rede):</strong> ${ipInfo}</p>` : ''}
            ${uaInfo ? `<p><strong>Dispositivo:</strong> ${uaInfo}</p>` : ''}
            <p>Isso foi você?</p>
            <p>
              <a href="${approveUrl}"
                 style="background:#0ea5e9;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none;display:inline-block;margin-right:8px">
                 Sim, fui eu
              </a>
              <a href="${blockUrl}"
                 style="background:#ef4444;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none;display:inline-block">
                 Não fui eu
              </a>
            </p>
            <hr />
            <small>Links expiram em ${process.env.EMAIL_TOKEN_TTL || '15m'}.</small>
          </div>
        `,
            });
            this.logger.log(`[MAIL_SERVICE] Email de aprovação de novo dispositivo enviado com sucesso para: ${to}. MessageId: ${result.messageId}`);
            return result;
        }
        catch (error) {
            this.logger.error(`[MAIL_SERVICE] Erro ao enviar email de aprovação de novo dispositivo para ${to}:`, error);
            throw error;
        }
    }
    async sendPasswordResetEmail(to, resetUrl) {
        this.logger.log(`[MAIL_SERVICE] Enviando email de reset de senha para: ${to}`);
        try {
            const result = await this.mailer.sendMail({
                to,
                subject: 'Redefinir sua senha',
                html: `
          <div style="font-family: Arial, sans-serif; line-height:1.5">
            <h2>Redefinição de senha</h2>
            <p>Recebemos um pedido para redefinir a sua senha.</p>
            <p>Se foi você, clique no botão abaixo para continuar:</p>
            <p>
              <a href="${resetUrl}"
                 style="background:#9333ea;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none;display:inline-block">
                 Redefinir senha
               </a>
            </p>
            <p>Se você não solicitou, ignore este e-mail.</p>
            <hr />
            <small>Este link expira em ${process.env.PASSWORD_RESET_TTL || process.env.EMAIL_TOKEN_TTL || '15m'}.</small>
          </div>
        `,
            });
            this.logger.log(`[MAIL_SERVICE] Email de reset de senha enviado com sucesso para: ${to}. MessageId: ${result.messageId}`);
            return result;
        }
        catch (error) {
            this.logger.error(`[MAIL_SERVICE] Erro ao enviar email de reset de senha para ${to}:`, error);
            throw error;
        }
    }
};
exports.MailService = MailService;
exports.MailService = MailService = MailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [mailer_1.MailerService])
], MailService);
//# sourceMappingURL=mail.service.js.map