"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateBranchBody = exports.CreateCustomerBody = void 0;
const customers_schema_1 = require("./customers.schema");
class CreateCustomerBody {
}
exports.CreateCustomerBody = CreateCustomerBody;
CreateCustomerBody.schema = customers_schema_1.CreateCustomerSchema;
class CreateBranchBody {
}
exports.CreateBranchBody = CreateBranchBody;
CreateBranchBody.schema = customers_schema_1.CreateBranchAcceptingShortSchema;
//# sourceMappingURL=http-bodies.js.map