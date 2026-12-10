"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateBranchAcceptingShortSchema = exports.CreateBranchSchema = exports.LinkPersonSchema = exports.UpdateCustomerSchema = exports.CreateCustomerSchema = exports.CreateCompanyNestedSchema = exports.CompanyPersonRefSchema = exports.CreatePersonNestedSchema = exports.UpdateAddressSchema = exports.CreateAddressSchema = void 0;
const zod_1 = require("zod");
const entities_1 = require("./entities");
exports.CreateAddressSchema = zod_1.z.object({
    addressType: zod_1.z.nativeEnum(entities_1.AddressType),
    label: zod_1.z.string().optional(),
    isPrimary: zod_1.z.boolean().optional(),
    street: zod_1.z.string(),
    number: zod_1.z.string().optional(),
    complement: zod_1.z.string().optional(),
    district: zod_1.z.string().optional(),
    city: zod_1.z.string(),
    state: zod_1.z.string(),
    postalCode: zod_1.z.string(),
    country: zod_1.z.string().optional(),
    reference: zod_1.z.string().optional(),
});
exports.UpdateAddressSchema = exports.CreateAddressSchema.partial();
exports.CreatePersonNestedSchema = zod_1.z.object({
    fullName: zod_1.z.string(),
    cpf: zod_1.z.string(),
    rg: zod_1.z.string().optional(),
    birthDate: zod_1.z.string().optional(),
    email: zod_1.z.string().email().optional().or(zod_1.z.literal('')),
    phone: zod_1.z.string().optional(),
    addresses: zod_1.z.array(exports.CreateAddressSchema).optional(),
});
exports.CompanyPersonRefSchema = zod_1.z.object({
    personId: zod_1.z.string().optional(),
    cpf: zod_1.z.string().optional(),
    role: zod_1.z.string().optional(),
    isPrimary: zod_1.z.boolean().optional(),
    isLegalRepresentative: zod_1.z.boolean().optional(),
    startedOn: zod_1.z.string().optional(),
    endedOn: zod_1.z.string().optional(),
    createPerson: exports.CreatePersonNestedSchema.optional(),
});
exports.CreateCompanyNestedSchema = zod_1.z.object({
    legalName: zod_1.z.string(),
    tradeName: zod_1.z.string().optional(),
    cnpj: zod_1.z.string(),
    stateRegistration: zod_1.z.string().optional(),
    municipalRegistration: zod_1.z.string().optional(),
    email: zod_1.z.string().email().optional().or(zod_1.z.literal('')),
    phone: zod_1.z.string().optional(),
    status: zod_1.z.string().optional(),
    openingDate: zod_1.z.string().optional(),
    legalNature: zod_1.z.string().optional(),
    size: zod_1.z.string().optional(),
    mainActivity: zod_1.z.string().optional(),
    secondaryActivities: zod_1.z.array(zod_1.z.string()).optional(),
    addresses: zod_1.z.array(exports.CreateAddressSchema).optional(),
    people: zod_1.z.array(exports.CompanyPersonRefSchema).optional(),
});
exports.CreateCustomerSchema = zod_1.z.object({
    kind: zod_1.z.nativeEnum(entities_1.CustomerKind),
    displayName: zod_1.z.string(),
    person: exports.CreatePersonNestedSchema.optional(),
    company: exports.CreateCompanyNestedSchema.optional(),
});
exports.UpdateCustomerSchema = zod_1.z.object({
    displayName: zod_1.z.string().optional(),
    isActive: zod_1.z.boolean().optional(),
    fullName: zod_1.z.string().optional(),
    cpf: zod_1.z.string().optional(),
    rg: zod_1.z.string().optional(),
    birthDate: zod_1.z.string().optional(),
    email: zod_1.z.string().email().optional().or(zod_1.z.literal('')),
    phone: zod_1.z.string().optional(),
});
exports.LinkPersonSchema = zod_1.z.object({
    personId: zod_1.z.string().optional(),
    cpf: zod_1.z.string().optional(),
    role: zod_1.z.string().optional(),
    isPrimary: zod_1.z.boolean().optional(),
    isLegalRepresentative: zod_1.z.boolean().optional(),
    createPerson: exports.CreatePersonNestedSchema.optional(),
});
exports.CreateBranchSchema = zod_1.z
    .object({
    existingCustomerId: zod_1.z.string().optional(),
    createCustomer: exports.CreateCustomerSchema.optional(),
    note: zod_1.z.string().optional(),
    since: zod_1.z.string().optional(),
    until: zod_1.z.string().optional(),
})
    .strict();
exports.CreateBranchAcceptingShortSchema = zod_1.z.union([
    exports.CreateCustomerSchema.extend({
        note: zod_1.z.string().optional(),
        since: zod_1.z.string().optional(),
        until: zod_1.z.string().optional(),
    }).strict(),
    exports.CreateBranchSchema,
]);
//# sourceMappingURL=customers.schema.js.map