import axios from 'utils/axios';

export type Funnel = {
  id: string;
  name?: string;
  description?: string;
  color?: string;
  team?: string | { id?: string; name?: string };
  teamId?: string;
  teamName?: string;
  stages?: Array<{
    id: string;
    name: string;
    order?: number;
  }>;
  [key: string]: any;
};

export type FunnelListResult = {
  message: string;
  data: Funnel[];
};

export type FunnelResult = {
  message: string;
  data: Funnel;
};

export type FunnelHistoryItem = {
  id: string;
  action?: 'CREATE' | 'UPDATE' | 'DELETE' | string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  at: string;
  [key: string]: any;
};

export type FunnelHistoryResult = {
  message?: string;
  data: FunnelHistoryItem[];
};

/**
 * Lista funis de negociação.
 * Usa o endpoint GET /funnels já existente no backend.
 */
export async function listFunnels(): Promise<FunnelListResult> {
  const { data } = await axios.get<FunnelListResult>('/funnels');
  return data;
}

export async function createFunnel(payload: Record<string, any>): Promise<FunnelResult> {
  const { data } = await axios.post<FunnelResult>('/funnels', payload);
  return data;
}

export async function updateFunnel(id: string, payload: Record<string, any>): Promise<FunnelResult> {
  const { data } = await axios.put<FunnelResult>(`/funnels/${id}`, payload);
  return data;
}

export async function deleteFunnel(id: string): Promise<{ message: string }> {
  const { data } = await axios.delete<{ message: string }>(`/funnels/${id}`);
  return data;
}

/**
 * Histórico de edição do funil. GET /funnels/:id/history
 */
export async function getFunnelHistory(id: string): Promise<FunnelHistoryResult> {
  const { data } = await axios.get<FunnelHistoryResult>(`/funnels/${id}/history`);
  return data;
}
