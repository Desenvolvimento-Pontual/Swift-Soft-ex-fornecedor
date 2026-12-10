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
const bcrypt = __importStar(require("bcryptjs"));
const uuid_1 = require("uuid");
const dotenv = __importStar(require("dotenv"));
const path_1 = require("path");
dotenv.config();
const company_entity_1 = require("../src/administration/company/company.entity");
const user_entity_1 = require("../src/administration/users/user.entity");
const rule_entity_1 = require("../src/administration/rules/rule.entity");
const role_entity_1 = require("../src/administration/roles/role.entity");
const department_entity_1 = require("../src/administration/departments/department.entity");
const role_rule_entity_1 = require("../src/administration/roles/role-rule.entity");
const product_entity_1 = require("../src/administration/products/product.entity");
const stage_entity_1 = require("../src/administration/stages/stage.entity");
const dataSource = new typeorm_1.DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    synchronize: false,
    logging: true,
    entities: [(0, path_1.join)(__dirname, '..', 'src', '**', '*.entity.{js,ts}')],
});
async function upsertRules() {
    const SUPER_RULE = process.env.SUPER_RULE ?? 'administrator';
    const basicRules = [
        { name: SUPER_RULE, description: 'Super regra - bypass total' },
        { name: 'users.read', description: 'Visualizar usuários' },
        { name: 'users.read.pii', description: 'Visualizar dados sensíveis (PII) de usuários' },
        { name: 'users.write.pii', description: 'Modificar dados sensíveis (PII) de usuários' },
        { name: 'users.create', description: 'Criar usuários' },
        { name: 'users.update', description: 'Editar usuários' },
        { name: 'users.delete', description: 'Excluir usuários' },
        { name: 'users.link_role', description: 'Vincular roles a usuários' },
        { name: 'users.unlink_role', description: 'Desvincular roles de usuários' },
        { name: 'users.block_access', description: 'Bloquear acesso de usuários' },
        { name: 'users.unblock_access', description: 'Desbloquear acesso de usuários' },
        { name: 'users.avatar.read', description: 'Visualizar avatar de usuários' },
        { name: 'users.avatar.update', description: 'Atualizar avatar de usuários' },
        { name: 'users.role.read', description: 'Visualizar role de um usuário' },
        { name: 'users.role.update', description: 'Atualizar role de um usuário' },
        { name: 'users.role.delete', description: 'Remover role de um usuário' },
        { name: 'roles.read', description: 'Visualizar roles' },
        { name: 'roles.create', description: 'Criar roles' },
        { name: 'roles.update', description: 'Editar roles' },
        { name: 'roles.delete', description: 'Excluir roles' },
        { name: 'roles.users.read', description: 'Visualizar usuários de um role' },
        { name: 'roles.rules.read', description: 'Visualizar regras de um role' },
        { name: 'roles.rules.create', description: 'Adicionar regra a um role' },
        { name: 'roles.rules.delete', description: 'Remover regra de um role' },
        { name: 'roles.departments.read', description: 'Visualizar departamentos de um role' },
        { name: 'roles.departments.create', description: 'Vincular departamento a um role' },
        { name: 'roles.departments.delete', description: 'Desvincular departamento de um role' },
        { name: 'departments.read', description: 'Visualizar departamentos' },
        { name: 'departments.create', description: 'Criar departamentos' },
        { name: 'departments.update', description: 'Editar departamentos' },
        { name: 'departments.delete', description: 'Excluir departamentos' },
        { name: 'departments.roles.read', description: 'Visualizar roles de um departamento' },
        { name: 'departments.roles.create', description: 'Vincular role a um departamento' },
        { name: 'departments.roles.delete', description: 'Desvincular role de um departamento' },
        { name: 'rules.read', description: 'Visualizar regras' },
        { name: 'rules.create', description: 'Criar regras' },
        { name: 'fleet.logistics.read', description: 'Gestor de logística' },
        { name: 'fleet.trucks.read', description: 'Visualizar caminhões ' },
        { name: 'fleet.trucks.create', description: 'Criar caminhões ' },
        { name: 'fleet.trucks.update', description: 'Editar caminhões ' },
        { name: 'fleet.trucks.delete', description: 'Excluir caminhões ' },
        { name: 'fleet.tanks.read', description: 'Visualizar tanques ' },
        { name: 'fleet.tanks.create', description: 'Criar tanques ' },
        { name: 'fleet.tanks.update', description: 'Editar tanques ' },
        { name: 'fleet.tanks.delete', description: 'Excluir tanques ' },
        { name: 'fleet.compartments.read', description: 'Visualizar compartimentos ' },
        { name: 'fleet.compartments.create', description: 'Criar compartimentos ' },
        { name: 'fleet.compartments.update', description: 'Editar compartimentos ' },
        { name: 'fleet.compartments.delete', description: 'Excluir compartimentos ' },
        { name: 'fleet.tires.read', description: 'Visualizar pneus ' },
        { name: 'fleet.tires.create', description: 'Criar pneus ' },
        { name: 'fleet.tires.update', description: 'Editar pneus ' },
        { name: 'fleet.tires.delete', description: 'Excluir pneus ' },
        { name: 'fleet.truck_documents.read', description: 'Visualizar documentos de caminhão ' },
        { name: 'fleet.truck_documents.create', description: 'Criar documentos de caminhão ' },
        { name: 'fleet.truck_documents.update', description: 'Editar documentos de caminhão ' },
        { name: 'fleet.truck_documents.delete', description: 'Excluir documentos de caminhão ' },
        { name: 'fleet.drivers.read', description: 'Visualizar motoristas aptos para operação ' },
        { name: 'fleet.drivers.driver', description: 'Usuário habilitado como motorista ' },
        { name: 'fleet.driver_documents.read', description: 'Visualizar documentos de motoristas ' },
        { name: 'fleet.driver_documents.create', description: 'Criar documentos de motoristas ' },
        { name: 'fleet.driver_documents.update', description: 'Editar documentos de motoristas ' },
        { name: 'fleet.driver_documents.delete', description: 'Excluir documentos de motoristas ' },
        { name: 'company.read', description: 'Visualizar dados da empresa' },
        { name: 'company.update', description: 'Editar dados da empresa' },
        { name: 'customers.read', description: 'Visualizar clientes' },
        { name: 'customers.create', description: 'Criar clientes' },
        { name: 'customers.update', description: 'Editar clientes' },
        { name: 'customers.delete', description: 'Excluir clientes' },
        { name: 'customers.company.update', description: 'Atualizar dados da empresa do cliente' },
        { name: 'customers.addresses.read', description: 'Visualizar endereços de clientes' },
        { name: 'customers.addresses.create', description: 'Criar endereços de clientes' },
        { name: 'customers.addresses.update', description: 'Editar endereços de clientes' },
        { name: 'customers.addresses.delete', description: 'Excluir endereços de clientes' },
        { name: 'customers.people.read', description: 'Visualizar pessoas vinculadas a empresas' },
        { name: 'customers.people.create', description: 'Vincular pessoa a empresa' },
        { name: 'customers.people.delete', description: 'Desvincular pessoa de empresa' },
        { name: 'customers.branches.read', description: 'Visualizar filiais de clientes' },
        { name: 'customers.branches.create', description: 'Criar ou vincular filiais de clientes' },
        { name: 'customers.branches.delete', description: 'Excluir filiais de clientes' },
        { name: 'products.read', description: 'Visualizar produtos e serviços' },
        { name: 'products.create', description: 'Criar produtos e serviços' },
        { name: 'products.update', description: 'Editar produtos e serviços' },
        { name: 'products.delete', description: 'Excluir produtos e serviços' },
        { name: 'orders.read', description: 'Visualizar pedidos / negociações' },
        { name: 'orders.create', description: 'Cadastrar pedidos' },
        { name: 'crm.manager', description: 'Gestor do CRM comercial' },
        { name: 'tasks.create', description: 'Criar tarefas do CRM' },
        { name: 'tasks.findAll', description: 'Listar tarefas do CRM' },
        { name: 'tasks.findOne', description: 'Visualizar tarefa do CRM' },
        { name: 'tasks.update', description: 'Atualizar tarefas do CRM' },
        { name: 'tasks.delete', description: 'Remover tarefas do CRM' },
        { name: 'tasks.alerts.run', description: 'Executar rotinas de alertas e métricas comerciais' },
        { name: 'tasks.checkin', description: 'Realizar check-in em tarefas do CRM' },
        { name: 'storage.facilities.read', description: 'Visualizar bases de armazenagem' },
        { name: 'storage.facilities.create', description: 'Criar bases de armazenagem' },
        { name: 'storage.facilities.update', description: 'Editar bases de armazenagem' },
        { name: 'storage.facilities.delete', description: 'Excluir bases de armazenagem' },
        { name: 'storage.tanks.read', description: 'Visualizar tanques de armazenagem' },
        { name: 'storage.tanks.create', description: 'Criar tanques de armazenagem' },
        { name: 'storage.tanks.update', description: 'Editar tanques de armazenagem' },
        { name: 'storage.tanks.delete', description: 'Excluir tanques de armazenagem' },
        { name: 'storage.stock_movements.read', description: 'Visualizar movimentações de estoque' },
        { name: 'storage.stock_movements.create', description: 'Criar movimentações de estoque' },
        { name: 'storage.stock_movements.update', description: 'Editar movimentações de estoque' },
        { name: 'storage.stock_movements.delete', description: 'Excluir movimentações de estoque' },
        { name: 'storage.stock_balances.read', description: 'Visualizar saldos de estoque' },
        { name: 'storage.stock_balances.create', description: 'Criar saldos de estoque' },
        { name: 'storage.stock_balances.update', description: 'Editar saldos de estoque' },
        { name: 'storage.stock_balances.delete', description: 'Excluir saldos de estoque' },
        { name: 'storage.stock_balances.reconcile', description: 'Conciliar saldos de estoque' },
        { name: 'privacy.sensitive-fields.read', description: 'Visualizar campos sensíveis' },
        { name: 'privacy.sensitive-fields.create', description: 'Criar campos sensíveis' },
        { name: 'privacy.sensitive-fields.update', description: 'Editar campos sensíveis' },
        { name: 'privacy.sensitive-fields.delete', description: 'Excluir campos sensíveis' },
        { name: 'notifications.read', description: 'Visualizar notificações' },
        { name: 'notifications.create', description: 'Criar notificações' },
        { name: 'notifications.update', description: 'Atualizar notificações (marcar como lida)' },
        { name: 'notifications.delete', description: 'Excluir notificações' },
        { name: 'ai.usage.read', description: 'Visualizar uso de IA' },
        { name: 'financial.categories.read', description: 'Visualizar categorias financeiras' },
        { name: 'financial.categories.manage', description: 'Gerenciar categorias financeiras (criar, editar, excluir)' },
        { name: 'financial.subcategories.read', description: 'Visualizar subcategorias financeiras' },
        { name: 'financial.subcategories.manage', description: 'Gerenciar subcategorias financeiras (criar, editar, excluir)' },
        { name: 'ai.pieces.read', description: 'Visualizar peças de IA' },
        { name: 'ai.pieces.manage', description: 'Gerenciar peças de IA (criar, editar, excluir)' },
        { name: 'ai.rules.read', description: 'Visualizar regras de IA' },
        { name: 'ai.rules.manage', description: 'Gerenciar regras de IA (criar, editar, excluir)' },
        { name: 'ai.topics.read', description: 'Visualizar tópicos de IA' },
        { name: 'ai.topics.manage', description: 'Gerenciar tópicos de IA (criar, editar, excluir)' },
        { name: 'funnels.read', description: 'Visualizar funis' },
        { name: 'funnels.create', description: 'Criar funis' },
        { name: 'funnels.update', description: 'Editar funis' },
        { name: 'funnels.delete', description: 'Excluir funis (soft e hard delete)' },
        { name: 'stages.read', description: 'Visualizar etapas' },
        { name: 'stages.create', description: 'Criar etapas' },
        { name: 'stages.update', description: 'Editar etapas' },
        { name: 'stages.delete', description: 'Excluir etapas (soft e hard delete)' },
    ];
    const ruleRepository = dataSource.getRepository(rule_entity_1.Rule);
    for (const ruleData of basicRules) {
        let rule = await ruleRepository.findOne({ where: { name: ruleData.name } });
        if (!rule) {
            rule = ruleRepository.create({
                id: (0, uuid_1.v4)(),
                name: ruleData.name,
                description: ruleData.description,
            });
            await ruleRepository.save(rule);
            console.log(`📋 Rule criada: ${rule.name}`);
        }
        else if (rule.deletedAt) {
            rule.deletedAt = null;
            rule.description = ruleData.description;
            await ruleRepository.save(rule);
            console.log(`📋 Rule restaurada: ${rule.name}`);
        }
        else {
            rule.description = ruleData.description;
            await ruleRepository.save(rule);
            console.log(`📋 Rule atualizada: ${rule.name}`);
        }
    }
    return { SUPER_RULE };
}
async function ensureDefaultProducts(company) {
    const repo = dataSource.getRepository(product_entity_1.Product);
    const defaults = [
        {
            code: 'GASOLINA',
            name: 'Gasolina',
            kind: product_entity_1.ProductKind.PRODUCT,
            category: product_entity_1.ProductCategory.GASOLINA,
            defaultUnit: product_entity_1.MeasurementUnit.LITRO,
            pricingBasis: product_entity_1.PricingBasis.PER_LITER,
            unitVolumeLiters: null,
            gallonVolumeLiters: null,
            costPrice: '0',
            salePrice: '0',
            isActive: true,
            allowedUnits: [product_entity_1.MeasurementUnit.LITRO],
        },
        {
            code: 'DIESEL_S10',
            name: 'Diesel S10',
            kind: product_entity_1.ProductKind.PRODUCT,
            category: product_entity_1.ProductCategory.DIESEL_S10,
            defaultUnit: product_entity_1.MeasurementUnit.LITRO,
            pricingBasis: product_entity_1.PricingBasis.PER_LITER,
            unitVolumeLiters: '1',
            gallonVolumeLiters: '20',
            costPrice: '0',
            salePrice: '0',
            isActive: true,
            allowedUnits: [
                product_entity_1.MeasurementUnit.LITRO,
                product_entity_1.MeasurementUnit.UNIDADE,
                product_entity_1.MeasurementUnit.GALAO,
            ],
        },
        {
            code: 'DIESEL_S50',
            name: 'Diesel S50',
            kind: product_entity_1.ProductKind.PRODUCT,
            category: product_entity_1.ProductCategory.DIESEL_S50,
            defaultUnit: product_entity_1.MeasurementUnit.LITRO,
            pricingBasis: product_entity_1.PricingBasis.PER_LITER,
            unitVolumeLiters: '1',
            gallonVolumeLiters: '20',
            costPrice: '0',
            salePrice: '0',
            isActive: true,
            allowedUnits: [
                product_entity_1.MeasurementUnit.LITRO,
                product_entity_1.MeasurementUnit.UNIDADE,
                product_entity_1.MeasurementUnit.GALAO,
            ],
        },
        {
            code: 'ARLA',
            name: 'ARLA 32',
            kind: product_entity_1.ProductKind.PRODUCT,
            category: product_entity_1.ProductCategory.ARLA,
            defaultUnit: product_entity_1.MeasurementUnit.GALAO,
            pricingBasis: product_entity_1.PricingBasis.PER_LITER,
            unitVolumeLiters: '1',
            gallonVolumeLiters: '20',
            costPrice: '0',
            salePrice: '0',
            isActive: true,
            allowedUnits: [
                product_entity_1.MeasurementUnit.LITRO,
                product_entity_1.MeasurementUnit.UNIDADE,
                product_entity_1.MeasurementUnit.GALAO,
            ],
        },
        {
            code: 'SERVICO',
            name: 'Serviço (genérico)',
            kind: product_entity_1.ProductKind.SERVICE,
            category: product_entity_1.ProductCategory.GENERIC,
            defaultUnit: product_entity_1.MeasurementUnit.UNIDADE,
            pricingBasis: product_entity_1.PricingBasis.PER_UNIT,
            unitVolumeLiters: null,
            gallonVolumeLiters: null,
            costPrice: '0',
            salePrice: '0',
            isActive: true,
            allowedUnits: [product_entity_1.MeasurementUnit.UNIDADE],
        },
    ];
    for (const d of defaults) {
        const existing = await repo.findOne({
            where: { companyId: company.id, code: d.code, deletedAt: null },
        });
        if (!existing) {
            const row = repo.create({
                id: (0, uuid_1.v4)(),
                companyId: company.id,
                ...d,
            });
            await repo.save(row);
            console.log(`🛢️ Produto e serviço criado: ${row.name} (${d.code})`);
        }
        else {
            await repo.update({ id: existing.id }, {
                name: d.name,
                kind: d.kind,
                category: d.category,
                defaultUnit: d.defaultUnit,
                pricingBasis: d.pricingBasis,
                unitVolumeLiters: d.unitVolumeLiters,
                gallonVolumeLiters: d.gallonVolumeLiters,
                allowedUnits: d.allowedUnits,
                isActive: true,
                deletedAt: null,
            });
            console.log(`🛢️ Produto e serviço atualizado: ${d.name} (${d.code})`);
        }
    }
}
async function ensureCompany() {
    const name = process.env.SEED_COMPANY_NAME ?? 'Empresa Padrão';
    const tradeName = process.env.SEED_COMPANY_TRADENAME ?? 'Empresa Padrão';
    const email = process.env.SEED_COMPANY_EMAIL ?? 'contato@empresa.local';
    const companyRepository = dataSource.getRepository(company_entity_1.Company);
    let company = await companyRepository.findOne({ where: { name } });
    if (!company) {
        company = companyRepository.create({
            id: (0, uuid_1.v4)(),
            name,
            tradeName,
            email,
        });
        await companyRepository.save(company);
        console.log(`🏢 Empresa criada: ${company.name}`);
    }
    else if (company.deletedAt) {
        company.deletedAt = null;
        company.tradeName = tradeName;
        company.email = email;
        await companyRepository.save(company);
        console.log(`🏢 Empresa restaurada: ${company.name}`);
    }
    else {
        company.tradeName = tradeName;
        company.email = email;
        await companyRepository.save(company);
        console.log(`🏢 Empresa atualizada: ${company.name}`);
    }
    return company;
}
async function ensureSuperRole(company, SUPER_RULE) {
    const roleRepository = dataSource.getRepository(role_entity_1.Role);
    let superRole = await roleRepository.findOne({
        where: {
            companyId: company.id,
            name: 'Administrador'
        }
    });
    if (!superRole) {
        superRole = roleRepository.create({
            id: (0, uuid_1.v4)(),
            companyId: company.id,
            name: 'Administrador',
            description: 'Função com acesso total ao sistema',
        });
        await roleRepository.save(superRole);
        console.log(`👑 Super Função criada: ${superRole.name}`);
    }
    else if (superRole.deletedAt) {
        superRole.deletedAt = null;
        await roleRepository.save(superRole);
        console.log(`👑 Super Função restaurada: ${superRole.name}`);
    }
    else {
        console.log(`👑 Super Função já existe: ${superRole.name}`);
    }
    return superRole;
}
async function linkSuperRoleToRules(superRole, SUPER_RULE) {
    const ruleRepository = dataSource.getRepository(rule_entity_1.Rule);
    const roleRuleRepository = dataSource.getRepository(role_rule_entity_1.RoleRule);
    const allRules = await ruleRepository.find({ where: { deletedAt: (0, typeorm_1.IsNull)() } });
    for (const rule of allRules) {
        const existingLink = await roleRuleRepository.findOne({
            where: {
                roleId: superRole.id,
                ruleId: rule.id,
            }
        });
        if (!existingLink) {
            const roleRule = roleRuleRepository.create({
                roleId: superRole.id,
                ruleId: rule.id,
            });
            await roleRuleRepository.save(roleRule);
            console.log(`🔗 Permissão vinculada à Super Função: ${rule.name}`);
        }
    }
}
async function ensureSuperUser(company, superRole) {
    const name = process.env.SEED_SUPER_USER_NAME ?? 'João da Silva';
    const email = process.env.SEED_SUPER_USER_EMAIL ?? 'hms.swiftsoft@gmail.com';
    const password = process.env.SEED_SUPER_USER_PASSWORD ?? 'Admin@123456!';
    const userRepository = dataSource.getRepository(user_entity_1.User);
    let superUser = await userRepository.findOne({ where: { email } });
    if (!superUser) {
        const hashedPassword = await bcrypt.hash(password, 10);
        superUser = userRepository.create({
            id: (0, uuid_1.v4)(),
            name,
            email,
            password: hashedPassword,
            companyId: company.id,
            roleId: superRole.id,
            emailVerifiedAt: new Date(),
        });
        await userRepository.save(superUser);
        console.log(`👤 Super User criado: ${superUser.name} (${superUser.email})`);
    }
    else if (superUser.deletedAt) {
        superUser.deletedAt = null;
        superUser.companyId = company.id;
        superUser.roleId = superRole.id;
        await userRepository.save(superUser);
        console.log(`👤 Super User restaurado: ${superUser.name} (${superUser.email})`);
    }
    else {
        superUser.companyId = company.id;
        superUser.roleId = superRole.id;
        await userRepository.save(superUser);
        console.log(`👤 Super User atualizado: ${superUser.name} (${superUser.email})`);
    }
    return superUser;
}
async function ensureDefaultDepartment(company) {
    const departmentRepository = dataSource.getRepository(department_entity_1.Department);
    let defaultDept = await departmentRepository.findOne({
        where: {
            companyId: company.id,
            name: 'Geral'
        }
    });
    if (!defaultDept) {
        defaultDept = departmentRepository.create({
            id: (0, uuid_1.v4)(),
            companyId: company.id,
            name: 'Geral',
            description: 'Departamento padrão da empresa',
        });
        await departmentRepository.save(defaultDept);
        console.log(`🏢 Departamento criado: ${defaultDept.name}`);
    }
    else if (defaultDept.deletedAt) {
        defaultDept.deletedAt = null;
        await departmentRepository.save(defaultDept);
        console.log(`🏢 Departamento restaurado: ${defaultDept.name}`);
    }
    else {
        console.log(`🏢 Departamento já existe: ${defaultDept.name}`);
    }
    return defaultDept;
}
const DEFAULT_STAGES = [
    { order: 1, name: 'Contato', description: 'Primeiro contato com o lead' },
    { order: 2, name: 'Abordagem e agendamento de visita', description: 'Abordagem e agendamento de visita' },
    { order: 3, name: 'Levantamento de necessidade', description: 'Levantamento de necessidade do cliente' },
    { order: 4, name: 'Orçamento', description: 'Elaboração e envio de orçamento' },
    { order: 5, name: 'Follow up', description: 'Acompanhamento pós-orçamento' },
    { order: 6, name: 'Fechamento e entrega', description: 'Fechamento e entrega' },
];
async function ensureDefaultStages() {
    const repo = dataSource.getRepository(stage_entity_1.Stage);
    for (const d of DEFAULT_STAGES) {
        const existing = await repo.findOne({
            where: { name: d.name, deletedAt: null },
        });
        if (!existing) {
            const row = repo.create({
                id: (0, uuid_1.v4)(),
                name: d.name,
                description: d.description ?? null,
                color: null,
                order: d.order,
            });
            await repo.save(row);
            console.log(`📌 Etapa criada: ${d.name} (ordem ${d.order})`);
        }
        else {
            await repo.update({ id: existing.id }, { order: d.order, description: d.description ?? existing.description });
            console.log(`📌 Etapa atualizada: ${d.name}`);
        }
    }
}
async function main() {
    try {
        console.log('🌱 Iniciando seed do banco de dados...');
        await dataSource.initialize();
        console.log('✅ Conectado ao banco de dados');
        console.log('\n📋 Criando/atualizando regras...');
        const { SUPER_RULE } = await upsertRules();
        console.log('\n🏢 Criando/atualizando empresa...');
        const company = await ensureCompany();
        console.log('\n👑 Criando/atualizando role de administrador...');
        const superRole = await ensureSuperRole(company, SUPER_RULE);
        console.log('\n🔗 Vinculando regras à role de administrador...');
        await linkSuperRoleToRules(superRole, SUPER_RULE);
        console.log('\n👤 Criando/atualizando usuário administrador...');
        await ensureSuperUser(company, superRole);
        console.log('\n🏢 Criando/atualizando departamento padrão...');
        await ensureDefaultDepartment(company);
        console.log('\n🛢️ Criando/atualizando produtos e serviços padrão...');
        await ensureDefaultProducts(company);
        console.log('\n📌 Criando/atualizando etapas padrão...');
        await ensureDefaultStages();
        console.log('\n🎉 Seed concluído com sucesso!');
    }
    catch (error) {
        console.error('❌ Erro ao executar seed:', error);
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
//# sourceMappingURL=seed.js.map