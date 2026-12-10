"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebscrapingModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const webscraping_controller_1 = require("./webscraping.controller");
const webscraping_service_1 = require("./webscraping.service");
const investing_asset_history_entity_1 = require("./investing-asset-history.entity");
const investing_current_job_1 = require("./jobs/investing-current.job");
const investing_asset_current_entity_1 = require("./investing-asset-current.entity");
const investing_current_persist_job_1 = require("./jobs/investing-current-persist.job");
let WebscrapingModule = class WebscrapingModule {
};
exports.WebscrapingModule = WebscrapingModule;
exports.WebscrapingModule = WebscrapingModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([investing_asset_history_entity_1.InvestingAssetHistory, investing_asset_current_entity_1.InvestingAssetCurrent]),
        ],
        controllers: [webscraping_controller_1.WebscrapingController],
        providers: [
            webscraping_service_1.WebscrapingService,
            investing_current_job_1.InvestingCurrentJob,
            investing_current_persist_job_1.InvestingCurrentPersistJob,
        ],
        exports: [webscraping_service_1.WebscrapingService],
    })
], WebscrapingModule);
//# sourceMappingURL=webscraping.module.js.map