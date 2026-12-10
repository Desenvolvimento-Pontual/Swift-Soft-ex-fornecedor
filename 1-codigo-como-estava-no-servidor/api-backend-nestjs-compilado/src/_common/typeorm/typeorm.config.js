"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeOrmConfigModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const config_1 = require("@nestjs/config");
const path_1 = require("path");
let TypeOrmConfigModule = class TypeOrmConfigModule {
};
exports.TypeOrmConfigModule = TypeOrmConfigModule;
exports.TypeOrmConfigModule = TypeOrmConfigModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (cfg) => {
                    const urlStr = cfg.get('DATABASE_URL');
                    const url = new URL(urlStr);
                    const synchronize = cfg.get('SYNCHRONIZE') === 'true';
                    const migrationsRun = cfg.get('MIGRATIONS_RUN') === 'true';
                    const schemaFromUrl = url.searchParams.get('schema') ?? undefined;
                    const schema = cfg.get('DB_SCHEMA') || schemaFromUrl || 'public';
                    return {
                        type: 'postgres',
                        host: url.hostname,
                        port: Number(url.port || 5432),
                        username: decodeURIComponent(url.username),
                        password: decodeURIComponent(url.password),
                        database: url.pathname.replace(/^\//, ''),
                        schema,
                        synchronize,
                        migrationsRun,
                        autoLoadEntities: true,
                        entities: [(0, path_1.join)(__dirname, '..', '..', '**/*.entity.{js,ts}')],
                        logging: cfg.get('TYPEORM_LOGGING') === 'true'
                            ? ['error', 'warn']
                            : false,
                    };
                },
            }),
        ],
        exports: [typeorm_1.TypeOrmModule],
    })
], TypeOrmConfigModule);
//# sourceMappingURL=typeorm.config.js.map