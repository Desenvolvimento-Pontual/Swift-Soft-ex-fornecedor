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
exports.Product = exports.PricingBasis = exports.MeasurementUnit = exports.ProductCategory = exports.ProductKind = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../company/company.entity");
var ProductKind;
(function (ProductKind) {
    ProductKind["PRODUCT"] = "PRODUCT";
    ProductKind["SERVICE"] = "SERVICE";
})(ProductKind || (exports.ProductKind = ProductKind = {}));
var ProductCategory;
(function (ProductCategory) {
    ProductCategory["GENERIC"] = "GENERIC";
    ProductCategory["GASOLINA"] = "GASOLINA";
    ProductCategory["DIESEL_S10"] = "DIESEL_S10";
    ProductCategory["DIESEL_S50"] = "DIESEL_S50";
    ProductCategory["ARLA"] = "ARLA";
})(ProductCategory || (exports.ProductCategory = ProductCategory = {}));
var MeasurementUnit;
(function (MeasurementUnit) {
    MeasurementUnit["LITRO"] = "LITRO";
    MeasurementUnit["UNIDADE"] = "UNIDADE";
    MeasurementUnit["GALAO"] = "GALAO";
})(MeasurementUnit || (exports.MeasurementUnit = MeasurementUnit = {}));
var PricingBasis;
(function (PricingBasis) {
    PricingBasis["PER_LITER"] = "PER_LITER";
    PricingBasis["PER_UNIT"] = "PER_UNIT";
})(PricingBasis || (exports.PricingBasis = PricingBasis = {}));
let Product = class Product {
};
exports.Product = Product;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], Product.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], Product.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'code', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Product.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', type: 'text' }),
    __metadata("design:type", String)
], Product.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'kind', type: 'text' }),
    __metadata("design:type", String)
], Product.prototype, "kind", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'category', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Product.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'allowed_units',
        type: 'text',
        array: true,
        nullable: false,
    }),
    __metadata("design:type", Array)
], Product.prototype, "allowedUnits", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'default_unit', type: 'text' }),
    __metadata("design:type", String)
], Product.prototype, "defaultUnit", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pricing_basis', type: 'text' }),
    __metadata("design:type", String)
], Product.prototype, "pricingBasis", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'unit_volume_liters',
        type: 'numeric',
        precision: 12,
        scale: 4,
        nullable: true,
    }),
    __metadata("design:type", String)
], Product.prototype, "unitVolumeLiters", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'gallon_volume_liters',
        type: 'numeric',
        precision: 12,
        scale: 4,
        nullable: true,
    }),
    __metadata("design:type", String)
], Product.prototype, "gallonVolumeLiters", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'cost_price',
        type: 'numeric',
        precision: 12,
        scale: 4,
    }),
    __metadata("design:type", String)
], Product.prototype, "costPrice", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'sale_price',
        type: 'numeric',
        precision: 12,
        scale: 4,
    }),
    __metadata("design:type", String)
], Product.prototype, "salePrice", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Product.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Product.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Product.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Product.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, (c) => c.products),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], Product.prototype, "company", void 0);
exports.Product = Product = __decorate([
    (0, typeorm_1.Entity)({ name: 'product' })
], Product);
//# sourceMappingURL=product.entity.js.map