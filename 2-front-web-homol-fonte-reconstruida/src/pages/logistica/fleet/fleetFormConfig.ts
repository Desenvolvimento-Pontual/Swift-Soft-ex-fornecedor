import type { FleetFormState, FleetLinkedTank } from '../../../sections/fleet/types';

const litersFromCell = (raw: string): number => {
  const n = Number(String(raw ?? '').replace(/\./g, '').replace(',', '.').trim());
  return Number.isFinite(n) ? n : 0;
};

/** Tanques a persistir: lista explícita ou um único tanque legado a partir dos campos antigos. */
export function normalizeLinkedTanksForSave(form: FleetFormState): FleetLinkedTank[] {
  if (form.linkedTanks && form.linkedTanks.length > 0) {
    return form.linkedTanks;
  }
  const hasLegacy =
    form.tankName.trim() ||
    form.tankIdentifier.trim() ||
    form.tankCapacityLiters.trim() ||
    form.tankDescription.trim() ||
    Boolean(form.tankStatus) ||
    form.compartments.some((c) => String(c.capacityLiters ?? '').trim() || String(c.fuelType ?? '').trim());
  if (!hasLegacy) return [];
  return [
    {
      name: form.tankName.trim() || 'Tanque',
      identifier: form.tankIdentifier.trim(),
      capacityLiters: form.tankCapacityLiters,
      description: form.tankDescription.trim(),
      status: form.tankStatus,
      statusReason: form.tankStatusReason.trim(),
      compartments: form.compartments.length ? form.compartments : [{ capacityLiters: '', fuelType: '' }]
    }
  ];
}

export function totalCompartmentLitersFromTanks(tanks: FleetLinkedTank[]): number {
  return tanks.reduce(
    (acc, t) => acc + t.compartments.reduce((a, c) => a + litersFromCell(String(c.capacityLiters ?? '')), 0),
    0
  );
}

export const fleetPermissionRules = [
  'fleet.logistics.read',
  'fleet.trucks.read',
  'fleet.tanks.read',
  'fleet.compartments.read',
  'fleet.tires.read',
  'fleet.truck_documents.read'
];

export const emptyForm: FleetFormState = {
  existingFleetId: '',
  existingTruckId: '',
  fleetName: '',
  fleetType: '',
  fleetStatus: '',
  fleetDescription: '',
  carrierRazaoSocial: '',
  carrierCnpj: '',
  carrierRntrc: '',
  carrierStatus: '',
  carrierContractStartDate: '',
  carrierContractEndDate: '',
  carrierContactInfo: '',
  carrierDescription: '',
  plate: '',
  model: '',
  status: '',
  available: '',
  collaboratorId: '',
  unavailabilityNote: '',
  documentFile: null,
  documentStatus: '',
  documentNumber: '',
  documentIssueDate: '',
  documentExpirationDate: '',
  documentStatusReason: '',
  documentDescription: '',
  existingDocumentName: '',
  existingDocumentId: '',
  existingDocumentUrl: '',
  existingDocumentMimeType: '',
  existingDocumentSize: null,
  existingDriverDocumentId: '',
  existingDriverDocumentPhotoUrl: '',
  existingDriverDocumentPhotoName: '',
  existingDriverDocumentPhotoMimeType: '',
  compartments: [],
  linkedTanks: [],
  tankName: '',
  tankIdentifier: '',
  tankCapacityLiters: '',
  tankDescription: '',
  tankStatus: '',
  tankStatusReason: '',
  tires: [],
  driverDocumentType: '',
  driverDocumentTitle: '',
  driverDocumentNumber: '',
  driverDocumentIssueDate: '',
  driverDocumentExpirationDate: '',
  driverDocumentDescription: '',
  driverDocumentPhoto: null,
  driverDocumentEditingIndex: null,
  driverDocuments: []
};

export function getDocumentStatusLabel(status: FleetFormState['documentStatus']) {
  switch (status) {
    case 'valid':
      return 'Valido';
    case 'expired':
      return 'Expirado';
    case 'pending_review':
      return 'Pendente de revisao';
    case 'invalid':
      return 'Invalido';
    default:
      return status;
  }
}

export function getDriverDocumentTypeLabel(type: FleetFormState['driverDocumentType']) {
  switch (type) {
    case 'cnh':
      return 'CNH';
    case 'course':
      return 'Curso';
    case 'other':
      return 'Outro';
    default:
      return type;
  }
}

