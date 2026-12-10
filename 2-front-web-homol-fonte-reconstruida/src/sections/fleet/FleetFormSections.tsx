import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';

import DriverSection from './DriverSection';
import FleetSection from './FleetSection';
import FleetTanksSection from './FleetTanksSection';
import TiresSection from './TiresSection';
import TruckSection from './TruckSection';
import { DriverOption, FleetFormState, FormSetter } from './types';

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
  form: FleetFormState;
  setForm: FormSetter;
  drivers: DriverOption[];
  fleetOptions: FleetOption[];
  truckOptions: TruckOption[];
  disableExistingTruckSelection?: boolean;
  /** Formulário de edição de caminhão já salvo (mantém blocos de dados visíveis com IDs existentes). */
  isEditing?: boolean;
  driversLoading: boolean;
  getDocumentStatusLabel: (status: FleetFormState['documentStatus']) => string;
  getDriverDocumentTypeLabel: (type: FleetFormState['driverDocumentType']) => string;
  onOpenTruckDocumentModal: () => void;
  onDeleteTruckDocument: () => void;
  onOpenDriverDocumentModal: () => void;
  onDeleteDriverDocument: (index: number) => void | Promise<void>;
  /** Novo cadastro: oculta motorista até haver caminhão; frota ainda permite vincular existente. */
  registerFleetOnly?: boolean;
  tankPickOptions: TankPickOption[];
  tirePickOptions: TirePickOption[];
  onOpenCreateTruckModal?: () => void;
  onOpenCreateDriverModal?: () => void;
  onOpenCreateTankModal?: () => void;
  onOpenCreateTireModal?: () => void;
  onAddExistingTank?: (tankId: string) => void | Promise<void>;
  onAddExistingTire?: (tireId: string) => void | Promise<void>;
};

export default function FleetFormSections({
  form,
  setForm,
  drivers,
  fleetOptions,
  truckOptions,
  disableExistingTruckSelection = false,
  isEditing = false,
  driversLoading,
  getDocumentStatusLabel,
  getDriverDocumentTypeLabel,
  onOpenTruckDocumentModal,
  onDeleteTruckDocument,
  onOpenDriverDocumentModal,
  onDeleteDriverDocument,
  registerFleetOnly = false,
  tankPickOptions,
  tirePickOptions,
  onOpenCreateTruckModal,
  onOpenCreateDriverModal,
  onOpenCreateTankModal,
  onOpenCreateTireModal,
  onAddExistingTank,
  onAddExistingTire
}: Props) {
  const truckId = form.existingTruckId?.trim() ?? '';
  const totalFromLinked =
    (form.linkedTanks ?? []).reduce(
      (acc, t) => acc + t.compartments.reduce((a, c) => a + Number(String(c.capacityLiters ?? '').replace(/\./g, '').replace(',', '.') || 0), 0),
      0
    ) || 0;
  const totalFromLegacy = form.compartments.reduce((acc, c) => acc + Number(String(c.capacityLiters ?? '').replace(/\./g, '').replace(',', '.') || 0), 0);
  const capacityTotalDisplay = (form.linkedTanks?.length ?? 0) > 0 ? totalFromLinked : totalFromLegacy;

  return (
    <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Typography variant="subtitle1" fontWeight={600}>
        Frota
      </Typography>
      <FleetSection form={form} setForm={setForm} fleetOptions={fleetOptions} isEditing={isEditing} />
      <Divider />
      <Typography variant="subtitle1" fontWeight={600}>
        Caminhão
      </Typography>
      <TruckSection
        form={form}
        setForm={setForm}
        truckOptions={truckOptions}
        disableExistingTruckSelection={disableExistingTruckSelection}
        isEditing={isEditing}
        getDocumentStatusLabel={getDocumentStatusLabel}
        onOpenTruckDocumentModal={onOpenTruckDocumentModal}
        onDeleteTruckDocument={onDeleteTruckDocument}
        onOpenCreateTruckModal={onOpenCreateTruckModal}
      />
      {!registerFleetOnly || Boolean(truckId) ? (
        <>
          <Divider />
          <Typography variant="subtitle1" fontWeight={600}>
            Motorista
          </Typography>
          <DriverSection
            form={form}
            setForm={setForm}
            drivers={drivers}
            driversLoading={driversLoading}
            onOpenDriverDocumentModal={onOpenDriverDocumentModal}
            onDeleteDriverDocument={onDeleteDriverDocument}
            getDriverDocumentTypeLabel={getDriverDocumentTypeLabel}
            onOpenCreateDriverModal={onOpenCreateDriverModal}
          />
        </>
      ) : null}

      <Divider />
      <FleetTanksSection
        form={form}
        setForm={setForm}
        truckId={truckId}
        tankPickOptions={tankPickOptions}
        onOpenCreateTankModal={onOpenCreateTankModal}
        onAddExistingTank={onAddExistingTank}
      />
      <Divider />
      <TiresSection
        form={form}
        setForm={setForm}
        truckId={truckId}
        tirePickOptions={tirePickOptions}
        onOpenCreateTireModal={onOpenCreateTireModal}
        onAddExistingTire={onAddExistingTire}
      />
    </Box>
  );
}
