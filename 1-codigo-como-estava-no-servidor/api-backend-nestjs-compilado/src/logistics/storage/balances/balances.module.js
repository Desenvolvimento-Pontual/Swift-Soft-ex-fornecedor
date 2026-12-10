"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageBalancesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const roles_module_1 = require("../../../administration/roles/roles.module");
const product_entity_1 = require("../../../administration/products/product.entity");
const user_entity_1 = require("../../../administration/users/user.entity");
const storage_balance_entity_1 = require("./storage-balance.entity");
const storage_movement_entity_1 = require("../movements/storage-movement.entity");
const storage_movement_document_entity_1 = require("../movements/storage-movement-document.entity");
const storage_facility_entity_1 = require("../facilities/storage-facility.entity");
const storage_tank_entity_1 = require("../tanks/storage-tank.entity");
const access_service_1 = require("../common/access.service");
const movements_service_1 = require("../movements/movements.service");
const balances_controller_1 = require("./balances.controller");
const balances_service_1 = require("./balances.service");
let StorageBalancesModule = class StorageBalancesModule {
};
exports.StorageBalancesModule = StorageBalancesModule;
exports.StorageBalancesModule = StorageBalancesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            roles_module_1.RolesModule,
            typeorm_1.TypeOrmModule.forFeature([
                storage_balance_entity_1.StorageBalance,
                storage_movement_entity_1.StorageMovement,
                storage_movement_document_entity_1.StorageMovementDocument,
                storage_facility_entity_1.StorageFacility,
                storage_tank_entity_1.StorageTank,
                user_entity_1.User,
                product_entity_1.Product,
            ]),
        ],
        controllers: [balances_controller_1.StorageBalancesController],
        providers: [
            access_service_1.StorageAccessService,
            movements_service_1.StorageMovementsService,
            balances_service_1.StorageBalancesService,
        ],
        exports: [balances_service_1.StorageBalancesService],
    })
], StorageBalancesModule);
//# sourceMappingURL=balances.module.js.map