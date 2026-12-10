import axios from 'utils/axios';

/** Path do CRUD de produtos no backend (ex.: /products ou /produtos). Configure em VITE_APP_PRODUCTS_API_PATH se necessário. */
const PRODUCTS_PATH = import.meta.env.VITE_APP_PRODUCTS_API_PATH || '/products';

export type Product = {
  id: string;
  name: string;
  code?: string | null;
  description?: string | null;
  active?: boolean;
  defaultUnit?: string;
  pricingBasis?: string;
  /** Categoria fiscal para ICMS/PIS-COFINS (ex.: DIESEL_S10, DIESEL_S500, GASOLINA). */
  category?: string | null;
  taxCategory?: string | null;
  costPrice?: number;
  salePrice?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductListResponse = {
  message?: string;
  data: Product[];
  pagination?: { page: number; limit: number; total: number };
  total?: number;
};

export type ListProductsParams = {
  search?: string;
  page?: number;
  limit?: number;
  active?: boolean;
};

function normalizeListResponse(res: ProductListResponse) {
  const list = Array.isArray(res.data) ? res.data : [];
  const total = res.pagination?.total ?? res.total ?? list.length;
  return {
    message: res.message ?? '',
    data: list,
    pagination: {
      page: res.pagination?.page ?? 1,
      limit: res.pagination?.limit ?? list.length,
      total
    }
  };
}

/** Lista produtos usando o CRUD do backend. */
export async function listProducts(params?: ListProductsParams) {
  const q = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 20,
    search: params?.search || undefined,
    active: params?.active
  };
  const { data } = await axios.get<ProductListResponse>(PRODUCTS_PATH, { params: q });
  return normalizeListResponse(data);
}

/** Busca um produto por ID (CRUD backend). */
export async function getProduct(id: string) {
  const { data } = await axios.get<{ message?: string; data?: Product } | Product>(`${PRODUCTS_PATH}/${id}`);
  return (data && typeof data === 'object' && 'data' in data ? (data as { data: Product }).data : data) as Product;
}

/** Cria produto (CRUD backend). */
export async function createProduct(payload: {
  name: string;
  code?: string | null;
  description?: string | null;
  active?: boolean;
  defaultUnit: string;
  pricingBasis: string;
  costPrice: number;
  salePrice: number;
}) {
  const { data } = await axios.post<{ message?: string; data?: Product } | Product>(PRODUCTS_PATH, payload);
  return (data && typeof data === 'object' && 'data' in data ? (data as { data: Product }).data : data) as Product;
}

export type UpdateProductDTO = Partial<{
  name: string;
  code: string | null;
  description: string | null;
  active: boolean;
  defaultUnit: string;
  pricingBasis: string;
  costPrice: number;
  salePrice: number;
}>;

/** Atualiza produto (CRUD backend). */
export async function updateProduct(id: string, payload: UpdateProductDTO) {
  const { data } = await axios.patch<{ message?: string; data?: Product } | Product>(`${PRODUCTS_PATH}/${id}`, payload);
  return (data && typeof data === 'object' && 'data' in data ? (data as { data: Product }).data : data) as Product;
}

/** Remove produto (CRUD backend). */
export async function deleteProduct(id: string) {
  const { data } = await axios.delete<{ message?: string }>(`${PRODUCTS_PATH}/${id}`);
  return data ?? { message: 'Removido' };
}
