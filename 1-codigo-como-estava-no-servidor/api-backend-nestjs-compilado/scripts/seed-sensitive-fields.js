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
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const sensitive_field_entity_1 = require("../src/privacy/sensitive-field.entity");
const company_entity_1 = require("../src/administration/company/company.entity");
const dataSource = new typeorm_1.DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    synchronize: false,
    logging: true,
    entities: [sensitive_field_entity_1.SensitiveField, company_entity_1.Company],
});
async function ensureSensitiveFields() {
    const sensitiveFieldRepository = dataSource.getRepository(sensitive_field_entity_1.SensitiveField);
    const companyRepository = dataSource.getRepository(company_entity_1.Company);
    const company = await companyRepository.findOne({ where: { deletedAt: null } });
    if (!company) {
        throw new Error('Nenhuma empresa encontrada. Execute o seed principal primeiro.');
    }
    const sensitiveFields = [
        {
            entity: 'User',
            field: 'email',
            moduleName: 'users',
            label: 'E-mail',
            description: 'Endereço de e-mail do usuário',
            readRule: 'users.read.pii',
            writeRule: 'users.update',
            active: true,
            companyId: company.id,
        },
        {
            entity: 'User',
            field: 'phone',
            moduleName: 'users',
            label: 'Telefone',
            description: 'Número de telefone do usuário',
            readRule: 'users.read.pii',
            writeRule: 'users.update',
            active: true,
            companyId: company.id,
        },
        {
            entity: 'User',
            field: 'cpf',
            moduleName: 'users',
            label: 'CPF',
            description: 'CPF do usuário',
            readRule: 'users.read.pii',
            writeRule: 'users.update',
            active: true,
            companyId: company.id,
        },
        {
            entity: 'User',
            field: 'birthdate',
            moduleName: 'users',
            label: 'Data de Nascimento',
            description: 'Data de nascimento do usuário',
            readRule: 'users.read.pii',
            writeRule: 'users.update',
            active: true,
            companyId: company.id,
        },
        {
            entity: 'User',
            field: 'password',
            moduleName: 'users',
            label: 'Senha',
            description: 'Senha do usuário (nunca deve ser retornada)',
            readRule: null,
            writeRule: 'users.update',
            active: true,
            companyId: company.id,
        },
    ];
    for (const fieldData of sensitiveFields) {
        const existing = await sensitiveFieldRepository.findOne({
            where: {
                entity: fieldData.entity,
                field: fieldData.field,
                companyId: fieldData.companyId,
            },
        });
        if (!existing) {
            const sensitiveField = sensitiveFieldRepository.create(fieldData);
            await sensitiveFieldRepository.save(sensitiveField);
            console.log(`✅ Campo sensível criado: ${fieldData.entity}.${fieldData.field}`);
        }
        else {
            console.log(`⚠️  Campo sensível já existe: ${fieldData.entity}.${fieldData.field}`);
        }
    }
}
async function main() {
    try {
        console.log('🔒 Iniciando configuração de campos sensíveis...');
        await dataSource.initialize();
        console.log('✅ Conectado ao banco de dados');
        await ensureSensitiveFields();
        console.log('🎉 Configuração de campos sensíveis concluída!');
    }
    catch (error) {
        console.error('❌ Configuração falhou:', error);
        process.exit(1);
    }
    finally {
        if (dataSource.isInitialized) {
            await dataSource.destroy();
            console.log('🔌 Conexão com banco fechada');
        }
    }
}
if (require.main === module) {
    main();
}
//# sourceMappingURL=seed-sensitive-fields.js.map