import { Department } from '../departments/department.entity';
import { Role } from '../roles/role.entity';
import { User } from '../users/user.entity';
import { Product } from '../products/product.entity';
export declare class Company {
    id: string;
    name: string;
    tradeName: string | null;
    cnpj: string | null;
    email: string | null;
    phone: string | null;
    website: string | null;
    signatureUserId: string | null;
    signatureUser?: User | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    departments?: Department[];
    roles?: Role[];
    users?: User[];
    products?: Product[];
}
