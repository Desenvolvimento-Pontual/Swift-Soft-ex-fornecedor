import axios from 'utils/axios';
import type { DriverDocument, DriverDocumentType, FleetPagination } from 'types/fleet';

/** Uploads grandes em homol podem demorar; evita pendurar sem limite (axios default timeout = 0). */
const DRIVER_DOC_UPLOAD_TIMEOUT_MS = 300_000;

export type DriverDocumentsListParams = {
  page?: number;
  limit?: number;
  driverUserId?: string;
  type?: DriverDocumentType;
};

export type DriverDocumentsListResult = {
  message: string;
  data: DriverDocument[];
  pagination: FleetPagination;
};

export type CreateDriverDocumentPayload = {
  driverUserId: string;
  type: DriverDocumentType;
  title: string;
  photo?: File;
  documentNumber?: string;
  issueDate?: string;
  expirationDate?: string;
  description?: string;
};

export type UpdateDriverDocumentPayload = {
  driverUserId?: string;
  type?: DriverDocumentType;
  title?: string;
  photo?: File;
  documentNumber?: string;
  issueDate?: string;
  expirationDate?: string;
  description?: string;
};

export async function listDriverDocuments(params?: DriverDocumentsListParams): Promise<DriverDocumentsListResult> {
  const query = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 10,
    driverUserId: params?.driverUserId || undefined,
    type: params?.type || undefined
  };
  const { data } = await axios.get<any>('/driver-documents', { params: query });
  const rows = Array.isArray(data?.data) ? data.data : [];
  return {
    message: data?.message ?? '',
    data: rows,
    pagination: {
      page: data?.pagination?.page ?? query.page,
      limit: data?.pagination?.limit ?? query.limit,
      total: data?.pagination?.total ?? rows.length
    }
  };
}

export async function createDriverDocument(payload: CreateDriverDocumentPayload): Promise<DriverDocument> {
  const formData = new FormData();
  formData.append('driverUserId', payload.driverUserId);
  formData.append('type', payload.type);
  formData.append('title', payload.title);
  if (payload.photo) formData.append('photo', payload.photo);
  if (payload.documentNumber) formData.append('documentNumber', payload.documentNumber);
  if (payload.issueDate) formData.append('issueDate', payload.issueDate);
  if (payload.expirationDate) formData.append('expirationDate', payload.expirationDate);
  if (payload.description) formData.append('description', payload.description);

  const { data } = await axios.post<any>('/driver-documents', formData, {
    timeout: DRIVER_DOC_UPLOAD_TIMEOUT_MS
  });
  return (data?.data ?? data) as DriverDocument;
}

export async function deleteDriverDocument(id: string): Promise<void> {
  await axios.delete(`/driver-documents/${id}`);
}

export async function updateDriverDocument(id: string, payload: UpdateDriverDocumentPayload): Promise<DriverDocument> {
  const formData = new FormData();
  if (payload.driverUserId) formData.append('driverUserId', payload.driverUserId);
  if (payload.type) formData.append('type', payload.type);
  if (payload.title) formData.append('title', payload.title);
  if (payload.photo) formData.append('photo', payload.photo);
  if (payload.documentNumber) formData.append('documentNumber', payload.documentNumber);
  if (payload.issueDate) formData.append('issueDate', payload.issueDate);
  if (payload.expirationDate) formData.append('expirationDate', payload.expirationDate);
  if (payload.description) formData.append('description', payload.description);

  const { data } = await axios.patch<any>(`/driver-documents/${id}`, formData, {
    timeout: DRIVER_DOC_UPLOAD_TIMEOUT_MS
  });
  return (data?.data ?? data) as DriverDocument;
}

