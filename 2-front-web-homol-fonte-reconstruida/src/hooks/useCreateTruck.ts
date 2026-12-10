import { useCallback, useState } from 'react';
import { createTruck } from 'api/trucks';
import { createTruckDocument } from 'api/truckDocuments';
import type { Truck } from 'types/fleet';

type CreateTruckWithDocumentInput = {
  fleetId?: string;
  placa: string;
  modelo: string;
  status: 'active' | 'inactive' | 'maintenance' | 'blocked';
  statusReason?: string;
  driverUserId?: string;
  truckDescription?: string;
  documentFile?: File;
  documentFileUrl?: string;
  documentStatus?: 'valid' | 'expired' | 'pending_review' | 'invalid' | '';
  documentNumber?: string;
  documentIssueDate?: string;
  documentExpirationDate?: string;
  documentStatusReason?: string;
  description?: string;
};

type CreateTruckWithDocumentResult = {
  truck: Truck;
  truckDocumentId?: string;
};

export function useCreateTruck() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutateAsync = useCallback(async (input: CreateTruckWithDocumentInput): Promise<CreateTruckWithDocumentResult> => {
    try {
      setLoading(true);
      setError(null);

      const truckPayload = {
        fleetId: input.fleetId,
        fleet_id: input.fleetId,
        frotaId: input.fleetId,
        frota_id: input.fleetId,
        name: input.modelo,
        placa: input.placa,
        plate: input.placa,
        modelo: input.modelo,
        model: input.modelo,
        status: input.status,
        statusReason: input.status === 'active' ? undefined : input.statusReason,
        disponivel: input.status === 'active',
        available: input.status === 'active',
        driverUserId: input.driverUserId,
        description: input.truckDescription
      };

      const truck = await createTruck(truckPayload);
      let truckDocumentId: string | undefined;
      const hasTruckDocumentData = Boolean(
        input.documentFile ||
          input.documentFileUrl ||
          input.documentStatus ||
          input.documentNumber?.trim() ||
          input.documentIssueDate ||
          input.documentExpirationDate ||
          input.documentStatusReason?.trim() ||
          input.description?.trim()
      );

      if (hasTruckDocumentData) {
        const truckDocument = await createTruckDocument({
          truckId: truck.id,
          file: input.documentFile,
          fileUrl: input.documentFileUrl,
          status: input.documentStatus || 'valid',
          documentNumber: input.documentNumber,
          issueDate: input.documentIssueDate,
          expirationDate: input.documentExpirationDate,
          statusReason: input.documentStatusReason,
          description: input.description
        });
        truckDocumentId = truckDocument.id;
      }

      return { truck, truckDocumentId };
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Falha ao cadastrar caminhão';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    createTruck: mutateAsync,
    loading,
    error
  };
}

