import { AddressType } from '../entities';
export declare class UpdateAddressDto {
    addressType?: AddressType;
    label?: string;
    isPrimary?: boolean;
    street?: string;
    number?: string;
    complement?: string;
    district?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    reference?: string;
}
