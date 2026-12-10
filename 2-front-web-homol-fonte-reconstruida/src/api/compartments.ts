import axios from 'utils/axios';

export type Compartment = {
  id: string;
  tankId: string;
  sequence: number;
  name: string;
  capacityLiters: number;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
};

export type ListCompartmentsParams = {
  page?: number;
  limit?: number;
  tankId?: string;
  sortBy?: 'sequence' | 'name' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
};

export type CompartmentsListResult = {
  message: string;
  data: Compartment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages?: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
  };
};

export type CreateCompartmentPayload = {
  tankId: string;
  sequence: number;
  name: string;
  capacityLiters: number;
  description?: string | null;
};

export type UpdateCompartmentPayload = Partial<CreateCompartmentPayload>;

export async function listCompartments(params?: ListCompartmentsParams): Promise<CompartmentsListResult> {
  const query = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 10,
    tankId: params?.tankId || undefined,
    sortBy: params?.sortBy ?? 'sequence',
    sortOrder: params?.sortOrder ?? 'asc'
  };
  const { data } = await axios.get<any>('/compartments', { params: query });
  const rows = Array.isArray(data?.data) ? data.data : [];
  return {
    message: data?.message ?? '',
    data: rows,
    pagination: {
      page: data?.pagination?.page ?? query.page,
      limit: data?.pagination?.limit ?? query.limit,
      total: data?.pagination?.total ?? rows.length,
      totalPages: data?.pagination?.totalPages,
      hasNextPage: data?.pagination?.hasNextPage,
      hasPreviousPage: data?.pagination?.hasPreviousPage
    }
  };
}

export async function getCompartment(id: string): Promise<Compartment> {
  const { data } = await axios.get<any>(`/compartments/${id}`);
  return (data?.data ?? data) as Compartment;
}

export async function createCompartment(payload: CreateCompartmentPayload): Promise<Compartment> {
  const { data } = await axios.post<any>('/compartments', payload);
  return (data?.data ?? data) as Compartment;
}

export async function updateCompartment(id: string, payload: UpdateCompartmentPayload): Promise<Compartment> {
  const { data } = await axios.patch<any>(`/compartments/${id}`, payload);
  return (data?.data ?? data) as Compartment;
}

export async function deleteCompartment(id: string): Promise<void> {
  await axios.delete(`/compartments/${id}`);
}

