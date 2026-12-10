import { Repository } from 'typeorm';
import { RedisService } from '../../_common/redis/redis.service';
import { I18nService } from 'nestjs-i18n';
import { CreateUserInput, UpdateUserInput, PaginationInput } from './users.schema';
import { SensitiveFieldsService } from '../../privacy/sensitive-fields.service';
import { User } from './user.entity';
import { Customer } from '../customers/entities/customer.entity';
import { UserCustomer } from './user-customer.entity';
import { Role } from '../roles/role.entity';
import { Department } from '../departments/department.entity';
import { DepartmentRole } from '../departments/department-role.entity';
import { RefreshToken } from '../../auth/refresh-token.entity';
import { AccountBlock } from '../../auth/account-block.entity';
export declare class UsersService {
    private usersRepo;
    private rolesRepo;
    private deptRepo;
    private deptRoleRepo;
    private rtRepo;
    private abRepo;
    private customerRepo;
    private userCustomerRepo;
    private redis;
    private i18n;
    private sfService;
    constructor(usersRepo: Repository<User>, rolesRepo: Repository<Role>, deptRepo: Repository<Department>, deptRoleRepo: Repository<DepartmentRole>, rtRepo: Repository<RefreshToken>, abRepo: Repository<AccountBlock>, customerRepo: Repository<Customer>, userCustomerRepo: Repository<UserCustomer>, redis: RedisService, i18n: I18nService, sfService: SensitiveFieldsService);
    private readonly ADMIN_ROLE_NAME;
    private getLang;
    private countAdminsInCompany;
    private readonly BASE_SELECT;
    private readonly ROLE_SELECT;
    private requesterCompanyId;
    private buildUserSelectDynamic;
    sanitizeUpdatePayload(payload: any, requesterId: string): Promise<Partial<any>>;
    create(data: CreateUserInput, currentUserId: string): Promise<{
        message: string;
        data: User;
    }>;
    findAll(query: PaginationInput): Promise<{
        message: string;
        data: any[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    findOne(id: string): Promise<{
        message: string;
        data: any;
    }>;
    update(id: string, data: UpdateUserInput): Promise<{
        data: User;
        warning: string;
        message: string;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
        warning: string;
    } | {
        message: string;
        warning?: undefined;
    }>;
    findByEmail(email: string): Promise<User>;
    findUserForAuth(email: string): Promise<User>;
    findAllDynamic(query: PaginationInput, ctx: {
        requesterId: string;
    }): Promise<{
        message: string;
        data: any[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    findOneDynamic(id: string, requesterId?: string): Promise<{
        message: string;
        data: any;
    }>;
    updateDynamic(id: string, data: UpdateUserInput, ctx: {
        requesterId: string;
    }): Promise<{
        data: User;
        warning: string;
        message: string;
    }>;
    updateAvatarId(id: string, fileId: string): Promise<void>;
    getAvatarMeta(id: string): Promise<User>;
    getBasicForBlock(id: string): Promise<User>;
    listUserCustomers(userId: string): Promise<{
        data: Customer[];
    }>;
    addUserCustomer(userId: string, customerId: string): Promise<{
        message: string;
    }>;
    removeUserCustomer(userId: string, customerId: string): Promise<{
        message: string;
    }>;
}
