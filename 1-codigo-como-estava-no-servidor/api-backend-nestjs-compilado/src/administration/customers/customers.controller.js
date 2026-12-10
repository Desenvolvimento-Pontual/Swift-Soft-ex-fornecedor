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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomersController = void 0;
const common_1 = require("@nestjs/common");
const customers_service_1 = require("./customers.service");
const zod_validation_pipe_1 = require("../../_common/pipes/zod-validation.pipe");
const rule_decorator_1 = require("../../auth/decorators/rule.decorator");
const user_decorator_1 = require("../../_common/decorators/user.decorator");
const http_bodies_1 = require("./http-bodies");
const update_customer_dto_1 = require("./dto/update-customer.dto");
const address_dto_1 = require("./dto/address.dto");
const update_address_dto_1 = require("./dto/update-address.dto");
const link_person_dto_1 = require("./dto/link-person.dto");
const update_company_dto_1 = require("./dto/update-company.dto");
const list_customers_dto_1 = require("./dto/list-customers.dto");
let CustomersController = class CustomersController {
    constructor(svc) {
        this.svc = svc;
    }
    listCompanies(q, search, requesterId) {
        return this.svc.listByKind('COMPANY', q ?? search, requesterId);
    }
    listPeople(q, search, requesterId) {
        return this.svc.listByKind('PERSON', q ?? search, requesterId);
    }
    async consultCnpj(cnpj) {
        return this.svc.consultCnpj(cnpj);
    }
    async consultCnpjReceitaFederal(cnpj) {
        return this.svc.consultCnpj(cnpj);
    }
    async customers360(search, q, page, limit, status, requesterId) {
        return this.svc.customers360({
            search: search ?? q,
            page,
            limit,
            status,
            requesterId,
        });
    }
    async listAllCustomers(params, requesterId) {
        return this.svc.listAllCustomers(params, requesterId);
    }
    create(dto, userId) {
        return this.svc.createCustomer(dto, userId);
    }
    findOne(id, tree) {
        return this.svc.getCustomer(id, { tree: !!tree });
    }
    update(id, dto) {
        return this.svc.updateCustomer(id, dto);
    }
    updateCompany(customerId, dto) {
        return this.svc.updateCompanyForCustomer(customerId, dto);
    }
    remove(id) {
        return this.svc.deleteCustomer(id);
    }
    listAddresses(customerId) {
        return this.svc.listAddresses(customerId);
    }
    addAddress(customerId, dto) {
        return this.svc.addAddressForCustomer(customerId, dto);
    }
    updateAddress(customerId, addressId, dto) {
        return this.svc.updateAddressForCustomer(customerId, addressId, dto);
    }
    deleteAddress(customerId, addressId) {
        return this.svc.deleteAddressForCustomer(customerId, addressId);
    }
    listCompanyPeople(customerId) {
        return this.svc.listCompanyPeople(customerId);
    }
    linkPerson(customerId, dto) {
        return this.svc.linkPersonToCompanyByCustomerId(customerId, dto);
    }
    unlinkPerson(customerId, personId) {
        return this.svc.unlinkPersonFromCompany(customerId, personId);
    }
    listBranches(customerId) {
        return this.svc.listBranches(customerId);
    }
    createBranch(customerId, dto) {
        return this.svc.createBranchByCustomerId(customerId, dto);
    }
    linkExistingBranch(customerId, childId) {
        return this.svc.createBranchByCustomerId(customerId, {
            existingCustomerId: childId,
        });
    }
    removeBranch(customerId, childId) {
        return this.svc.removeBranch(customerId, childId);
    }
};
exports.CustomersController = CustomersController;
__decorate([
    (0, rule_decorator_1.Authz)('customers.read'),
    (0, common_1.Get)('companies'),
    __param(0, (0, common_1.Query)('q')),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "listCompanies", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.read'),
    (0, common_1.Get)('people'),
    __param(0, (0, common_1.Query)('q')),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "listPeople", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.read'),
    (0, common_1.Get)('cnpj/:cnpj'),
    __param(0, (0, common_1.Param)('cnpj')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CustomersController.prototype, "consultCnpj", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.read'),
    (0, common_1.Get)('receita-federal/:cnpj'),
    __param(0, (0, common_1.Param)('cnpj')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CustomersController.prototype, "consultCnpjReceitaFederal", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.read'),
    (0, common_1.Get)('360'),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('q')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __param(4, (0, common_1.Query)('status')),
    __param(5, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, Object, String, String]),
    __metadata("design:returntype", Promise)
], CustomersController.prototype, "customers360", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.read'),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_customers_dto_1.ListCustomersDto, String]),
    __metadata("design:returntype", Promise)
], CustomersController.prototype, "listAllCustomers", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.create'),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [http_bodies_1.CreateCustomerBody, String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "create", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.read'),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('tree', new common_1.ParseBoolPipe({ optional: true }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Boolean]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "findOne", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.update'),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_customer_dto_1.UpdateCustomerDto]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "update", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.company.update'),
    (0, common_1.Patch)(':customerId/company'),
    __param(0, (0, common_1.Param)('customerId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_company_dto_1.UpdateCompanyDto]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "updateCompany", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.delete'),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "remove", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.addresses.read'),
    (0, common_1.Get)(':customerId/addresses'),
    __param(0, (0, common_1.Param)('customerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "listAddresses", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.addresses.create'),
    (0, common_1.Post)(':customerId/addresses'),
    __param(0, (0, common_1.Param)('customerId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, address_dto_1.CreateAddressDto]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "addAddress", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.addresses.update'),
    (0, common_1.Patch)(':customerId/addresses/:addressId'),
    __param(0, (0, common_1.Param)('customerId')),
    __param(1, (0, common_1.Param)('addressId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_address_dto_1.UpdateAddressDto]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "updateAddress", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.addresses.delete'),
    (0, common_1.Delete)(':customerId/addresses/:addressId'),
    __param(0, (0, common_1.Param)('customerId')),
    __param(1, (0, common_1.Param)('addressId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "deleteAddress", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.people.read'),
    (0, common_1.Get)(':customerId/people'),
    __param(0, (0, common_1.Param)('customerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "listCompanyPeople", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.people.create'),
    (0, common_1.Post)(':customerId/people'),
    __param(0, (0, common_1.Param)('customerId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, link_person_dto_1.LinkPersonDto]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "linkPerson", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.people.delete'),
    (0, common_1.Delete)(':customerId/people/:personId'),
    __param(0, (0, common_1.Param)('customerId')),
    __param(1, (0, common_1.Param)('personId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "unlinkPerson", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.branches.read'),
    (0, common_1.Get)(':customerId/branches'),
    __param(0, (0, common_1.Param)('customerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "listBranches", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.branches.create'),
    (0, common_1.Post)(':customerId/branches'),
    __param(0, (0, common_1.Param)('customerId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, http_bodies_1.CreateBranchBody]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "createBranch", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.branches.create'),
    (0, common_1.Post)(':customerId/branches/:childId'),
    __param(0, (0, common_1.Param)('customerId')),
    __param(1, (0, common_1.Param)('childId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "linkExistingBranch", null);
__decorate([
    (0, rule_decorator_1.Authz)('customers.branches.delete'),
    (0, common_1.Delete)(':customerId/branches/:childId'),
    __param(0, (0, common_1.Param)('customerId')),
    __param(1, (0, common_1.Param)('childId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "removeBranch", null);
exports.CustomersController = CustomersController = __decorate([
    (0, common_1.UsePipes)(zod_validation_pipe_1.ZodValidationPipe),
    (0, common_1.Controller)('customers'),
    __metadata("design:paramtypes", [customers_service_1.CustomersService])
], CustomersController);
//# sourceMappingURL=customers.controller.js.map