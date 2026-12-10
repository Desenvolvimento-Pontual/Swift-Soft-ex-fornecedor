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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlacklistedDevice = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../administration/users/user.entity");
let BlacklistedDevice = class BlacklistedDevice {
};
exports.BlacklistedDevice = BlacklistedDevice;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], BlacklistedDevice.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], BlacklistedDevice.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'device_hash', type: 'text' }),
    __metadata("design:type", String)
], BlacklistedDevice.prototype, "deviceHash", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'ip_subnet', type: 'text' }),
    __metadata("design:type", String)
], BlacklistedDevice.prototype, "ipSubnet", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_agent', type: 'text' }),
    __metadata("design:type", String)
], BlacklistedDevice.prototype, "userAgent", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reason', type: 'text', nullable: true }),
    __metadata("design:type", String)
], BlacklistedDevice.prototype, "reason", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], BlacklistedDevice.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], BlacklistedDevice.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], BlacklistedDevice.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], BlacklistedDevice.prototype, "user", void 0);
exports.BlacklistedDevice = BlacklistedDevice = __decorate([
    (0, typeorm_1.Entity)('blacklisted_device'),
    (0, typeorm_1.Index)(['userId', 'deviceHash'], { unique: true }),
    (0, typeorm_1.Index)(['userId', 'deletedAt'])
], BlacklistedDevice);
//# sourceMappingURL=blacklisted-device.entity.js.map