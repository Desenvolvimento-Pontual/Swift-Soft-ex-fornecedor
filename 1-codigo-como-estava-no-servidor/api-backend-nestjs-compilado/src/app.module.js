"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const schedule_1 = require("@nestjs/schedule");
const audit_module_1 = require("./audit/audit.module");
const nestjs_i18n_1 = require("nestjs-i18n");
const path_1 = require("path");
const fs_1 = require("fs");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const users_module_1 = require("./administration/users/users.module");
const auth_module_1 = require("./auth/auth.module");
const typeorm_config_1 = require("./_common/typeorm/typeorm.config");
const redis_module_1 = require("./_common/redis/redis.module");
const mail_module_1 = require("./_common/mail/mail.module");
const companies_module_1 = require("./administration/company/companies.module");
const departments_module_1 = require("./administration/departments/departments.module");
const roles_module_1 = require("./administration/roles/roles.module");
const rules_module_1 = require("./administration/rules/rules.module");
const sensitive_fields_module_1 = require("./privacy/sensitive-fields.module");
const customers_module_1 = require("./administration/customers/customers.module");
const realtime_module_1 = require("./_common/realtime/realtime.module");
const notifications_module_1 = require("./notifications/notifications.module");
const whatsapp_module_1 = require("./_common/whatsapp/whatsapp.module");
const tracking_module_1 = require("./_common/tracking/tracking.module");
const ai_module_1 = require("./_ai/ai.module");
const products_module_1 = require("./administration/products/products.module");
const funnels_module_1 = require("./administration/funnels/funnels.module");
const negotiations_module_1 = require("./administration/negotiations/negotiations.module");
const stages_module_1 = require("./administration/stages/stages.module");
const webscraping_module_1 = require("./webscraping/webscraping.module");
const trucks_module_1 = require("./logistics/fleet/trucks/trucks.module");
const tanks_module_1 = require("./logistics/fleet/tanks/tanks.module");
const compartments_module_1 = require("./logistics/fleet/compartments/compartments.module");
const tire_module_1 = require("./logistics/fleet/tire/tire.module");
const truck_documents_module_1 = require("./logistics/fleet/trucks/truck-documents/truck-documents.module");
const carriers_module_1 = require("./logistics/fleet/carriers/carriers.module");
const fleets_module_1 = require("./logistics/fleet/fleets/fleets.module");
const driver_documents_module_1 = require("./logistics/fleet/trucks/driver-documents/driver-documents.module");
const overview_module_1 = require("./logistics/fleet/overview/overview.module");
const facilities_module_1 = require("./logistics/storage/facilities/facilities.module");
const tanks_module_2 = require("./logistics/storage/tanks/tanks.module");
const movements_module_1 = require("./logistics/storage/movements/movements.module");
const balances_module_1 = require("./logistics/storage/balances/balances.module");
const orders_module_1 = require("./logistics/orders/orders.module");
const route_planner_module_1 = require("./logistics/route-planner/route-planner.module");
const crm_goals_module_1 = require("./administration/crm-goals/crm-goals.module");
const churn_module_1 = require("./churn/churn.module");
const tasks_module_1 = require("./administration/tasks/tasks.module");
const commercial_snapshots_module_1 = require("./administration/snapshots/commercial-snapshots.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot(),
            schedule_1.ScheduleModule.forRoot(),
            typeorm_config_1.TypeOrmConfigModule,
            nestjs_i18n_1.I18nModule.forRoot({
                fallbackLanguage: 'pt-BR',
                loaderOptions: {
                    path: (() => {
                        const i18nCandidates = [
                            (0, path_1.join)(__dirname, 'i18n'),
                            (0, path_1.join)(__dirname, '..', 'i18n'),
                            (0, path_1.join)(process.cwd(), 'dist', 'src', 'i18n'),
                            (0, path_1.join)(process.cwd(), 'src', 'i18n'),
                        ];
                        const found = i18nCandidates.find((p) => (0, fs_1.existsSync)(p));
                        if (!found) {
                            throw new Error(`i18n: nenhum diretório encontrado. Execute "npm run build" ou verifique: ${i18nCandidates.join(', ')}`);
                        }
                        return found;
                    })(),
                    watch: process.env.NODE_ENV !== 'production',
                },
                resolvers: [
                    { use: nestjs_i18n_1.QueryResolver, options: ['lang', 'locale'] },
                    new nestjs_i18n_1.CookieResolver(['lang']),
                    new nestjs_i18n_1.HeaderResolver(['x-lang']),
                    nestjs_i18n_1.AcceptLanguageResolver,
                ],
                fallbacks: {
                    pt: 'pt-BR',
                    'pt-*': 'pt-BR',
                    'en-*': 'en',
                    'es-*': 'es',
                },
            }),
            redis_module_1.RedisModule,
            mail_module_1.MailModule,
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            companies_module_1.CompaniesModule,
            departments_module_1.DepartmentsModule,
            roles_module_1.RolesModule,
            rules_module_1.RulesModule,
            sensitive_fields_module_1.SensitiveFieldsModule,
            customers_module_1.CustomersModule,
            notifications_module_1.NotificationsModule,
            realtime_module_1.RealtimeModule,
            whatsapp_module_1.WhatsAppModule,
            tracking_module_1.TrackingModule,
            ai_module_1.AiModule,
            audit_module_1.AuditModule,
            products_module_1.ProductsModule,
            negotiations_module_1.NegotiationsModule,
            funnels_module_1.FunnelsModule,
            stages_module_1.StagesModule,
            webscraping_module_1.WebscrapingModule,
            trucks_module_1.TrucksModule,
            tanks_module_1.TanksModule,
            compartments_module_1.CompartmentsModule,
            tire_module_1.TireModule,
            truck_documents_module_1.TruckDocumentsModule,
            driver_documents_module_1.DriverDocumentsModule,
            carriers_module_1.CarriersModule,
            fleets_module_1.FleetsModule,
            overview_module_1.FleetOverviewModule,
            facilities_module_1.StorageFacilitiesModule,
            tanks_module_2.StorageTanksModule,
            movements_module_1.StorageMovementsModule,
            balances_module_1.StorageBalancesModule,
            orders_module_1.OrdersModule,
            route_planner_module_1.RoutePlannerModule,
            crm_goals_module_1.CrmGoalsModule,
            tasks_module_1.TasksModule,
            commercial_snapshots_module_1.CommercialSnapshotsModule,
            churn_module_1.ChurnModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map