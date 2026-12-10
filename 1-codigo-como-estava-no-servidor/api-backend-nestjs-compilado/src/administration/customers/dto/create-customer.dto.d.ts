import { CustomerKind } from '../entities';
import { CreateAddressDto } from './address.dto';
export declare class CreatePersonNestedDto {
    fullName: string;
    cpf: string;
    rg?: string;
    birthDate?: string;
    email?: string;
    phone?: string;
    addresses?: CreateAddressDto[];
}
export declare class CompanyPersonRefDto {
    personId?: string;
    cpf?: string;
    role?: string;
    isPrimary?: boolean;
    isLegalRepresentative?: boolean;
    startedOn?: string;
    endedOn?: string;
    createPerson?: CreatePersonNestedDto;
}
export declare class CreateCompanyNestedDto {
    legalName: string;
    tradeName?: string;
    cnpj: string;
    stateRegistration?: string;
    municipalRegistration?: string;
    email?: string;
    phone?: string;
    status?: string;
    openingDate?: string;
    legalNature?: string;
    size?: string;
    mainActivity?: string;
    secondaryActivities?: string[];
    addresses?: CreateAddressDto[];
    people?: CompanyPersonRefDto[];
}
export declare class CreateCustomerDto {
    kind: CustomerKind;
    displayName: string;
    person?: CreatePersonNestedDto;
    company?: CreateCompanyNestedDto;
}
