export declare class ListCustomersDto {
    q?: string;
    search?: string;
    page?: number;
    limit?: number;
    orderBy?: 'createdAt' | 'updatedAt' | 'displayName';
    order?: 'asc' | 'desc';
    kind?: 'PERSON' | 'COMPANY';
    includeHierarchy?: boolean;
}
