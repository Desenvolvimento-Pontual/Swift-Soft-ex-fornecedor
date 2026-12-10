import { useState } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { deleteFleetTire, getFleetTire } from 'api/fleetTires';
import { deleteFleet } from 'api/fleets';
import { openSnackbar } from 'api/snackbar';
import { deleteCompartment, listCompartments } from 'api/compartments';
import { deleteTank, getTank } from 'api/tanks';
import { updateTruck } from 'api/trucks';
import Permission from 'components/Permission';
import DeleteTruckDialogSection from '../../../sections/fleet/DeleteTruckDialogSection';
import ConfirmActionDialogSection from '../../../sections/fleet/ConfirmActionDialogSection';
import DriverDocumentModalSection from '../../../sections/fleet/DriverDocumentModalSection';
import FleetFormDialogSection from '../../../sections/fleet/FleetFormDialogSection';
import FleetListSection from '../../../sections/fleet/FleetListSection';
import FleetListTabs from '../../../sections/fleet/FleetListTabs';
import type { FleetListViewMode } from '../../../sections/fleet/fleetListTypes';
import FleetTankQuickCreateDialog from '../../../sections/fleet/FleetTankQuickCreateDialog';
import FleetTireQuickCreateDialog from '../../../sections/fleet/FleetTireQuickCreateDialog';
import FleetTruckQuickCreateDialog from '../../../sections/fleet/FleetTruckQuickCreateDialog';
import FleetViewDialogSection from '../../../sections/fleet/FleetViewDialogSection';
import TruckDocumentModalSection from '../../../sections/fleet/TruckDocumentModalSection';
import { fleetPermissionRules, getDocumentStatusLabel, getDriverDocumentTypeLabel } from './fleetFormConfig';
import { useFleetPageState } from './useFleetPageState';

const viewSubtitle: Record<FleetListViewMode, string> = {
  fleets: 'Visão completa: frota, caminhão, motorista, tanque, compartimentos e pneus.',
  trucks: 'Foco em caminhão e motorista.',
  tank: 'Foco em tanque e compartimentos.',
  tires: 'Foco em pneus por caminhão.'
};

export default function LogisticsFleetPage() {
  const [fleetView, setFleetView] = useState<FleetListViewMode>('fleets');
  const controller = useFleetPageState(fleetView);
  const [quickTruckOpen, setQuickTruckOpen] = useState(false);
  const [quickTankOpen, setQuickTankOpen] = useState(false);
  const [quickTireOpen, setQuickTireOpen] = useState(false);
  const [editingQuickTruckId, setEditingQuickTruckId] = useState<string | null>(null);
  const [editingQuickTankId, setEditingQuickTankId] = useState<string | null>(null);
  const [editingQuickTireId, setEditingQuickTireId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState('');
  const [confirmMessage, setConfirmMessage] = useState('');
  const [confirmAction, setConfirmAction] = useState<null | (() => Promise<void> | void)>(null);

  const openConfirmDialog = (title: string, message: string, action: () => Promise<void> | void) => {
    setConfirmTitle(title);
    setConfirmMessage(message);
    setConfirmAction(() => action);
    setConfirmOpen(true);
  };

  return (
    <Permission rule={fleetPermissionRules}>
      <Box>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" fontWeight={600} color="text.primary">
            Logística - Frota
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Cadastro e gestão de caminhões. {viewSubtitle[fleetView]}
          </Typography>
        </Box>

        <FleetListTabs value={fleetView} onChange={setFleetView} />

        <FleetListSection
          viewMode={fleetView}
          fleetNameById={controller.fleetNameById}
          search={controller.search}
          onSearchChange={controller.setSearch}
          canCreate={controller.canCreate}
          loading={controller.loading}
          items={controller.items}
          total={controller.total}
          page={controller.page}
          limit={controller.limit}
          onPageChange={controller.setPage}
          onRowsPerPageChange={(rows) => {
            controller.setLimit(rows);
            controller.setPage(0);
          }}
          driverNameById={controller.driverNameById}
          onCreate={controller.handleOpenCreate}
          onQuickCreateTruck={() => {
            setEditingQuickTruckId(null);
            void controller.loadDrivers();
            setQuickTruckOpen(true);
          }}
          onQuickCreateTank={() => {
            setEditingQuickTankId(null);
            setQuickTankOpen(true);
          }}
          onQuickCreateTire={() => {
            setEditingQuickTireId(null);
            void controller.loadTruckOptions();
            setQuickTireOpen(true);
          }}
          onView={(entityId) => {
            if (fleetView === 'tank') {
              void (async () => {
                try {
                  const tank = await getTank(entityId);
                  const compsRes = await listCompartments({ page: 1, limit: 200, tankId: entityId }).catch(() => null);
                  const compRows = (compsRes?.data ?? []).map((c: any) => ({
                    capacityLiters: String(c.capacityLiters ?? c.capacity ?? ''),
                    fuelType: String(c.fuelType ?? c.type ?? c.description ?? '')
                  }));
                  controller.setForm((prev) => ({
                    ...prev,
                    linkedTanks: [
                      {
                        serverId: String(tank.id ?? ''),
                        name: String(tank.name ?? ''),
                        identifier: String(tank.identifier ?? ''),
                        capacityLiters: String(tank.capacityLiters ?? ''),
                        description: String(tank.description ?? ''),
                        status: (String(tank.status ?? '') as any) || '',
                        statusReason: String(tank.statusReason ?? ''),
                        compartments: compRows.length ? compRows : [{ capacityLiters: '', fuelType: '' }]
                      }
                    ],
                    tires: []
                  }));
                  controller.setViewOpen(true);
                } catch {
                  openSnackbar({ open: true, message: 'Falha ao carregar tanque.', variant: 'alert', alert: { color: 'error' } } as any);
                }
              })();
              return;
            }
            if (fleetView === 'tires') {
              void (async () => {
                try {
                  const tire = await getFleetTire(entityId);
                  controller.setForm((prev) => ({
                    ...prev,
                    linkedTanks: [],
                    tires: [
                      {
                        serverId: String((tire as any)?.id ?? ''),
                        axleNumber: String(tire.axleNumber ?? ''),
                        side: (tire.side ?? '') as any,
                        assemblyType: (tire.assemblyType ?? '') as any,
                        dualPosition: (tire.dualPosition ?? '') as any,
                        status: (tire.status ?? '') as any,
                        statusReason: String(tire.statusReason ?? ''),
                        brand: String(tire.brand ?? ''),
                        model: String(tire.model ?? ''),
                        size: String(tire.size ?? ''),
                        serialNumber: String(tire.serialNumber ?? ''),
                        code: String(tire.code ?? ''),
                        description: String(tire.description ?? '')
                      }
                    ]
                  }));
                  controller.setViewOpen(true);
                } catch {
                  openSnackbar({ open: true, message: 'Falha ao carregar pneu.', variant: 'alert', alert: { color: 'error' } } as any);
                }
              })();
              return;
            }
            void controller.handleOpenView(entityId);
          }}
          onEdit={(truckId) => {
            if (fleetView === 'trucks') {
              setEditingQuickTruckId(truckId);
              void controller.loadDrivers();
              setQuickTruckOpen(true);
              return;
            }
            if (fleetView === 'tank') {
              setEditingQuickTankId(truckId);
              setQuickTankOpen(true);
              return;
            }
            if (fleetView === 'tires') {
              setEditingQuickTireId(truckId);
              setQuickTireOpen(true);
              return;
            }
            void controller.handleOpenEdit(truckId);
          }}
          onDelete={(truck) => {
            if (fleetView === 'fleets') {
              const truckId = String((truck as any)?.id ?? '').trim();
              const fleetId = String((truck as any)?.fleetId ?? (truck as any)?.fleet_id ?? (truck as any)?.frotaId ?? '').trim();
              if (!truckId) return;
              if (!fleetId) {
                openSnackbar({
                  open: true,
                  message: 'Este caminhão não possui frota vinculada para exclusão.',
                  variant: 'alert',
                  alert: { color: 'warning' }
                } as any);
                return;
              }
              openConfirmDialog('Excluir frota', 'Tem certeza que deseja excluir esta frota? O caminhão será mantido e desvinculado da frota.', async () => {
                try {
                  await updateTruck(truckId, {
                    fleetId: null,
                    fleet_id: null,
                    frotaId: null,
                    frota_id: null
                  } as any);
                  await deleteFleet(fleetId);
                  openSnackbar({ open: true, message: 'Frota removida e caminhão desvinculado com sucesso.', variant: 'alert', alert: { color: 'success' } } as any);
                  controller.refreshFleetLists();
                } catch (err: any) {
                  openSnackbar({
                    open: true,
                    message: err?.response?.data?.message || err?.message || 'Falha ao remover frota e desvincular caminhão.',
                    variant: 'alert',
                    alert: { color: 'error' }
                  } as any);
                }
              });
              return;
            }
            if (fleetView === 'tank') {
              const id = String((truck as any)?.id ?? '').trim();
              if (!id) return;
              openConfirmDialog('Excluir tanque', 'Tem certeza que deseja excluir este tanque?', async () => {
                try {
                  const compsRes = await listCompartments({ page: 1, limit: 200, tankId: id }).catch(() => null);
                  const compartments = (compsRes?.data ?? []).filter((c: any) => c?.id);
                  await Promise.all(compartments.map((c: any) => deleteCompartment(String(c.id))));
                  await deleteTank(id);
                  openSnackbar({ open: true, message: 'Tanque removido com sucesso.', variant: 'alert', alert: { color: 'success' } } as any);
                  controller.refreshFleetLists();
                } catch {
                  openSnackbar({ open: true, message: 'Falha ao excluir tanque.', variant: 'alert', alert: { color: 'error' } } as any);
                }
              });
              return;
            }
            if (fleetView === 'tires') {
              const id = String((truck as any)?.id ?? '').trim();
              if (!id) return;
              openConfirmDialog('Excluir pneu', 'Tem certeza que deseja excluir este pneu?', async () => {
                try {
                  await deleteFleetTire(id);
                  openSnackbar({ open: true, message: 'Pneu removido com sucesso.', variant: 'alert', alert: { color: 'success' } } as any);
                  controller.refreshFleetLists();
                } catch {
                  openSnackbar({ open: true, message: 'Falha ao excluir pneu.', variant: 'alert', alert: { color: 'error' } } as any);
                }
              });
              return;
            }
            controller.setDeleteTarget(truck);
            controller.setDeleteOpen(true);
          }}
        />

        <FleetFormDialogSection
          open={controller.formOpen}
          saving={controller.saving || controller.creatingTruck}
          editingId={controller.editingId}
          canSubmit={controller.editingId ? controller.canUpdate : controller.canCreate}
          form={controller.form}
          setForm={controller.setForm}
          drivers={controller.drivers}
          fleetOptions={controller.fleetOptions}
          truckOptions={controller.truckOptions}
          tankPickOptions={controller.tankPickOptions}
          tirePickOptions={controller.tirePickOptions}
          driversLoading={controller.driversLoading}
          getDocumentStatusLabel={getDocumentStatusLabel}
          getDriverDocumentTypeLabel={getDriverDocumentTypeLabel}
          onClose={() => controller.setFormOpen(false)}
          onSave={controller.handleSave}
          onOpenTruckDocumentModal={() => controller.setTruckDocumentModalOpen(true)}
          onDeleteTruckDocument={controller.handleDeleteTruckDocument}
          onOpenDriverDocumentModal={() => controller.setDriverDocumentModalOpen(true)}
          onDeleteDriverDocument={controller.handleDeleteDriverDocument}
          onQuickTruckCreated={controller.handleQuickTruckCreated}
          onQuickTankAppended={controller.handleQuickTankAppended}
          onQuickTireAppended={controller.handleQuickTireAppended}
          onAddExistingTank={controller.handleAddExistingTank}
          onAddExistingTire={controller.handleAddExistingTire}
        />

        <FleetViewDialogSection
          open={controller.viewOpen}
          loading={controller.saving}
          viewMode={fleetView}
          form={controller.form}
          driverName={
            controller.drivers.find((driver) => driver.id === controller.form.collaboratorId)?.name ??
            controller.driverNameById[controller.form.collaboratorId] ??
            '—'
          }
          getDocumentStatusLabel={getDocumentStatusLabel}
          getDriverDocumentTypeLabel={getDriverDocumentTypeLabel}
          onClose={() => controller.setViewOpen(false)}
        />

        <TruckDocumentModalSection
          open={controller.truckDocumentModalOpen}
          form={controller.form}
          setForm={controller.setForm}
          onClose={() => controller.setTruckDocumentModalOpen(false)}
          onSave={() => controller.setTruckDocumentModalOpen(false)}
        />

        <DriverDocumentModalSection
          open={controller.driverDocumentModalOpen}
          form={controller.form}
          setForm={controller.setForm}
          onClose={() => controller.setDriverDocumentModalOpen(false)}
          onSave={() => controller.setDriverDocumentModalOpen(false)}
        />

        <DeleteTruckDialogSection
          open={controller.deleteOpen}
          deleting={controller.deleting}
          target={controller.deleteTarget}
          onClose={() => controller.setDeleteOpen(false)}
          onConfirm={controller.handleDelete}
        />

        <ConfirmActionDialogSection
          open={confirmOpen}
          loading={confirmLoading}
          title={confirmTitle}
          message={confirmMessage}
          confirmLabel="Excluir"
          onClose={() => {
            if (confirmLoading) return;
            setConfirmOpen(false);
            setConfirmAction(null);
          }}
          onConfirm={() => {
            if (!confirmAction) return;
            void (async () => {
              try {
                setConfirmLoading(true);
                await confirmAction();
                setConfirmOpen(false);
                setConfirmAction(null);
              } finally {
                setConfirmLoading(false);
              }
            })();
          }}
        />

        <FleetTruckQuickCreateDialog
          open={quickTruckOpen}
          onClose={() => {
            setQuickTruckOpen(false);
            setEditingQuickTruckId(null);
          }}
          fleetId={undefined}
          editingTruckId={editingQuickTruckId}
          drivers={controller.drivers}
          driversLoading={controller.driversLoading}
          getDocumentStatusLabel={getDocumentStatusLabel}
          getDriverDocumentTypeLabel={getDriverDocumentTypeLabel}
          onCreated={() => controller.refreshFleetLists()}
        />

        <FleetTankQuickCreateDialog
          open={quickTankOpen}
          onClose={() => {
            setQuickTankOpen(false);
            setEditingQuickTankId(null);
          }}
          editingTankId={editingQuickTankId}
          requireTruckLink={false}
          onCreated={() => controller.refreshFleetLists()}
        />

        <FleetTireQuickCreateDialog
          open={quickTireOpen}
          onClose={() => {
            setQuickTireOpen(false);
            setEditingQuickTireId(null);
          }}
          editingTireId={editingQuickTireId}
          requireTruckLink={false}
          onCreated={() => controller.refreshFleetLists()}
        />
      </Box>
    </Permission>
  );
}
