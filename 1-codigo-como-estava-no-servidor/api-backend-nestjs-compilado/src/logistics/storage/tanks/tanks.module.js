"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageTanksModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const roles_module_1 = require("../../../administration/roles/roles.module");
const product_entity_1 = require("../../../administration/products/product.entity");
const user_entity_1 = require("../../../administration/users/user.entity");
const storage_facility_entity_1 = require("../facilities/storage-facility.entity");
const storage_tank_entity_1 = require("./storage-tank.entity");
const storage_balance_entity_1 = require("../balances/storage-balance.entity");
const access_service_1 = require("../common/access.service");
const tanks_controller_1 = require("./tanks.controller");
const tanks_service_1 = require("./tanks.service");
let StorageTanksModule = class StorageTanksModule {
};
exports.StorageTanksModule = StorageTanksModule;
exports.StorageTanksModule = StorageTanksModule = __decorate([
    (0, common_1.Module)({
        imports: [
            roles_module_1.RolesModule,
            typeorm_1.TypeOrmModule.forFeature([
                storage_tank_entity_1.StorageTank,
                storage_facility_entity_1.StorageFacility,
                storage_balance_entity_1.StorageBalance,
                user_entity_1.User,
                product_entity_1.Product,
            ]),
        ],
        controllers: [tanks_controller_1.StorageTanksController],
        providers: [access_service_1.StorageAccessService, tanks_service_1.StorageTanksService],
        exports: [tanks_service_1.StorageTanksService],
    })
], StorageTanksModule);
//# sourceMappingURL=tanks.module.js.map