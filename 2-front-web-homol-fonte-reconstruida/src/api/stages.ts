import axios from 'utils/axios';

export type Stage = {
  id: string;
  name: string;
  order?: number;
  funnelId?: string;
  [key: string]: any;
};

export type StageListResult = {
  message?: string;
  data: Stage[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
};

export type StageResult = {
  message?: string;
  data: Stage;
};

export type ListStagesParams = {
  page?: number;
  limit?: number;
  search?: string;
  funnelId?: string;
};

/**
 * Lista etapas. GET /stages
 * Paginação e busca por nome. Opcional: funnelId para filtrar por funil.
 */
export async function listStages(params?: ListStagesParams): Promise<StageListResult> {
  const { data } = await axios.get<StageListResult>('/stages', { params: params ?? {} });
  if (Array.isArray(data)) {
    return { data, pagination: { page: 1, limit: data.length, total: data.length } };
  }
  return {
    message: data?.message,
    data: data?.data ?? [],
    pagination: data?.pagination
  };
}

/**
 * Busca etapa por ID. GET /stages/:id
 */
export async function getStage(id: string): Promise<StageResult> {
  const { data } = await axios.get<StageResult>(`/stages/${id}`);
  return data;
}

/**
 * Cria etapa. POST /stages
 */
export async function createStage(payload: {
  name: string;
  funnelId: string;
  order?: number;
  [key: string]: any;
}): Promise<StageResult> {
  const { data } = await axios.post<StageResult>('/stages', payload);
  return data;
}

/**
 * Atualiza etapa (completo). PUT /stages/:id
 */
export async function updateStage(
  id: string,
  payload: Partial<{ name: string; funnelId: string; order: number }> & Record<string, any>
): Promise<StageResult> {
  const { data } = await axios.put<StageResult>(`/stages/${id}`, payload);
  return data;
}

/**
 * Atualiza etapa (parcial). PATCH /stages/:id
 */
export async function patchStage(
  id: string,
  payload: Partial<{ name: string; funnelId: string; order: number }> & Record<string, any>
): Promise<StageResult> {
  const { data } = await axios.patch<StageResult>(`/stages/${id}`, payload);
  return data;
}

/**
 * Exclui etapa (definitivo). DELETE /stages/:id
 */
export async function deleteStage(id: string): Promise<{ message?: string }> {
  const { data } = await axios.delete<{ message?: string }>(`/stages/${id}`);
  return data;
}

/**
 * Exclui etapa (soft delete). PATCH /stages/:id/soft-delete
 */
export async function softDeleteStage(id: string): Promise<StageResult> {
  const { data } = await axios.patch<StageResult>(`/stages/${id}/soft-delete`);
  return data;
}
