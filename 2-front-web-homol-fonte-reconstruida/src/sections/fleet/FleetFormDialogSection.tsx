import { useState } from 'react';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';

import FleetFormSections from './FleetFormSections';
import FleetTankQuickCreateDialog from './FleetTankQuickCreateDialog';
import FleetTireQuickCreateDialog from './FleetTireQuickCreateDialog';
import FleetTruckQuickCreateDialog from './FleetTruckQuickCreateDialog';
import type { DriverOption, FleetFormState, FleetLinkedTank, FormSetter } from './types';

type FleetOption = {
  id: string;
  name: string;
  type: 'own' | 'third_party';
  status?: 'draft' | 'operational' | 'inactive' | 'blocked';
  description?: string | null;
};

type TruckOption = {
  id: string;
  label: string;
};

type TankPickOption = { id: string; label: string };
type TirePickOption = { id: string; label: string };

type Props = {
  open: boolean;
  saving: boolean;
  editingId: string | null;
  canSubmit: boolean;
  form: FleetFormState;
  setForm: FormSetter;
  drivers: DriverOption[];
  fleetOptions: FleetOption[];
  truckOptions: TruckOption[];
  tankPickOptions: TankPickOption[];
  tirePickOptions: TirePickOption[];
  driversLoading: boolean;
  getDocumentStatusLabel: (status: FleetFormState['documentStatus']) => string;
  getDriverDocumentTypeLabel: (type: FleetFormState['driverDocumentType']) => string;
  onClose: () => void;
  onSave: () => void;
  onOpenTruckDocumentModal: () => void;
  onDeleteTruckDocument: () => void;
  onOpenDriverDocumentModal: () => void;
  onDeleteDriverDocument: (index: number) => void | Promise<void>;
  onQuickTruckCreated: (truck: {
    id: string;
    plate?: string;
    model?: string;
    collaboratorId?: string;
    status?: FleetFormState['status'];
    unavailabilityNote?: string;
  }) => void;
  onQuickTankAppended: (tank: FleetLinkedTank) => void;
  onQuickTireAppended: (tire: FleetFormState['tires'][number]) => void;
  onAddExistingTank: (tankId: string) => void | Promise<void>;
  onAddExistingTire: (tireId: string, truckId: string) => void | Promise<void>;
};

export default function FleetFormDialogSection({
  open,
  saving,
  editingId,
  canSubmit,
  form,
  setForm,
  drivers,
  fleetOptions,
  truckOptions,
  tankPickOptions,
  tirePickOptions,
  driversLoading,
  getDocumentStatusLabel,
  getDriverDocumentTypeLabel,
  onClose,
  onSave,
  onOpenTruckDocumentModal,
  onDeleteTruckDocument,
  onOpenDriverDocumentModal,
  onDeleteDriverDocument,
  onQuickTruckCreated,
  onQuickTankAppended,
  onQuickTireAppended,
  onAddExistingTank,
  onAddExistingTire
}: Props) {
  const [truckDialogOpen, setTruckDialogOpen] = useState(false);
  const [tankDialogOpen, setTankDialogOpen] = useState(false);
  const [tireDialogOpen, setTireDialogOpen] = useState(false);

  const isCreateFlow = !editingId;
  const fleetIdForTruck = form.existingFleetId?.trim() || undefined;
  const truckId = form.existingTruckId?.trim() ?? '';

  return (
    <>
      <Dialog open={open} onClose={() => !saving && onClose()} fullWidth maxWidth="md">
        <DialogTitle>{editingId ? 'Editar caminhão' : 'Novo caminhão'}</DialogTitle>
        <DialogContent dividers>
          <FleetFormSections
            form={form}
            setForm={setForm}
            drivers={drivers}
            fleetOptions={fleetOptions}
            truckOptions={truckOptions}
            disableExistingTruckSelection={Boolean(editingId)}
            isEditing={Boolean(editingId)}
            driversLoading={driversLoading}
            getDocumentStatusLabel={getDocumentStatusLabel}
            getDriverDocumentTypeLabel={getDriverDocumentTypeLabel}
            onOpenTruckDocumentModal={onOpenTruckDocumentModal}
            onDeleteTruckDocument={onDeleteTruckDocument}
            onOpenDriverDocumentModal={onOpenDriverDocumentModal}
            onDeleteDriverDocument={onDeleteDriverDocument}
            registerFleetOnly={isCreateFlow}
            tankPickOptions={tankPickOptions}
            tirePickOptions={tirePickOptions}
            onOpenCreateTruckModal={isCreateFlow ? () => setTruckDialogOpen(true) : undefined}
            onOpenCreateTankModal={() => setTankDialogOpen(true)}
            onOpenCreateTireModal={() => setTireDialogOpen(true)}
            onAddExistingTank={onAddExistingTank}
            onAddExistingTire={(tireId) => onAddExistingTire(tireId, truckId)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={onSave} disabled={saving || !canSubmit}>
            {saving ? 'Salvando...' : 'Salvar'}
          </Button>
        </DialogActions>
      </Dialog>

      <FleetTruckQuickCreateDialog
        open={truckDialogOpen}
        onClose={() => setTruckDialogOpen(false)}
        fleetId={fleetIdForTruck}
        drivers={drivers}
        driversLoading={driversLoading}
        getDocumentStatusLabel={getDocumentStatusLabel}
        getDriverDocumentTypeLabel={getDriverDocumentTypeLabel}
        onCreated={(t) => {
          onQuickTruckCreated(t);
          setTruckDialogOpen(false);
        }}
      />

      <FleetTankQuickCreateDialog
        open={tankDialogOpen}
        onClose={() => setTankDialogOpen(false)}
        truckId={truckId || undefined}
        truckOptions={truckId ? undefined : truckOptions}
        onCreated={(tank) => {
          onQuickTankAppended(tank);
          setTankDialogOpen(false);
        }}
      />

      <FleetTireQuickCreateDialog
        open={tireDialogOpen}
        onClose={() => setTireDialogOpen(false)}
        truckId={truckId || undefined}
        truckOptions={truckId ? undefined : truckOptions}
        onCreated={(row) => {
          onQuickTireAppended(row);
          setTireDialogOpen(false);
        }}
      />
    </>
  );
}
