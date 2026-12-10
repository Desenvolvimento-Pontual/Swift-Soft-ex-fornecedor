import axios from 'utils/axios';
import type { AsyncStartedResponse } from 'types/realtimeEvents';

export type TaskType =
  | 'EMAIL'
  | 'CALL'
  | 'MEETING'
  | 'WHATSAPP'
  | 'FOLLOW_UP'
  | 'ONBOARDING'
  | 'IN_PERSON_VISIT'
  | 'TASK';

export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELED' | 'LATE' | 'SCHEDULED';
export type TaskRecurrenceType = 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
export type TaskNotificationTime = 'AT_TIME' | 'FIVE_MINUTES' | 'FIFTEEN_MINUTES' | 'THIRTY_MINUTES' | 'ONE_HOUR' | 'ONE_DAY';

export type TaskRecurrence = {
  type: TaskRecurrenceType;
  weekDays?: number[];
  monthDays?: number[];
  hour: number;
  minute: number;
  notificationTime?: TaskNotificationTime;
};

export type TaskCustomer = {
  id?: string;
  displayName?: string;
  name?: string;
  [key: string]: any;
};

export type TaskNegotiation = {
  id?: string;
  status?: string;
  stage?: string;
  [key: string]: any;
};

export type TaskOwner = {
  id?: string;
  name?: string;
  fullName?: string;
  email?: string;
  [key: string]: any;
};

export type CommercialTask = {
  id: string;
  title?: string;
  description?: string | null;
  type?: TaskType;
  status?: TaskStatus;
  scheduledDate?: string | null;
  dueDate?: string | null;
  ownerId?: string | null;
  companyId?: string | null;
  customerId?: string | null;
  negotiationId?: string | null;
  customer?: TaskCustomer | null;
  company?: TaskCustomer | null;
  negotiation?: TaskNegotiation | null;
  owner?: TaskOwner | null;
  user?: TaskOwner | null;
  recurrence?: TaskRecurrence | null;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
};

export type ListTasksParams = {
  page?: number;
  limit?: number;
  orderBy?: 'asc' | 'desc';
  status?: TaskStatus | '';
  type?: TaskType | '';
  userId?: string;
  ownerId?: string;
  customerId?: string;
  companyId?: string;
  negotiationId?: string;
  startDate?: string;
  endDate?: string;
  filter?: string;
};

export type ListTasksResult = {
  message: string;
  data: CommercialTask[];
  pagination: { page: number; limit: number; total: number };
};

export type CreateTaskPayload = {
  title: string;
  description?: string;
  type: TaskType;
  status?: TaskStatus;
  scheduledDate?: string;
  dueDate?: string;
  ownerId?: string;
  companyId?: string;
  negotiationId?: string;
  recurrence?: TaskRecurrence;
};

export type CheckinPayload = {
  latitude: number;
  longitude: number;
  accuracy?: number;
  occurrence: string;
  note?: string;
};

function normalizeListPayload(data: any, fallback: { page: number; limit: number }): ListTasksResult {
  const items = Array.isArray(data) ? data : data?.data ?? [];

  return {
    message: data?.message ?? '',
    data: items,
    pagination: {
      page: data?.pagination?.page ?? fallback.page,
      limit: data?.pagination?.limit ?? fallback.limit,
      total: data?.pagination?.total ?? data?.total ?? items.length
    }
  };
}

export async function listTasks(params?: ListTasksParams): Promise<ListTasksResult> {
  const q = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 20,
    orderBy: params?.orderBy ?? 'desc',
    status: params?.status || undefined,
    type: params?.type || undefined,
    userId: params?.userId || undefined,
    ownerId: params?.ownerId || undefined,
    customerId: params?.customerId || undefined,
    companyId: params?.companyId || undefined,
    negotiationId: params?.negotiationId || undefined,
    startDate: params?.startDate || undefined,
    endDate: params?.endDate || undefined,
    filter: params?.filter || undefined
  };

  const { data } = await axios.get<any>('/tasks', { params: q });
  return normalizeListPayload(data, { page: q.page, limit: q.limit });
}

export async function getTask(id: string): Promise<CommercialTask> {
  const { data } = await axios.get<any>(`/tasks/${id}`);
  return (data?.data ?? data) as CommercialTask;
}

export async function createTask(payload: CreateTaskPayload): Promise<CommercialTask> {
  const { data } = await axios.post<any>('/tasks', payload);
  return (data?.data ?? data) as CommercialTask;
}

export async function updateTask(id: string, payload: Partial<CommercialTask>): Promise<CommercialTask> {
  const { data } = await axios.patch<any>(`/tasks/${id}`, payload);
  return (data?.data ?? data) as CommercialTask;
}

export async function deleteTask(id: string): Promise<void> {
  await axios.delete(`/tasks/${id}`);
}

export async function createTaskCheckin(id: string, payload: CheckinPayload) {
  const { data } = await axios.post<any>(`/tasks/${id}/checkin`, payload);
  return data?.data ?? data;
}

export async function uploadCheckinPhoto(checkinId: string, photo: File) {
  const form = new FormData();
  form.append('photo', photo);
  const { data } = await axios.post<any>(`/tasks/checkin/${checkinId}/photo`, form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data?.data ?? data;
}

function normalizeTaskAsyncStarted(payload: unknown): AsyncStartedResponse {
  const record = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
  if (record.status === 'started') {
    return { status: 'started', executionId: record.executionId as string | undefined };
  }
  return { status: 'started' };
}

/** HTTP 202 — resultado em `tasks:metrics-refreshed`. */
export async function refreshCommercialMetrics(): Promise<AsyncStartedResponse> {
  const { data, status } = await axios.post('/tasks/commercial-metrics/refresh');
  if (status === 202) return normalizeTaskAsyncStarted(data);
  return normalizeTaskAsyncStarted(data?.data ?? data);
}

/** HTTP 202 — resultado em `tasks:alerts-finished`. */
export async function runCommercialAlerts(): Promise<AsyncStartedResponse> {
  const { data, status } = await axios.post('/tasks/commercial-alerts/run');
  if (status === 202) return normalizeTaskAsyncStarted(data);
  return normalizeTaskAsyncStarted(data?.data ?? data);
}

export const taskTypeLabel: Record<TaskType, string> = {
  EMAIL: 'E-mail',
  CALL: 'Ligacao',
  MEETING: 'Reuniao',
  WHATSAPP: 'WhatsApp',
  FOLLOW_UP: 'Acompanhamento',
  ONBOARDING: 'Integracao',
  IN_PERSON_VISIT: 'Visita presencial',
  TASK: 'Tarefa'
};

export const taskStatusLabel: Record<TaskStatus, string> = {
  PENDING: 'Pendente',
  IN_PROGRESS: 'Em andamento',
  COMPLETED: 'Concluida',
  CANCELED: 'Cancelada',
  LATE: 'Atrasada',
  SCHEDULED: 'Agendada'
};

export function getAlertType(description?: string | null) {
  if (!description) return null;
  if (description.includes('[alert:commercial.no_repurchase]')) return 'Cliente sem recompra';
  if (description.includes('[alert:commercial.stale_negotiation]')) return 'Negociacao parada';
  if (description.includes('[alert:commercial.follow_up_needed]')) return 'Acompanhamento necessario';
  if (description.includes('[alert:commercial.volume_drop]')) return 'Queda de volume';
  return null;
}

export function cleanTaskDescription(description?: string | null) {
  return normalizeTaskDisplayText((description ?? '').replace(/\[alert:[^\]]+\]\s*/g, ''));
}

export function normalizeTaskDisplayText(value?: string | null) {
  return (value ?? '')
    .replace(/\bfollow[-\s]?up\b/gi, 'Acompanhamento')
    .replace(/\bfollowup\b/gi, 'Acompanhamento');
}
