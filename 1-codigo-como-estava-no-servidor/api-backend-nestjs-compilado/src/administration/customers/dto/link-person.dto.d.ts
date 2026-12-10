import { CreatePersonNestedDto } from './create-customer.dto';
export declare class LinkPersonDto {
    personId?: string;
    cpf?: string;
    role?: string;
    isPrimary?: boolean;
    isLegalRepresentative?: boolean;
    createPerson?: CreatePersonNestedDto;
}
