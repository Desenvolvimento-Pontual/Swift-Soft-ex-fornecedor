import axios from 'utils/axios';

const TRUCK_DOC_UPLOAD_TIMEOUT_MS = 300_000;
const SLOW_UPLOAD_WARN_MS = 20_000;

function toMb(bytes?: number) {
  if (!bytes || bytes <= 0) return '0 MB';
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function toUploadMessage(err: any, action: 'criar' | 'atualizar') {
  const backendMessage = err?.response?.data?.message;
  const baseMessage = Array.isArray(backendMessage) ? backendMessage.join(' | ') : backendMessage;
  if (err?.code === 'ECONNABORTED') {
    return `Timeout ao ${action} documento do caminhão. O upload excedeu ${Math.floor(TRUCK_DOC_UPLOAD_TIMEOUT_MS / 1000)}s.`;
  }
  return baseMessage || `Falha ao ${action} documento do caminhão.`;
}

export type TruckDocumentStatus = 'valid' | 'expired' | 'pending_review' | 'invalid';

export type TruckDocument = {
  id: string;
  truckId: string;
  documentNumber?: string | null;
  issueDate?: string | null;
  expirationDate?: string | null;
  fileUrl: string;
  status: TruckDocumentStatus;
  statusReason?: string | null;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
};

export type ListTruckDocumentsParams = {
  page?: number;
  limit?: number;
  truckId?: string;
  status?: TruckDocumentStatus;
  sortBy?: 'createdAt' | 'status' | 'expirationDate';
  sortOrder?: 'asc' | 'desc';
};

export type TruckDocumentsListResult = {
  message: string;
  data: TruckDocument[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages?: number;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
  };
};

export type CreateTruckDocumentPayload = {
  truckId: string;
  documentNumber?: string | null;
  issueDate?: string;
  expirationDate?: string;
  file?: File;
  fileUrl?: string;
  status?: TruckDocumentStatus;
  statusReason?: string | null;
  description?: string | null;
};

export type UpdateTruckDocumentPayload = Partial<CreateTruckDocumentPayload>;

export async function listTruckDocuments(params?: ListTruckDocumentsParams): Promise<TruckDocumentsListResult> {
  const query = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 10,
    truckId: params?.truckId || undefined,
    status: params?.status || undefined,
    sortBy: params?.sortBy ?? 'createdAt',
    sortOrder: params?.sortOrder ?? 'desc'
  };
  const { data } = await axios.get<any>('/truck-documents', { params: query });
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

export async function getTruckDocument(id: string): Promise<TruckDocument> {
  const { data } = await axios.get<any>(`/truck-documents/${id}`);
  return (data?.data ?? data) as TruckDocument;
}

export async function createTruckDocument(payload: CreateTruckDocumentPayload): Promise<TruckDocument> {
  const startMs = Date.now();
  console.info('[FROTA][UPLOAD] createTruckDocument:start', {
    truckId: payload.truckId,
    fileName: payload.file?.name,
    fileSizeBytes: payload.file?.size,
    fileSizeMb: toMb(payload.file?.size),
    fileType: payload.file?.type,
    timeoutMs: TRUCK_DOC_UPLOAD_TIMEOUT_MS
  });

  const formData = new FormData();
  formData.append('truckId', payload.truckId);
  formData.append('status', payload.status ?? 'valid');
  if (payload.documentNumber) formData.append('documentNumber', payload.documentNumber);
  if (payload.issueDate) formData.append('issueDate', payload.issueDate);
  if (payload.expirationDate) formData.append('expirationDate', payload.expirationDate);
  if (payload.statusReason) formData.append('statusReason', payload.statusReason);
  if (payload.description) formData.append('description', payload.description);
  if (payload.file) formData.append('file', payload.file);
  if (payload.fileUrl) formData.append('fileUrl', payload.fileUrl);

  try {
    const { data } = await axios.post<any>('/truck-documents', formData, {
      timeout: TRUCK_DOC_UPLOAD_TIMEOUT_MS
    });
    const elapsedMs = Date.now() - startMs;
    if (elapsedMs >= SLOW_UPLOAD_WARN_MS) {
      console.warn('[FROTA][UPLOAD] createTruckDocument:slow', {
        elapsedMs,
        fileName: payload.file?.name,
        fileSizeMb: toMb(payload.file?.size)
      });
    } else {
      console.info('[FROTA][UPLOAD] createTruckDocument:ok', { elapsedMs });
    }
    return (data?.data ?? data) as TruckDocument;
  } catch (err: any) {
    const elapsedMs = Date.now() - startMs;
    console.error('[FROTA][UPLOAD] createTruckDocument:error', {
      elapsedMs,
      code: err?.code,
      status: err?.response?.status,
      message: err?.response?.data?.message || err?.message
    });
    throw new Error(toUploadMessage(err, 'criar'));
  }
}

export async function updateTruckDocument(id: string, payload: UpdateTruckDocumentPayload): Promise<TruckDocument> {
  const startMs = Date.now();
  console.info('[FROTA][UPLOAD] updateTruckDocument:start', {
    id,
    fileName: payload.file?.name,
    fileSizeBytes: payload.file?.size,
    fileSizeMb: toMb(payload.file?.size),
    fileType: payload.file?.type,
    timeoutMs: TRUCK_DOC_UPLOAD_TIMEOUT_MS
  });

  const hasBinary = Boolean(payload.file);
  const requestPayload = hasBinary
    ? (() => {
        const formData = new FormData();
        if (payload.truckId) formData.append('truckId', payload.truckId);
        if (payload.status) formData.append('status', payload.status);
        if (payload.documentNumber) formData.append('documentNumber', payload.documentNumber);
        if (payload.issueDate) formData.append('issueDate', payload.issueDate);
        if (payload.expirationDate) formData.append('expirationDate', payload.expirationDate);
        if (payload.statusReason) formData.append('statusReason', payload.statusReason);
        if (payload.description) formData.append('description', payload.description);
        if (payload.file) formData.append('file', payload.file);
        if (payload.fileUrl) formData.append('fileUrl', payload.fileUrl);
        return formData;
      })()
    : payload;
  try {
    const { data } = await axios.patch<any>(`/truck-documents/${id}`, requestPayload, {
      ...(hasBinary ? { timeout: TRUCK_DOC_UPLOAD_TIMEOUT_MS } : {})
    });
    const elapsedMs = Date.now() - startMs;
    if (elapsedMs >= SLOW_UPLOAD_WARN_MS) {
      console.warn('[FROTA][UPLOAD] updateTruckDocument:slow', {
        elapsedMs,
        fileName: payload.file?.name,
        fileSizeMb: toMb(payload.file?.size),
        hasBinary
      });
    } else {
      console.info('[FROTA][UPLOAD] updateTruckDocument:ok', { elapsedMs, hasBinary });
    }
    return (data?.data ?? data) as TruckDocument;
  } catch (err: any) {
    const elapsedMs = Date.now() - startMs;
    console.error('[FROTA][UPLOAD] updateTruckDocument:error', {
      elapsedMs,
      hasBinary,
      code: err?.code,
      status: err?.response?.status,
      message: err?.response?.data?.message || err?.message
    });
    throw new Error(toUploadMessage(err, 'atualizar'));
  }
}

export async function deleteTruckDocument(id: string): Promise<void> {
  await axios.delete(`/truck-documents/${id}`);
}

