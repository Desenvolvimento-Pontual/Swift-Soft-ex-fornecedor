import { useCallback, useEffect, useMemo, useState } from 'react';

import { deleteTruck, getTruck, listTrucks, updateTruck, type Truck } from 'api/trucks';
import { createCompartment, deleteCompartment, listCompartments } from 'api/compartments';
import { createDriverDocument, deleteDriverDocument, listDriverDocuments, updateDriverDocument } from 'api/driverDocuments';
import { createFleetCarrier, deleteFleetCarrier, getFleetCarrier, listFleetCarriers, updateFleetCarrier } from 'api/fleetCarriers';
import { createFleetTire, deleteFleetTire, getFleetTire, listFleetTires } from 'api/fleetTires';
import { createFleet, deleteFleet, getFleet, listFleets } from 'api/fleets';
import { openSnackbar } from 'api/snackbar';
import { createTank, deleteTank, getTank, listTanks, updateTank } from 'api/tanks';
import { createTruckDocument, deleteTruckDocument, listTruckDocuments, updateTruckDocument } from 'api/truckDocuments';
import { useAvailableDrivers } from 'hooks/useAvailableDrivers';
import { useCreateTruck } from 'hooks/useCreateTruck';
import { usePermission } from 'hooks/usePermission';
import useDebounced from 'utils/useDebounced';

import { emptyForm, normalizeLinkedTanksForSave, totalCompartmentLitersFromTanks } from './fleetFormConfig';
import { isTankPickEligible, isTirePickEligible, rowStockStatus, rowUnlinkedTruck } from './fleetPickEligibility';
import type { FleetListViewMode } from '../../../sections/fleet/fleetListTypes';
import type { FleetFormState, FleetLinkedTank } from '../../../sections/fleet/types';

export function useFleetPageState(viewMode: FleetListViewMode = 'fleets') {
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
  const stringifyCarrierContactInfo = (value: unknown): string => {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      const obj = value as Record<string, unknown>;
      if (typeof obj.info === 'string') return obj.info;
      try {
        const primitiveValues = Object.values(obj).filter((v) => ['string', 'number', 'boolean'].includes(typeof v));
        if (primitiveValues.length === 1) return String(primitiveValues[0]);
        return JSON.stringify(value);
      } catch {
        return '';
      }
    }
    return String(value);
  };
  const parseLitersValue = (value: string): number | undefined => {
    const raw = String(value ?? '').trim();
    if (!raw) return undefined;
    const numeric = Number(raw.replace(/\./g, '').replace(',', '.'));
    return Number.isFinite(numeric) ? numeric : undefined;
  };
  const normalizeDriverDocuments = (rows: any[] = []): FleetFormState['driverDocuments'] =>
    rows.map((doc: any) => ({
      type: (doc?.type ?? 'other') as 'cnh' | 'course' | 'other' | '',
      title: String(doc?.title ?? ''),
      documentNumber: String(doc?.documentNumber ?? ''),
      issueDate: String(doc?.issueDate ?? ''),
      expirationDate: String(doc?.expirationDate ?? ''),
      description: String(doc?.description ?? ''),
      photo: null,
      existingId: String(doc?.id ?? ''),
      existingUrl: doc?.id ? `/driver-documents/${doc.id}/preview` : String(doc?.photoUrl ?? doc?.fileUrl ?? doc?.url ?? ''),
      existingName: String(doc?.title ?? ''),
      existingMimeType: String(doc?.photoMimeType ?? doc?.mimeType ?? doc?.contentType ?? '')
    }));
  const resolveTruckDocumentPreviewUrl = (documentPayload: any): string => {
    if (!documentPayload) return '';
    if (documentPayload?.id) return `/truck-documents/${documentPayload.id}/preview`;
    return String(documentPayload?.url ?? documentPayload?.fileUrl ?? documentPayload?.path ?? documentPayload?.filePath ?? '');
  };
  const toDebugSnapshot = (obj: Record<string, any>) =>
    Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [
        key,
        {
          value,
          isNull: value === null,
          isUndefined: value === undefined,
          isEmptyString: typeof value === 'string' && value.trim() === ''
        }
      ])
    );

  const canCreate = usePermission(['fleet.logistics.read', 'fleet.trucks.create']);
  const canUpdate = usePermission(['fleet.logistics.read', 'fleet.trucks.update']);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounced(search, 400);
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);
  const [items, setItems] = useState<Truck[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const { createTruck, loading: creatingTruck, error: createTruckError } = useCreateTruck();
  const { drivers, loading: driversLoading, error: driversError, loadDrivers } = useAvailableDrivers();

  const [formOpen, setFormOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [truckDocumentModalOpen, setTruckDocumentModalOpen] = useState(false);
  const [driverDocumentModalOpen, setDriverDocumentModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FleetFormState>(emptyForm);
  const [fleetOptions, setFleetOptions] = useState<FleetOption[]>([]);
  const [truckOptions, setTruckOptions] = useState<TruckOption[]>([]);
  const [tankPickOptions, setTankPickOptions] = useState<TankPickOption[]>([]);
  const [tirePickOptions, setTirePickOptions] = useState<TirePickOption[]>([]);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Truck | null>(null);
  const [deleting, setDeleting] = useState(false);

  const driverNameById = useMemo(() => {
    const map: Record<string, string> = {};
    drivers.forEach((d) => {
      map[d.id] = d.name;
    });
    return map;
  }, [drivers]);

  const fleetNameById = useMemo(() => {
    const map: Record<string, string> = {};
    fleetOptions.forEach((f) => {
      map[f.id] = f.name;
    });
    return map;
  }, [fleetOptions]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const fleetsRes = await listFleets({ page: 1, limit: 200 });
        if (cancelled) return;
        setFleetOptions(
          (fleetsRes?.data ?? []).map((fleet) => ({
            id: String(fleet.id),
            name: String(fleet.name ?? ''),
            type: (fleet.type ?? 'own') as 'own' | 'third_party',
            status: fleet.status as FleetOption['status'],
            description: fleet.description ?? ''
          }))
        );
      } catch {
        if (!cancelled) setFleetOptions([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setListError(null);

      if (viewMode === 'tank') {
        const tanksRes = await listTanks({ page: page + 1, limit, sortBy: 'createdAt', sortOrder: 'desc' });
        const q = debouncedSearch.trim().toLowerCase();
        const rows = (tanksRes?.data ?? []) as any[];
        const mappedRows = await Promise.all(
          rows.map(async (tank) => {
            const tankId = String(tank?.id ?? '').trim();
            const tankTruckId = String(tank?.truckId ?? tank?.truck_id ?? '').trim();
            const compartmentsRes = tankId ? await listCompartments({ page: 1, limit: 100, tankId }).catch(() => null) : null;
            const compartments = (compartmentsRes?.data ?? []).map((c: any) => ({
              capacityLiters: c.capacityLiters ?? c.capacity ?? c.capacidadeLitros ?? c.capacidade ?? '',
              fuelType: c.fuelType ?? c.type ?? c.description ?? ''
            }));
            const truckRow: Truck = {
              id: tankId,
              truckId: tankTruckId || undefined,
              tankName: String(tank?.name ?? ''),
              tankIdentifier: String(tank?.identifier ?? ''),
              capacityTotal: Number(tank?.capacityLiters ?? 0),
              compartments,
              payload: {
                tankId
              }
            } as any;
            return truckRow;
          })
        );
        const filtered = q
          ? mappedRows.filter((r) =>
              [r.tankName, r.tankIdentifier, r.plate, r.model].some((v) => String(v ?? '').toLowerCase().includes(q))
            )
          : mappedRows;
        setItems(filtered);
        setTotal(filtered.length);
        return;
      }

      if (viewMode === 'tires') {
        const tiresRes = await listFleetTires({ page: page + 1, limit, sortBy: 'createdAt', sortOrder: 'desc' });
        const q = debouncedSearch.trim().toLowerCase();
        const rows = (tiresRes?.data ?? []) as any[];
        const mappedRows: Truck[] = rows.map((tire) => {
          const tireId = String(tire?.id ?? tire?._id ?? '').trim();
          const tireTruckId = String(tire?.truckId ?? tire?.truck_id ?? '').trim();
          return {
            id: tireId,
            truckId: tireTruckId || undefined,
            tires: [tire],
            payload: {
              tireId
            }
          } as any;
        });
        const filtered = q
          ? mappedRows.filter((r) =>
              [
                r.plate,
                r.model,
                (r as any)?.tires?.[0]?.code,
                (r as any)?.tires?.[0]?.serialNumber,
                (r as any)?.tires?.[0]?.brand,
                (r as any)?.tires?.[0]?.status
              ].some((v) => String(v ?? '').toLowerCase().includes(q))
            )
          : mappedRows;
        setItems(filtered);
        setTotal(filtered.length);
        return;
      }

      const res = await listTrucks({
        page: page + 1,
        limit,
        name: debouncedSearch.trim(),
        sortBy: 'createdAt',
        sortOrder: 'desc'
      });
      setItems(res.data ?? []);
      setTotal(res.pagination?.total ?? 0);
    } catch (err: any) {
      setItems([]);
      setTotal(0);
      setListError(err?.response?.data?.message || 'Falha ao carregar listagem de frota.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, limit, page, viewMode]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!listError) return;
    openSnackbar({ open: true, message: listError, variant: 'alert', alert: { color: 'error' } } as any);
  }, [listError]);

  useEffect(() => {
    if (!driversError) return;
    openSnackbar({ open: true, message: driversError, variant: 'alert', alert: { color: 'error' } } as any);
  }, [driversError]);

  useEffect(() => {
    if (!createTruckError) return;
    openSnackbar({ open: true, message: createTruckError, variant: 'alert', alert: { color: 'error' } } as any);
  }, [createTruckError]);

  useEffect(() => {
    const selectedTruckId = form.existingTruckId?.trim();
    if (!selectedTruckId) return;

    let cancelled = false;
    const loadSelectedTruckDocument = async () => {
      try {
        const [truckRow, truckDocumentsRes] = await Promise.all([
          getTruck(selectedTruckId).catch(() => null),
          listTruckDocuments({ page: 1, limit: 1, truckId: selectedTruckId }).catch(() => null)
        ]);
        if (cancelled) return;
        const payload =
          typeof (truckRow as any)?.payload === 'string'
            ? (() => {
                try {
                  return JSON.parse((truckRow as any).payload);
                } catch {
                  return {};
                }
              })()
            : ((truckRow as any)?.payload ?? {});
        const truckDocument = truckDocumentsRes?.data?.[0];
        const documentPayload = truckDocument ?? (truckRow as any)?.documento ?? payload?.documento ?? {};
        const persistedDriverId =
          (truckRow as any)?.collaboratorId ??
          (truckRow as any)?.driverId ??
          (truckRow as any)?.driverUserId ??
          (truckRow as any)?.motoristaId ??
          payload?.collaboratorId ??
          payload?.driverId ??
          payload?.driverUserId ??
          payload?.motoristaId ??
          '';
        const documentHasStoredFile = Boolean(
          documentPayload?.url ||
            documentPayload?.fileUrl ||
            documentPayload?.fileName ||
            documentPayload?.filename ||
            documentPayload?.originalName ||
            documentPayload?.nomeArquivo ||
            documentPayload?.mimeType ||
            documentPayload?.mimetype ||
            documentPayload?.fileType ||
            documentPayload?.contentType ||
            documentPayload?.fileMimeType ||
            documentPayload?.path ||
            documentPayload?.filePath ||
            documentPayload?.storageKey ||
            documentPayload?.key ||
            documentPayload?.bucketKey ||
            documentPayload?.arquivo ||
            documentPayload?.file ||
            typeof documentPayload?.size === 'number'
        );

        setForm((prev) => {
          if (prev.existingTruckId !== selectedTruckId) return prev;
          return {
            ...prev,
            documentFile: null,
            documentStatus: (documentPayload?.status as FleetFormState['documentStatus']) ?? '',
            documentNumber: String(documentPayload?.documentNumber ?? ''),
            documentIssueDate: String(documentPayload?.issueDate ?? ''),
            documentExpirationDate: String(documentPayload?.expirationDate ?? ''),
            documentStatusReason: String(documentPayload?.statusReason ?? ''),
            documentDescription: String(documentPayload?.description ?? ''),
            existingDocumentName:
              documentPayload?.nomeArquivo ??
              documentPayload?.fileName ??
              documentPayload?.filename ??
              documentPayload?.originalName ??
              (truckRow as any)?.documentName ??
              (truckRow as any)?.documentoNome ??
              payload?.documentName ??
              payload?.documentoNome ??
              '',
            existingDocumentId: String(documentPayload?.id ?? ''),
            existingDocumentUrl: documentHasStoredFile ? resolveTruckDocumentPreviewUrl(documentPayload) : '',
            existingDocumentMimeType:
              documentPayload?.mimeType ??
              documentPayload?.mimetype ??
              documentPayload?.fileType ??
              documentPayload?.contentType ??
              documentPayload?.fileMimeType ??
              (truckRow as any)?.documentMimeType ??
              payload?.documentMimeType ??
              '',
            existingDocumentSize:
              typeof documentPayload?.size === 'number'
                ? documentPayload.size
                : typeof documentPayload?.fileSize === 'number'
                  ? documentPayload.fileSize
                  : typeof (truckRow as any)?.documentSize === 'number'
                    ? (truckRow as any).documentSize
                    : typeof payload?.documentSize === 'number'
                      ? payload.documentSize
                      : null,
            collaboratorId: String(persistedDriverId ?? '')
          };
        });
      } catch {
        // mantém o formulário utilizável mesmo se a leitura do documento falhar
      }
    };

    void loadSelectedTruckDocument();
    return () => {
      cancelled = true;
    };
  }, [form.existingTruckId]);

  useEffect(() => {
    const selectedDriverId = form.collaboratorId?.trim();
    let cancelled = false;

    if (!selectedDriverId) {
      setForm((prev) => {
        if (!prev.driverDocuments?.length) return prev;
        return {
          ...prev,
          driverDocuments: []
        };
      });
      return;
    }

    const loadSelectedDriverDocuments = async () => {
      try {
        const driverDocumentsRes = await listDriverDocuments({ page: 1, limit: 50, driverUserId: selectedDriverId });
        if (cancelled) return;
        const rows = Array.isArray(driverDocumentsRes?.data) ? driverDocumentsRes.data : [];
        setForm((prev) => {
          if (prev.collaboratorId !== selectedDriverId) return prev;
          return {
            ...prev,
            driverDocuments: normalizeDriverDocuments(rows)
          };
        });
      } catch {
        // mantem o formulario utilizavel mesmo se a leitura dos documentos falhar
      }
    };

    void loadSelectedDriverDocuments();
    return () => {
      cancelled = true;
    };
  }, [form.collaboratorId]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setViewOpen(false);
    setFormOpen(true);
    void loadDrivers();
    void loadFleetOptions();
    void loadTruckOptions();
  };

  const loadFleetOptions = async () => {
    try {
      const fleetsRes = await listFleets({ page: 1, limit: 200 });
      setFleetOptions(
        (fleetsRes?.data ?? []).map((fleet) => ({
          id: String(fleet.id),
          name: String(fleet.name ?? ''),
          type: (fleet.type ?? 'own') as 'own' | 'third_party',
          status: fleet.status as FleetOption['status'],
          description: fleet.description ?? ''
        }))
      );
    } catch {
      setFleetOptions([]);
    }
  };
  const loadTruckOptions = async () => {
    try {
      const trucksRes = await listTrucks({ page: 1, limit: 200, sortBy: 'createdAt', sortOrder: 'desc' });
      setTruckOptions(
        (trucksRes?.data ?? []).map((truck) => {
          const plate = String(truck.plate ?? truck.placa ?? '').trim();
          const model = String(truck.model ?? truck.modelo ?? '').trim();
          const label = [plate, model].filter(Boolean).join(' - ') || String(truck.name ?? truck.nome ?? 'Caminhão sem identificação');
          return {
            id: String(truck.id),
            label
          };
        })
      );
    } catch {
      setTruckOptions([]);
    }
  };

  const refreshFleetLists = () => {
    void loadTruckOptions();
    void reload();
  };

  useEffect(() => {
    if (!formOpen) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await listTanks({ page: 1, limit: 500, sortBy: 'createdAt', sortOrder: 'desc' });
        if (cancelled) return;
        const used = new Set((form.linkedTanks ?? []).map((t) => t.serverId).filter(Boolean) as string[]);
        setTankPickOptions(
          (res?.data ?? [])
            .filter((t) => t?.id && !used.has(String(t.id)) && isTankPickEligible(t as Record<string, unknown>))
            .map((t) => {
              const labelParts = [t.name, t.identifier].filter((x) => String(x ?? '').trim());
              const base = labelParts.length ? labelParts.join(' · ') : String(t.id);
              let hint = '';
              if (rowStockStatus(t as Record<string, unknown>)) hint = ' · Estoque';
              else if (rowUnlinkedTruck(t as Record<string, unknown>)) hint = ' · Sem caminhão';
              return {
                id: String(t.id),
                label: base + hint
              };
            })
        );
      } catch {
        if (!cancelled) setTankPickOptions([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [formOpen, form.linkedTanks]);

  useEffect(() => {
    if (!formOpen) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await listFleetTires({ page: 1, limit: 500 });
        if (cancelled) return;
        const rows = (res?.data ?? []).filter((t) => isTirePickEligible(t as Record<string, unknown>));
        const used = new Set(
          (form.tires ?? [])
            .map((t) => String(t.serverId ?? '').trim().toLowerCase())
            .filter(Boolean)
        );
        const options = rows
          .map((t: any) => {
            const id = String(t?.id ?? t?._id ?? t?.tireId ?? '').trim();
            if (!id || used.has(id.toLowerCase())) return null;
            const sideLabel = t.side === 'left' ? 'Esquerdo' : t.side === 'right' ? 'Direito' : String(t.side ?? '');
            const tail = [t.code, t.serialNumber].map((x) => String(x ?? '').trim()).filter(Boolean).join(' · ');
            const baseLabel = [`Eixo ${t.axleNumber}`, sideLabel, tail].filter(Boolean).join(' · ') || id;
            let hint = '';
            if (rowStockStatus(t as Record<string, unknown>)) hint = ' · Estoque';
            else if (rowUnlinkedTruck(t as Record<string, unknown>)) hint = ' · Sem caminhão';
            return {
              id,
              label: baseLabel + hint
            };
          })
          .filter((o): o is { id: string; label: string } => o != null);

        setTirePickOptions(options);
      } catch (err: any) {
        // eslint-disable-next-line no-console
        console.error('[FROTA][tirePickOptions] erro ao listar pneus', {
          message: err?.response?.data?.message ?? err?.message,
          status: err?.response?.status,
          data: err?.response?.data
        });
        if (!cancelled) setTirePickOptions([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [formOpen, form.tires]);

  const handleQuickTruckCreated = (truck: {
    id: string;
    plate?: string;
    model?: string;
    collaboratorId?: string;
    status?: FleetFormState['status'];
    unavailabilityNote?: string;
  }) => {
    const nextStatus = truck.status ?? 'active';
    setForm((prev) => ({
      ...prev,
      existingTruckId: truck.id,
      plate: truck.plate ?? prev.plate,
      model: truck.model ?? prev.model,
      status: nextStatus,
      available: nextStatus === 'active' ? 'true' : 'false',
      unavailabilityNote: nextStatus === 'active' ? '' : (truck.unavailabilityNote ?? ''),
      ...(truck.collaboratorId ? { collaboratorId: truck.collaboratorId } : {})
    }));
    void loadTruckOptions();
  };

  const handleQuickTankAppended = (tank: FleetLinkedTank) => {
    setForm((prev) => {
      if (tank.serverId && prev.linkedTanks.some((t) => t.serverId === tank.serverId)) return prev;
      return { ...prev, linkedTanks: [...prev.linkedTanks, tank] };
    });
  };

  const handleQuickTireAppended = (tire: FleetFormState['tires'][number]) => {
    setForm((prev) => ({ ...prev, tires: [...prev.tires, tire] }));
  };

  const handleAddExistingTire = async (tireId: string, expectedTruckId: string) => {
    const truckId = expectedTruckId?.trim() ?? '';
    if (!truckId) return;
    const norm = (v: unknown) => String(v ?? '').trim().toLowerCase();
    try {
      const tire = await getFleetTire(tireId);
      const tireTruckId = (tire as any)?.truckId ?? (tire as any)?.truck_id;
      const tireTruckStr = tireTruckId != null ? String(tireTruckId).trim() : '';
      const allowOtherTruck = rowStockStatus(tire as Record<string, unknown>);
      if (tireTruckStr && norm(tireTruckStr) !== norm(truckId) && !allowOtherTruck) {
        openSnackbar({
          open: true,
          message: 'Este pneu está vinculado a outro caminhão. Só é possível adicionar pneus sem caminhão ou em estoque.',
          variant: 'alert',
          alert: { color: 'warning' }
        } as any);
        return;
      }
      const resolvedId = String((tire as any)?.id ?? (tire as any)?._id ?? tireId).trim();
      setForm((prev) => {
        if (prev.tires.some((t) => norm(t.serverId) === norm(resolvedId))) return prev;
        const row: FleetFormState['tires'][number] = {
          serverId: resolvedId,
          axleNumber: String(tire.axleNumber ?? ''),
          side: (tire.side ?? '') as FleetFormState['tires'][number]['side'],
          assemblyType: (tire.assemblyType ?? '') as FleetFormState['tires'][number]['assemblyType'],
          dualPosition: (tire.dualPosition ?? '') as FleetFormState['tires'][number]['dualPosition'],
          status: (tire.status ?? '') as FleetFormState['tires'][number]['status'],
          statusReason: String(tire.statusReason ?? ''),
          brand: String(tire.brand ?? ''),
          model: String(tire.model ?? ''),
          size: String(tire.size ?? ''),
          serialNumber: String(tire.serialNumber ?? ''),
          code: String(tire.code ?? ''),
          description: String(tire.description ?? '')
        };
        return { ...prev, tires: [...prev.tires, row] };
      });
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || err?.message || 'Falha ao carregar pneu.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    }
  };

  const handleAddExistingTank = async (tankId: string) => {
    try {
      const tank = await getTank(tankId);
      const compsRes = await listCompartments({ page: 1, limit: 200, tankId });
      const compRows = (compsRes?.data ?? []).map((c: any) => ({
        capacityLiters: String(c.capacityLiters ?? c.capacity ?? c.capacidadeLitros ?? c.capacidade ?? ''),
        fuelType: String(c.fuelType ?? c.type ?? c.tipoCombustivel ?? c.description ?? '')
      }));
      const tankStatusRaw = String(tank?.status ?? '').trim().toLowerCase();
      const normalizedTankSt: FleetLinkedTank['status'] =
        tankStatusRaw === 'active'
          ? 'active'
          : tankStatusRaw === 'maintenance' || tankStatusRaw.includes('manuten')
            ? 'maintenance'
            : tankStatusRaw === 'blocked' || tankStatusRaw.includes('bloque')
              ? 'blocked'
              : tankStatusRaw === 'inactive' || tankStatusRaw.includes('inativ')
                ? 'inactive'
                : ((tank.status as FleetLinkedTank['status']) || '');
      const linked: FleetLinkedTank = {
        serverId: tank.id,
        name: String(tank.name ?? ''),
        identifier: String(tank.identifier ?? ''),
        capacityLiters:
          tank.capacityLiters != null ? Number(tank.capacityLiters).toLocaleString('pt-BR') : '',
        description: String(tank.description ?? ''),
        status: normalizedTankSt,
        statusReason: String(tank.statusReason ?? ''),
        compartments: compRows.length > 0 ? compRows : []
      };
      setForm((prev) => {
        if (prev.linkedTanks.some((t) => t.serverId === linked.serverId)) return prev;
        return { ...prev, linkedTanks: [...prev.linkedTanks, linked] };
      });
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || err?.message || 'Falha ao carregar tanque.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    }
  };

  const loadTruckToForm = async (truckId: string) => {
    try {
      setSaving(true);
      const loadedDrivers = await loadDrivers();
      const row = await getTruck(truckId);
      const persistedDriverIdFromRow = row.collaboratorId ?? row.driverId ?? row.driverUserId ?? (row as any).motoristaId ?? '';
      const [truckDocumentsRes, tanksRes, tiresRes, driverDocumentsRes, fleetsRes, carriersRes] = await Promise.all([
        listTruckDocuments({ page: 1, limit: 1, truckId }).catch(() => null),
        listTanks({ page: 1, limit: 20, truckId }).catch(() => null),
        listFleetTires({ page: 1, limit: 200, truckId }).catch(() => null),
        persistedDriverIdFromRow ? listDriverDocuments({ page: 1, limit: 50, driverUserId: persistedDriverIdFromRow }).catch(() => null) : Promise.resolve(null),
        listFleets({ page: 1, limit: 200 }).catch(() => null),
        listFleetCarriers({ page: 1, limit: 200 }).catch(() => null)
      ]);
      const payload =
        typeof (row as any).payload === 'string'
          ? (() => {
              try {
                return JSON.parse((row as any).payload);
              } catch {
                return {};
              }
            })()
          : (row as any).payload ?? {};
      const truckDocument = truckDocumentsRes?.data?.[0];
      const documentPayload = truckDocument ?? (row as any).documento ?? payload?.documento ?? {};
      const tanksFromApi = (tanksRes?.data ?? []) as any[];
      const tankFromPayload = tanksFromApi.find(
        (t: any) =>
          String(t?.identifier ?? '').trim() === String(payload?.tankIdentifier ?? '').trim() ||
          String(t?.name ?? '').trim() === String(payload?.tankName ?? '').trim()
      );
      const firstTank = (tankFromPayload ?? tanksFromApi[0]) as any;
      const firstTankId = String(firstTank?.id ?? firstTank?._id ?? firstTank?.tankId ?? '');
      const compartmentsByTankId: Record<string, any[]> = {};
      for (const tank of tanksFromApi) {
        const tankId = String(tank?.id ?? tank?._id ?? tank?.tankId ?? '');
        if (!tankId) continue;
        try {
          const compartmentsRes = await listCompartments({ page: 1, limit: 200, tankId });
          compartmentsByTankId[tankId] = compartmentsRes?.data ?? [];
        } catch (err: any) {
          console.error('[FROTA][DEBUG][EDIT] erro ao listar compartimentos por tanque', {
            tankId,
            message: err?.response?.data?.message || err?.message,
            status: err?.response?.status
          });
          compartmentsByTankId[tankId] = [];
        }
      }
      const mapCompartmentFromApiRow = (c: any) => ({
        capacityLiters: String(c.capacityLiters ?? c.capacity ?? c.capacidadeLitros ?? c.capacidade ?? ''),
        fuelType: String(c.fuelType ?? c.type ?? c.tipoCombustivel ?? c.description ?? '')
      });
      const normalizeLinkedTankStatusRow = (raw: string): FleetLinkedTank['status'] => {
        const s = String(raw ?? '').trim().toLowerCase();
        if (s === 'active') return 'active';
        if (s === 'maintenance' || s.includes('manuten')) return 'maintenance';
        if (s === 'blocked' || s.includes('bloque')) return 'blocked';
        if (s === 'inactive' || s.includes('inativ')) return 'inactive';
        return '';
      };
      const linkedTanksFromApi: FleetLinkedTank[] = [];
      for (const tank of tanksFromApi) {
        const tid = String(tank?.id ?? tank?._id ?? tank?.tankId ?? '');
        if (!tid) continue;
        const compSource = compartmentsByTankId[tid] ?? [];
        const compsMapped = compSource.map(mapCompartmentFromApiRow).filter((c) => c.capacityLiters.trim() || c.fuelType.trim());
        linkedTanksFromApi.push({
          serverId: tid,
          name: String(tank?.name ?? ''),
          identifier: String(tank?.identifier ?? ''),
          capacityLiters:
            tank?.capacityLiters != null ? Number(tank.capacityLiters).toLocaleString('pt-BR') : '',
          description: String(tank?.description ?? ''),
          status: normalizeLinkedTankStatusRow(String(tank?.status ?? '')),
          statusReason: String(tank?.statusReason ?? ''),
          compartments: compsMapped.length > 0 ? compsMapped : []
        });
      }
      const compartmentsFromApi =
        (firstTankId && Array.isArray(compartmentsByTankId[firstTankId]) ? compartmentsByTankId[firstTankId] : undefined) ||
        Object.values(compartmentsByTankId).find((rows) => Array.isArray(rows) && rows.length > 0) ||
        [];
      const tiresFromApi = (tiresRes?.data ?? []) as any[];
      const driverDocumentsFromApi = (driverDocumentsRes?.data ?? []) as any[];
      const driverDocument = driverDocumentsFromApi[0] as any;
      const fleetIdFromRow =
        (row as any)?.fleetId ??
        (row as any)?.fleet_id ??
        (row as any)?.frotaId ??
        (row as any)?.fleet?.id ??
        payload?.fleetId ??
        payload?.fleet_id ??
        payload?.frotaId ??
        null;
      const fleetFromList =
        fleetsRes?.data?.find(
          (f: any) =>
            f.id === (row as any)?.fleetId ||
            f.id === (row as any)?.fleet_id ||
            f.id === (row as any)?.frotaId ||
            f.id === payload?.fleetId ||
            f.id === payload?.fleet_id ||
            f.id === payload?.frotaId
        ) ||
        (row as any)?.fleet ||
        null;
      const fleetFromApi = !fleetFromList && fleetIdFromRow ? await getFleet(fleetIdFromRow).catch(() => null) : null;
      const fleetResolved = fleetFromApi ?? fleetFromList;
      await loadFleetOptions();
      const carrierFromList =
        carriersRes?.data?.find((c: any) => c.id === fleetFromList?.carrierId || c.id === payload?.carrierId) ||
        fleetResolved?.carrier ||
        null;
      const carrierIdResolved = carrierFromList?.id ?? fleetResolved?.carrierId ?? payload?.carrierId ?? null;
      const carrierFromApi = !carrierFromList && carrierIdResolved ? await getFleetCarrier(carrierIdResolved).catch(() => null) : null;
      const carrierResolved = carrierFromApi ?? carrierFromList;

      console.groupCollapsed('[FROTA][DEBUG][EDIT] diagnostico de frota');
      console.log('truckId', truckId);
      console.log('row (resumo)', {
        id: row?.id,
        fleetId: (row as any)?.fleetId,
        fleet_id: (row as any)?.fleet_id,
        frotaId: (row as any)?.frotaId,
        fleet: (row as any)?.fleet,
        payloadFleetId: payload?.fleetId,
        payloadFleetIdSnake: payload?.fleet_id,
        payloadFrotaId: payload?.frotaId,
        payloadFleetName: payload?.fleetName
      });
      console.log('fleetIdFromRow', fleetIdFromRow);
      console.log('fleetsRes?.data (amostra)', (fleetsRes?.data ?? []).slice(0, 5));
      console.log('fleetFromList', fleetFromList);
      console.log('fleetFromApi', fleetFromApi);
      console.log('fleetResolved', fleetResolved);
      console.log('carrierIdResolved', carrierIdResolved);
      console.log('carriersRes?.data (amostra)', (carriersRes?.data ?? []).slice(0, 5));
      console.log('carrierFromList', carrierFromList);
      console.log('carrierFromApi', carrierFromApi);
      console.log('carrierResolved', carrierResolved);
      console.log('valores finais frota no form', {
        fleetName: String(fleetResolved?.name ?? payload?.fleetName ?? ''),
        fleetType: (fleetResolved?.type ?? payload?.fleetType ?? '') as FleetFormState['fleetType'],
        fleetStatus: (fleetResolved?.status ?? payload?.fleetStatus ?? '') as FleetFormState['fleetStatus'],
        fleetDescription: String(fleetResolved?.description ?? payload?.fleetDescription ?? ''),
        carrierRazaoSocial: String(carrierResolved?.razaoSocial ?? payload?.carrierRazaoSocial ?? ''),
        carrierCnpj: String(carrierResolved?.cnpj ?? payload?.carrierCnpj ?? ''),
        carrierRntrc: String(carrierResolved?.rntrc ?? payload?.carrierRntrc ?? ''),
        carrierStatus: (carrierResolved?.status ?? payload?.carrierStatus ?? '') as FleetFormState['carrierStatus'],
        carrierContractStartDate: String(carrierResolved?.contractStartDate ?? payload?.carrierContractStartDate ?? ''),
        carrierContractEndDate: String(carrierResolved?.contractEndDate ?? payload?.carrierContractEndDate ?? ''),
        carrierContactInfo: stringifyCarrierContactInfo(carrierResolved?.contactInfo ?? payload?.carrierContactInfo ?? ''),
        carrierDescription: String(carrierResolved?.description ?? payload?.carrierDescription ?? '')
      });
      console.groupEnd();
      const persistedCompartments =
        (Array.isArray(compartmentsFromApi) && compartmentsFromApi.length > 0 && compartmentsFromApi) ||
        (Array.isArray((row as any).compartments) && (row as any).compartments) ||
        (Array.isArray((row as any).compartimentos) && (row as any).compartimentos) ||
        (Array.isArray((row as any).tankCompartments) && (row as any).tankCompartments) ||
        (Array.isArray((row as any).tanques) && (row as any).tanques) ||
        (Array.isArray(payload?.compartments) && payload.compartments) ||
        (Array.isArray(payload?.compartimentos) && payload.compartimentos) ||
        (Array.isArray(payload?.tankCompartments) && payload.tankCompartments) ||
        (Array.isArray(payload?.tanques) && payload.tanques) ||
        (Array.isArray(firstTank?.compartments) && firstTank.compartments) ||
        [];
      console.log('[FROTA][DEBUG][EDIT] compartments resolved', {
        tankId: firstTankId || null,
        tanksCount: tanksFromApi.length,
        apiCount: compartmentsFromApi.length,
        finalCount: Array.isArray(persistedCompartments) ? persistedCompartments.length : 0
      });
      const persistedDriverId =
        row.collaboratorId ??
        row.driverId ??
        row.driverUserId ??
        (row as any).motoristaId ??
        payload?.collaboratorId ??
        payload?.driverId ??
        payload?.driverUserId ??
        payload?.motoristaId ??
        driverDocument?.driverUserId ??
        '';
      const persistedDriverName =
        row.collaboratorName ?? row.driverName ?? (row as any).motoristaNome ?? payload?.collaboratorName ?? payload?.driverName ?? payload?.motoristaNome ?? '';
      const matchedDriverByName =
        persistedDriverId || !persistedDriverName
          ? undefined
          : loadedDrivers.find((d) => String(d.name ?? '').trim().toLowerCase() === String(persistedDriverName).trim().toLowerCase());
      const persistedNote =
        (row as any).statusReason ??
        (row as any).status_reason ??
        (row as any).observacao ??
        (row as any).obs ??
        (row as any).motivoIndisponibilidade ??
        (row as any).unavailabilityReason ??
        payload?.statusReason ??
        payload?.status_reason ??
        payload?.observacao ??
        payload?.obs ??
        payload?.motivoIndisponibilidade ??
        payload?.unavailabilityReason ??
        '';
      const statusRaw = String(row.status ?? payload?.status ?? '').trim().toLowerCase();
      const tankStatusRaw = String(firstTank?.status ?? payload?.tankStatus ?? '').trim().toLowerCase();
      const normalizedTruckStatus: FleetFormState['status'] =
        statusRaw === 'active' || statusRaw.includes('dispon')
          ? 'active'
          : statusRaw === 'maintenance' || statusRaw.includes('manuten')
            ? 'maintenance'
            : statusRaw === 'blocked' || statusRaw.includes('bloque')
              ? 'blocked'
              : statusRaw === 'inactive' || statusRaw.includes('inativ') || (typeof row.available === 'boolean' && !row.available)
                ? 'inactive'
                : 'active';
      const normalizedTankStatus: FleetFormState['tankStatus'] =
        tankStatusRaw === 'active'
          ? 'active'
          : tankStatusRaw === 'maintenance' || tankStatusRaw.includes('manuten')
            ? 'maintenance'
            : tankStatusRaw === 'blocked' || tankStatusRaw.includes('bloque')
              ? 'blocked'
              : tankStatusRaw === 'inactive' || tankStatusRaw.includes('inativ')
                ? 'inactive'
                : '';
      const normalizedTires =
        (tiresFromApi.length > 0 ? tiresFromApi : Array.isArray(payload?.tires) ? payload.tires : []).map((t: any) => ({
          serverId: t?.id != null && String(t.id).trim() ? String(t.id) : undefined,
          axleNumber: String(t?.axleNumber ?? ''),
          side: (t?.side ?? '') as FleetFormState['tires'][number]['side'],
          assemblyType: (t?.assemblyType ?? '') as FleetFormState['tires'][number]['assemblyType'],
          dualPosition: (t?.dualPosition ?? '') as FleetFormState['tires'][number]['dualPosition'],
          status: (t?.status ?? '') as FleetFormState['tires'][number]['status'],
          statusReason: String(t?.statusReason ?? ''),
          brand: String(t?.brand ?? ''),
          model: String(t?.model ?? ''),
          size: String(t?.size ?? ''),
          serialNumber: String(t?.serialNumber ?? ''),
          code: String(t?.code ?? ''),
          description: String(t?.description ?? '')
        }));

      setEditingId(row.id);
      const documentHasStoredFile = Boolean(
        documentPayload?.url ||
          documentPayload?.fileUrl ||
          documentPayload?.fileName ||
          documentPayload?.filename ||
          documentPayload?.originalName ||
          documentPayload?.nomeArquivo ||
          documentPayload?.mimeType ||
          documentPayload?.mimetype ||
          documentPayload?.fileType ||
          documentPayload?.contentType ||
          documentPayload?.fileMimeType ||
          documentPayload?.path ||
          documentPayload?.filePath ||
          documentPayload?.storageKey ||
          documentPayload?.key ||
          documentPayload?.bucketKey ||
          documentPayload?.arquivo ||
          documentPayload?.file ||
          typeof documentPayload?.size === 'number'
      );

      setForm({
        ...emptyForm,
        existingFleetId: String(fleetResolved?.id ?? ''),
        existingTruckId: String(row.id ?? ''),
        linkedTanks: linkedTanksFromApi,
        fleetName: String(fleetResolved?.name ?? payload?.fleetName ?? ''),
        fleetType: (fleetResolved?.type ?? payload?.fleetType ?? '') as FleetFormState['fleetType'],
        fleetStatus: (fleetResolved?.status ?? payload?.fleetStatus ?? '') as FleetFormState['fleetStatus'],
        fleetDescription: String(fleetResolved?.description ?? payload?.fleetDescription ?? ''),
        carrierRazaoSocial: String(carrierResolved?.razaoSocial ?? payload?.carrierRazaoSocial ?? ''),
        carrierCnpj: String(carrierResolved?.cnpj ?? payload?.carrierCnpj ?? ''),
        carrierRntrc: String(carrierResolved?.rntrc ?? payload?.carrierRntrc ?? ''),
        carrierStatus: (carrierResolved?.status ?? payload?.carrierStatus ?? '') as FleetFormState['carrierStatus'],
        carrierContractStartDate: String(carrierResolved?.contractStartDate ?? payload?.carrierContractStartDate ?? ''),
        carrierContractEndDate: String(carrierResolved?.contractEndDate ?? payload?.carrierContractEndDate ?? ''),
        carrierContactInfo: stringifyCarrierContactInfo(carrierResolved?.contactInfo ?? payload?.carrierContactInfo ?? ''),
        carrierDescription: String(carrierResolved?.description ?? payload?.carrierDescription ?? ''),
        plate: row.plate ?? '',
        model: row.model ?? '',
        status: normalizedTruckStatus,
        available: normalizedTruckStatus === 'active' ? 'true' : 'false',
        collaboratorId: persistedDriverId || matchedDriverByName?.id || '',
        unavailabilityNote: normalizedTruckStatus !== 'active' ? String(persistedNote ?? '') : '',
        documentStatus: (documentPayload?.status as FleetFormState['documentStatus']) ?? 'valid',
        documentNumber: String(documentPayload?.documentNumber ?? ''),
        documentIssueDate: String(documentPayload?.issueDate ?? ''),
        documentExpirationDate: String(documentPayload?.expirationDate ?? ''),
        documentStatusReason: String(documentPayload?.statusReason ?? ''),
        documentDescription: String(documentPayload?.description ?? ''),
        existingDocumentName:
          documentPayload?.nomeArquivo ??
          documentPayload?.fileName ??
          documentPayload?.filename ??
          documentPayload?.originalName ??
          (row as any).documentName ??
          (row as any).documentoNome ??
          payload?.documentName ??
          payload?.documentoNome ??
          '',
        existingDocumentId: String(documentPayload?.id ?? ''),
        existingDocumentUrl: documentHasStoredFile ? resolveTruckDocumentPreviewUrl(documentPayload) : '',
        existingDocumentMimeType:
          documentPayload?.mimeType ??
          documentPayload?.mimetype ??
          documentPayload?.fileType ??
          documentPayload?.contentType ??
          documentPayload?.fileMimeType ??
          (row as any).documentMimeType ??
          payload?.documentMimeType ??
          '',
        existingDocumentSize:
          typeof documentPayload?.size === 'number'
            ? documentPayload.size
            : typeof documentPayload?.fileSize === 'number'
              ? documentPayload.fileSize
            : typeof (row as any).documentSize === 'number'
              ? (row as any).documentSize
              : typeof payload?.documentSize === 'number'
                ? payload.documentSize
                : null,
        tankName: String(firstTank?.name ?? payload?.tankName ?? ''),
        tankIdentifier: String(firstTank?.identifier ?? payload?.tankIdentifier ?? ''),
        tankCapacityLiters:
          firstTank?.capacityLiters != null
            ? Number(firstTank.capacityLiters).toLocaleString('pt-BR')
            : String(payload?.tankCapacityLiters ?? ''),
        tankDescription: String(firstTank?.description ?? payload?.tankDescription ?? ''),
        tankStatus: normalizedTankStatus,
        tankStatusReason: String(firstTank?.statusReason ?? payload?.tankStatusReason ?? ''),
        compartments:
          Array.isArray(persistedCompartments) && persistedCompartments.length > 0
            ? persistedCompartments.map((c: any) => ({
                capacityLiters: String(c.capacityLiters ?? c.capacity ?? c.capacidadeLitros ?? c.capacidade ?? ''),
                fuelType: String(c.fuelType ?? c.type ?? c.tipoCombustivel ?? c.description ?? '')
              }))
            : emptyForm.compartments,
        tires: normalizedTires,
        driverDocumentType: '',
        driverDocumentTitle: '',
        driverDocumentNumber: '',
        driverDocumentIssueDate: '',
        driverDocumentExpirationDate: '',
        driverDocumentDescription: '',
        existingDriverDocumentPhotoUrl: '',
        existingDriverDocumentPhotoName: '',
        existingDriverDocumentId: '',
        existingDriverDocumentPhotoMimeType: '',
        driverDocuments: normalizeDriverDocuments(driverDocumentsFromApi)
      });
    } catch (err: any) {
      openSnackbar({ open: true, message: err?.response?.data?.message || 'Falha ao buscar caminhão', variant: 'alert', alert: { color: 'error' } } as any);
    } finally {
      setSaving(false);
    }
  };

  const handleOpenEdit = async (truckId: string) => {
    await loadTruckToForm(truckId);
    setFormOpen(true);
    setViewOpen(false);
  };

  const handleOpenView = async (truckId: string) => {
    await loadTruckToForm(truckId);
    setViewOpen(true);
    setFormOpen(false);
  };

  const handleSave = async () => {
    const documentNeedsStatusReason = ['expired', 'pending_review', 'invalid'].includes(form.documentStatus);
    const criticalTireStatuses: FleetFormState['tires'][number]['status'][] = ['maintenance', 'damaged', 'inactive', 'discarded'];
    const linkedTanksForSave = normalizeLinkedTanksForSave(form);
    const usesLinkedTanksInForm = (form.linkedTanks?.length ?? 0) > 0;
    const totalCapacity = usesLinkedTanksInForm
      ? totalCompartmentLitersFromTanks(linkedTanksForSave)
      : form.compartments.reduce((acc, c) => acc + Number(String(c.capacityLiters ?? '').replace(/\./g, '').replace(',', '.') || 0), 0);
    const selectedDriver = drivers.find((d) => d.id === form.collaboratorId);
    const selectedDriverName = selectedDriver?.name?.trim() || undefined;
    const normalizedCompartments = usesLinkedTanksInForm
      ? linkedTanksForSave.flatMap((t) =>
          t.compartments
            .filter((c) => String(c.capacityLiters ?? '').trim())
            .map((c) => {
              const num = Number(String(c.capacityLiters ?? '').replace(/\./g, '').replace(',', '.'));
              const cap = Number.isFinite(num) ? num : 0;
              return {
                capacityLiters: cap,
                capacity: cap,
                capacidadeLitros: cap,
                capacidade: cap,
                fuelType: c.fuelType,
                type: c.fuelType,
                tipoCombustivel: c.fuelType
              };
            })
        )
      : form.compartments.map((c) => ({
          capacityLiters: Number(c.capacityLiters),
          capacity: Number(c.capacityLiters),
          capacidadeLitros: Number(c.capacityLiters),
          capacidade: Number(c.capacityLiters),
          fuelType: c.fuelType,
          type: c.fuelType,
          tipoCombustivel: c.fuelType
        }));
    const apiDocumento = form.documentFile
      ? { nomeArquivo: form.documentFile.name, url: form.existingDocumentUrl || '', mimeType: form.documentFile.type, size: form.documentFile.size }
      : form.existingDocumentName
        ? { nomeArquivo: form.existingDocumentName, url: form.existingDocumentUrl || '', mimeType: form.existingDocumentMimeType || '', size: form.existingDocumentSize ?? 0 }
        : undefined;

    const noteTrim = form.unavailabilityNote.trim();
    const rntrcTrim = form.carrierRntrc.trim();
    const normalizeCarrierContactInfo = (raw: string) => {
      const value = raw.trim();
      if (!value) return undefined;
      try {
        const parsed = JSON.parse(value);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
      } catch {
        // se nao for JSON valido, envia como objeto simples para atender o DTO
      }
      return { info: value };
    };
    const truckNeedsStatusReason = form.status !== 'active';
    const normalizedTruckPlate = form.plate.trim();
    const normalizedTruckModel = form.model.trim();
    const hasExistingTruckSelection = Boolean(form.existingTruckId);
    const hasTruckData = Boolean(hasExistingTruckSelection || normalizedTruckPlate || normalizedTruckModel);
    const hasExistingFleetSelection = Boolean(form.existingFleetId);
    const hasFleetData = Boolean(hasExistingFleetSelection || (form.fleetName.trim() && form.fleetType));
    const hasTankData = Boolean(
      usesLinkedTanksInForm ||
        form.tankName.trim() ||
        form.tankIdentifier.trim() ||
        form.tankCapacityLiters.trim() ||
        form.tankDescription.trim() ||
        form.tankStatus ||
        form.tankStatusReason.trim() ||
        form.compartments.some((c) => String(c.capacityLiters ?? '').trim() || String(c.fuelType ?? '').trim())
    );

    if (!hasFleetData && !hasTruckData && !hasTankData) {
      openSnackbar({
        open: true,
        message: 'Preencha ao menos os dados de frota, caminhão ou tanque.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
      return;
    }

    if (hasTruckData && !hasExistingTruckSelection && !(normalizedTruckPlate && normalizedTruckModel)) {
      openSnackbar({
        open: true,
        message: 'Para cadastrar caminhão, preencha placa e modelo.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
      return;
    }

    if (hasTruckData && !hasExistingTruckSelection && !form.status) {
      openSnackbar({ open: true, message: 'Selecione o status do caminhão.', variant: 'alert', alert: { color: 'error' } } as any);
      return;
    }
    if (hasFleetData && form.fleetType === 'third_party' && rntrcTrim && (rntrcTrim.length < 8 || rntrcTrim.length > 20)) {
      openSnackbar({
        open: true,
        message: 'RNTRC deve ter entre 8 e 20 caracteres.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
      return;
    }

    const payload = {
      name: form.plate.trim(),
      plate: form.plate.trim(),
      placa: form.plate.trim(),
      model: form.model.trim(),
      modelo: form.model.trim(),
      status: form.status,
      available: form.status === 'active',
      disponivel: form.status === 'active',
      statusReason: truckNeedsStatusReason ? noteTrim : '',
      status_reason: truckNeedsStatusReason ? noteTrim : '',
      observacao: truckNeedsStatusReason ? noteTrim : '',
      obs: truckNeedsStatusReason ? noteTrim : '',
      motivoIndisponibilidade: truckNeedsStatusReason ? noteTrim : '',
      unavailabilityReason: truckNeedsStatusReason ? noteTrim : '',
      collaboratorId: form.collaboratorId,
      driverId: form.collaboratorId,
      motoristaId: form.collaboratorId,
      collaboratorName: selectedDriverName,
      driverName: selectedDriverName,
      motoristaNome: selectedDriverName,
      motorista: selectedDriverName,
      capacityTotal: totalCapacity,
      capacidadeTotal: totalCapacity,
      totalCapacity,
      capacidade: totalCapacity,
      documento: apiDocumento,
      compartments: normalizedCompartments,
      tankCompartments: normalizedCompartments,
      ...(form.documentFile ? { documentName: form.documentFile.name, documentMimeType: form.documentFile.type, documentSize: form.documentFile.size } : {})
    };

    const rollbackTasks: Array<() => Promise<void>> = [];
    const runRollback = async () => {
      for (let i = rollbackTasks.length - 1; i >= 0; i -= 1) {
        try {
          await rollbackTasks[i]();
        } catch (rollbackError) {
          console.error('[FROTA][ROLLBACK] Falha ao desfazer etapa', rollbackError);
        }
      }
    };
    const createCompartmentWithFallback = async (input: { tankId: string; index: number; capacityLiters: string; fuelType: string }) => {
      const normalizedCapacity = Number(String(input.capacityLiters ?? '').replace(/\./g, '').replace(',', '.'));
      const basePayload = {
        tankId: input.tankId,
        sequence: input.index + 1,
        name: `Compartimento ${input.index + 1}`,
        capacityLiters: Number.isFinite(normalizedCapacity) ? normalizedCapacity : 0
      };
      const payloadPrimary = {
        ...basePayload,
        fuelType: input.fuelType || undefined,
        type: input.fuelType || undefined,
        description: input.fuelType || undefined
      } as any;
      const payloadFallback = {
        ...basePayload,
        type: input.fuelType || undefined
      } as any;

      console.groupCollapsed(`[FROTA][DEBUG] compartment pipeline #${input.index + 1}`);
      console.log('input', input);
      console.log('normalizedCapacity', normalizedCapacity);
      console.log('basePayload', basePayload);
      console.log('basePayloadSnapshot', toDebugSnapshot(basePayload));
      console.groupEnd();

      try {
        console.groupCollapsed(`[FROTA][DEBUG] createCompartment #${input.index + 1} (payload primario)`);
        console.log('payload', payloadPrimary);
        console.log('snapshot', toDebugSnapshot(payloadPrimary));
        console.groupEnd();
        const created = await createCompartment(payloadPrimary);
        console.log(`[FROTA][DEBUG] createCompartment #${input.index + 1} success (primario)`, created);
        return created;
      } catch (err: any) {
        console.error(`[FROTA][DEBUG] createCompartment #${input.index + 1} erro (primario)`, {
          message: err?.response?.data?.message || err?.message,
          status: err?.response?.status,
          data: err?.response?.data
        });
        console.groupCollapsed(`[FROTA][DEBUG] createCompartment #${input.index + 1} (payload fallback)`);
        console.log('payload', payloadFallback);
        console.log('snapshot', toDebugSnapshot(payloadFallback));
        console.groupEnd();
        try {
          const createdFallback = await createCompartment(payloadFallback);
          console.log(`[FROTA][DEBUG] createCompartment #${input.index + 1} success (fallback)`, createdFallback);
          return createdFallback;
        } catch (fallbackErr: any) {
          console.error(`[FROTA][DEBUG] createCompartment #${input.index + 1} erro (fallback)`, {
            message: fallbackErr?.response?.data?.message || fallbackErr?.message,
            status: fallbackErr?.response?.status,
            data: fallbackErr?.response?.data
          });
          throw fallbackErr;
        }
      }
    };
    const syncLinkedTanksToServer = async (truckId: string, tanksInput: FleetLinkedTank[], rollbackList: Array<() => Promise<void>>) => {
      const allListed = await listTanks({ page: 1, limit: 50, truckId }).catch(() => null);
      const idsInForm = new Set(tanksInput.map((t) => t.serverId).filter(Boolean) as string[]);
      for (const row of allListed?.data ?? []) {
        const id = String(row.id);
        if (!idsInForm.has(id)) {
          const comps = await listCompartments({ page: 1, limit: 200, tankId: id }).catch(() => null);
          for (const c of comps?.data ?? []) {
            if (c.id) await deleteCompartment(c.id);
          }
          await deleteTank(id);
        }
      }
      for (const tank of tanksInput) {
        const compRows = tank.compartments.filter((c) => String(c.capacityLiters ?? '').trim());
        const capFromComps = totalCompartmentLitersFromTanks([{ ...tank, compartments: compRows }]);
        const capParsed = parseLitersValue(tank.capacityLiters);
        const capacityLitersVal = (capParsed ?? (capFromComps > 0 ? capFromComps : undefined)) ?? 0;

        if (tank.serverId) {
          await updateTank(tank.serverId, {
            truckId,
            name: tank.name.trim() || 'Tanque',
            identifier: tank.identifier.trim() || `TK-${Date.now()}`,
            capacityLiters: capacityLitersVal,
            description: tank.description.trim() || undefined,
            status: tank.status?.trim() || undefined,
            statusReason: tank.status && tank.status !== 'active' ? tank.statusReason.trim() || undefined : undefined
          });
          const currentCompartmentsRes = await listCompartments({ page: 1, limit: 200, tankId: tank.serverId }).catch(() => null);
          await Promise.all(
            (currentCompartmentsRes?.data ?? [])
              .filter((c) => c.id)
              .map(async (c) => deleteCompartment(c.id!))
          );
          await Promise.all(
            compRows.map((c, idx) =>
              createCompartmentWithFallback({
                tankId: tank.serverId!,
                index: idx,
                capacityLiters: String(c.capacityLiters ?? ''),
                fuelType: String(c.fuelType ?? '')
              })
            )
          );
        } else {
          const createdTank = await createTank({
            truckId,
            name: tank.name.trim() || 'Tanque',
            identifier: tank.identifier.trim() || `TK-${Date.now()}`,
            capacityLiters: capacityLitersVal,
            description: tank.description.trim() || undefined,
            status: tank.status?.trim() || undefined,
            statusReason: tank.status && tank.status !== 'active' ? tank.statusReason.trim() || undefined : undefined
          });
          rollbackList.push(async () => {
            if (createdTank.id) await deleteTank(createdTank.id);
          });
          await Promise.all(
            compRows.map((c, idx) =>
              createCompartmentWithFallback({
                tankId: createdTank.id,
                index: idx,
                capacityLiters: String(c.capacityLiters ?? ''),
                fuelType: String(c.fuelType ?? '')
              })
            )
          );
        }
      }
    };
    const processDriverDocuments = async () => {
      // Evita duplicidade: somente os itens já confirmados no modal entram no save final.
      const driverDocumentsToCreate = form.driverDocuments.filter((doc) => !doc.existingId);
      const driverDocumentsToUpdate = form.driverDocuments.filter((doc) => Boolean(doc.existingId));

      if (form.collaboratorId && driverDocumentsToUpdate.length > 0) {
        for (const doc of driverDocumentsToUpdate) {
          const driverDocumentPayload = {
            driverUserId: form.collaboratorId,
            type: (doc.type || 'other') as 'cnh' | 'course' | 'other',
            title: doc.title.trim() || 'Documento do motorista',
            photo: doc.photo || undefined,
            documentNumber: doc.documentNumber.trim() || undefined,
            issueDate: doc.issueDate || undefined,
            expirationDate: doc.expirationDate || undefined,
            description: doc.description.trim() || undefined
          };
          console.groupCollapsed('[FROTA][DEBUG] updateDriverDocument');
          console.log('id', doc.existingId);
          console.log('payload', driverDocumentPayload);
          console.log('snapshot', toDebugSnapshot(driverDocumentPayload));
          console.groupEnd();
          await updateDriverDocument(doc.existingId!, driverDocumentPayload);
        }
      }

      if (form.collaboratorId && driverDocumentsToCreate.length > 0) {
        for (const doc of driverDocumentsToCreate) {
          const driverDocumentPayload = {
            driverUserId: form.collaboratorId,
            type: (doc.type || 'other') as 'cnh' | 'course' | 'other',
            title: doc.title.trim() || 'Documento do motorista',
            photo: doc.photo || undefined,
            documentNumber: doc.documentNumber.trim() || undefined,
            issueDate: doc.issueDate || undefined,
            expirationDate: doc.expirationDate || undefined,
            description: doc.description.trim() || undefined
          };
          console.groupCollapsed('[FROTA][DEBUG] createDriverDocument');
          console.log('payload', driverDocumentPayload);
          console.log('snapshot', toDebugSnapshot(driverDocumentPayload));
          console.groupEnd();
          const createdDriverDocument = await createDriverDocument(driverDocumentPayload);
          rollbackTasks.push(async () => {
            if (createdDriverDocument.id) await deleteDriverDocument(createdDriverDocument.id);
          });
        }
      }
    };

    try {
      setSaving(true);
      if (editingId) {
        let fleetIdForUpdate: string | undefined;
        let carrierIdForUpdate: string | undefined;
        const rollbackTasksForEdit: Array<() => Promise<void>> = [];

        if (hasFleetData) {
          if (hasExistingFleetSelection) {
            fleetIdForUpdate = form.existingFleetId;
          }
          const currentTruck = await getTruck(editingId);
          if (!fleetIdForUpdate) {
            fleetIdForUpdate = (currentTruck as any)?.fleetId ?? (currentTruck as any)?.fleet_id ?? (currentTruck as any)?.frotaId ?? undefined;
          }

          if (!fleetIdForUpdate && !hasExistingFleetSelection && form.fleetType === 'third_party') {
            const carrierPayload = {
              razaoSocial: form.carrierRazaoSocial.trim(),
              cnpj: form.carrierCnpj.trim(),
              rntrc: rntrcTrim,
              status: form.carrierStatus || undefined,
              contractStartDate: form.carrierContractStartDate || undefined,
              contractEndDate: form.carrierContractEndDate || undefined,
              contactInfo: normalizeCarrierContactInfo(form.carrierContactInfo),
              description: form.carrierDescription.trim() || undefined
            };
            console.groupCollapsed('[FROTA][DEBUG] createFleetCarrier (edicao)');
            console.log('payload', carrierPayload);
            console.log('snapshot', toDebugSnapshot(carrierPayload));
            console.groupEnd();
            const carrier = await createFleetCarrier(carrierPayload);
            carrierIdForUpdate = carrier.id;
            rollbackTasksForEdit.push(async () => {
              if (carrier.id) await deleteFleetCarrier(carrier.id);
            });
          }

          if (fleetIdForUpdate && !hasExistingFleetSelection && form.fleetType === 'third_party') {
            const existingFleet = await getFleet(fleetIdForUpdate).catch(() => null as any);
            const existingCarrierId = existingFleet?.carrierId ?? existingFleet?.carrier?.id;
            if (existingCarrierId) {
              const carrierPayload = {
                razaoSocial: form.carrierRazaoSocial.trim(),
                cnpj: form.carrierCnpj.trim(),
                rntrc: rntrcTrim,
                status: form.carrierStatus || undefined,
                contractStartDate: form.carrierContractStartDate || undefined,
                contractEndDate: form.carrierContractEndDate || undefined,
                contactInfo: normalizeCarrierContactInfo(form.carrierContactInfo),
                description: form.carrierDescription.trim() || undefined
              };
              console.groupCollapsed('[FROTA][DEBUG] updateFleetCarrier (edicao)');
              console.log('id', existingCarrierId);
              console.log('payload', carrierPayload);
              console.log('snapshot', toDebugSnapshot(carrierPayload as any));
              console.groupEnd();
              await updateFleetCarrier(existingCarrierId, carrierPayload);
            }
          }

          if (!fleetIdForUpdate && !hasExistingFleetSelection) {
            const fleetPayload = {
              name: form.fleetName.trim(),
              type: form.fleetType as 'own' | 'third_party',
              carrierId: carrierIdForUpdate,
              status: form.fleetStatus || undefined,
              description: form.fleetDescription.trim() || undefined
            };
            console.groupCollapsed('[FROTA][DEBUG] createFleet (edicao)');
            console.log('payload', fleetPayload);
            console.log('snapshot', toDebugSnapshot(fleetPayload));
            console.groupEnd();
            const fleet = await createFleet(fleetPayload);
            fleetIdForUpdate = fleet.id;
            rollbackTasksForEdit.push(async () => {
              if (fleet.id) await deleteFleet(fleet.id);
            });
          }
        }

        const updatePayload = {
          ...payload,
          fleetId: fleetIdForUpdate,
          fleet_id: fleetIdForUpdate,
          frotaId: fleetIdForUpdate,
          frota_id: fleetIdForUpdate
        };
        const hasTruckDocumentData = Boolean(
          form.documentStatus ||
            form.documentNumber.trim() ||
            form.documentIssueDate ||
            form.documentExpirationDate ||
            form.documentStatusReason.trim() ||
            form.documentDescription.trim() ||
            form.documentFile ||
            form.existingDocumentId
        );
        console.groupCollapsed('[FROTA][DEBUG] updateTruck');
        console.log('payload', updatePayload);
        console.log('snapshot', toDebugSnapshot(updatePayload));
        console.groupEnd();
        try {
          await updateTruck(editingId, updatePayload);
          if (hasTankData) {
            if (usesLinkedTanksInForm) {
              await syncLinkedTanksToServer(editingId, linkedTanksForSave, rollbackTasksForEdit);
            } else {
              const tanksFromTruck = await listTanks({ page: 1, limit: 20, truckId: editingId }).catch(() => null);
              const existingTank = tanksFromTruck?.data?.[0];
              let targetTankId = existingTank?.id;
              const tankPayload = {
                truckId: editingId,
                name: form.tankName.trim() || 'Tanque',
                identifier: form.tankIdentifier.trim() || `TK-${Date.now()}`,
                capacityLiters: parseLitersValue(form.tankCapacityLiters) ?? totalCapacity,
                description: form.tankDescription.trim() || undefined,
                status: form.tankStatus.trim() || undefined,
                statusReason: form.tankStatus !== 'active' ? form.tankStatusReason.trim() || undefined : undefined
              };

              if (existingTank?.id) {
                console.groupCollapsed('[FROTA][DEBUG] updateTank (edicao)');
                console.log('id', existingTank.id);
                console.log('payload', tankPayload);
                console.log('snapshot', toDebugSnapshot(tankPayload));
                console.groupEnd();
                await updateTank(existingTank.id, tankPayload);
              } else {
                console.groupCollapsed('[FROTA][DEBUG] createTank (edicao sem tanque)');
                console.log('payload', tankPayload);
                console.log('snapshot', toDebugSnapshot(tankPayload));
                console.groupEnd();
                const createdTank = await createTank(tankPayload);
                targetTankId = createdTank.id;
                rollbackTasksForEdit.push(async () => {
                  if (createdTank.id) await deleteTank(createdTank.id);
                });
              }

              if (targetTankId) {
                const currentCompartmentsRes = await listCompartments({ page: 1, limit: 200, tankId: targetTankId }).catch(() => null);
                const currentCompartments = currentCompartmentsRes?.data ?? [];
                console.log('[FROTA][DEBUG] edit/compartments - tank alvo', { targetTankId, totalAtual: currentCompartments.length });
                await Promise.all(
                  currentCompartments
                    .filter((currentCompartment) => currentCompartment.id)
                    .map(async (currentCompartment) => {
                      console.log('[FROTA][DEBUG] deleting existing compartment (edicao)', currentCompartment.id);
                      await deleteCompartment(currentCompartment.id!);
                    })
                );

                const compartmentsToCreate = form.compartments.filter((c) => String(c.capacityLiters ?? '').trim());
                console.log('[FROTA][DEBUG] recreateCompartments (edicao)', compartmentsToCreate);
                await Promise.all(
                  compartmentsToCreate.map((c, idx) =>
                    createCompartmentWithFallback({
                      tankId: targetTankId,
                      index: idx,
                      capacityLiters: String(c.capacityLiters ?? ''),
                      fuelType: String(c.fuelType ?? '')
                    })
                  )
                );
              }
            }
          }
          if (hasTruckDocumentData) {
            const truckDocumentPayload = {
              truckId: editingId,
              file: form.documentFile || undefined,
              status: (form.documentStatus || 'valid') as 'valid' | 'expired' | 'pending_review' | 'invalid',
              documentNumber: form.documentNumber.trim() || undefined,
              issueDate: form.documentIssueDate || undefined,
              expirationDate: form.documentExpirationDate || undefined,
              statusReason: documentNeedsStatusReason ? form.documentStatusReason.trim() || undefined : undefined,
              description: form.documentDescription.trim() || undefined
            };
            if (form.existingDocumentId) {
              console.groupCollapsed('[FROTA][DEBUG] updateTruckDocument');
              console.log('id', form.existingDocumentId);
              console.log('payload', truckDocumentPayload);
              console.log('snapshot', toDebugSnapshot(truckDocumentPayload));
              console.groupEnd();
              await updateTruckDocument(form.existingDocumentId, truckDocumentPayload);
            } else {
              console.groupCollapsed('[FROTA][DEBUG] createTruckDocument (edicao)');
              console.log('payload', truckDocumentPayload);
              console.log('snapshot', toDebugSnapshot(truckDocumentPayload));
              console.groupEnd();
              const createdTruckDocument = await createTruckDocument(truckDocumentPayload);
              const createdHasFile = Boolean(truckDocumentPayload.file || (createdTruckDocument as any)?.fileUrl || (createdTruckDocument as any)?.url);
              setForm((prev) => ({
                ...prev,
                existingDocumentId: String(createdTruckDocument.id ?? ''),
                existingDocumentName: truckDocumentPayload.file?.name || prev.existingDocumentName,
                existingDocumentMimeType: truckDocumentPayload.file?.type || prev.existingDocumentMimeType,
                existingDocumentSize: truckDocumentPayload.file?.size ?? prev.existingDocumentSize,
                existingDocumentUrl: createdHasFile && createdTruckDocument.id ? `/truck-documents/${createdTruckDocument.id}/preview` : ''
              }));
            }
          }
          const tiresToUpsert = form.tires.filter((t) =>
            [t.axleNumber, t.side, t.assemblyType, t.status, t.brand, t.model, t.size, t.serialNumber, t.code, t.statusReason, t.description].some((v) =>
              String(v ?? '').trim()
            )
          );
          const existingTiresRes = await listFleetTires({ page: 1, limit: 200, truckId: editingId }).catch(() => null);
          const existingTires = existingTiresRes?.data ?? [];
          console.log('[FROTA][DEBUG] edit/tires sync', {
            truckId: editingId,
            existingCount: existingTires.length,
            nextCount: tiresToUpsert.length
          });
          await Promise.all(
            existingTires
              .filter((existingTire) => existingTire?.id)
              .map(async (existingTire) => {
                console.log('[FROTA][DEBUG] deleteFleetTire (edicao)', existingTire.id);
                await deleteFleetTire(existingTire.id!);
              })
          );
          await Promise.all(
            tiresToUpsert.map(async (t) => {
              const tirePayload = {
                truckId: editingId,
                axleNumber: Number(t.axleNumber || 0),
                side: t.side as 'left' | 'right',
                assemblyType: t.assemblyType as 'single' | 'dual',
                dualPosition: t.assemblyType === 'dual' ? (t.dualPosition as 'inner' | 'outer') : undefined,
                status: t.status as 'installed' | 'stock' | 'maintenance' | 'inactive' | 'damaged' | 'discarded',
                brand: t.brand || undefined,
                model: t.model || undefined,
                size: t.size || undefined,
                serialNumber: t.serialNumber || undefined,
                code: t.code || undefined,
                statusReason: criticalTireStatuses.includes(t.status) ? t.statusReason || undefined : undefined,
                description: t.description || undefined
              };
              console.groupCollapsed('[FROTA][DEBUG] createFleetTire (edicao)');
              console.log('payload', tirePayload);
              console.log('snapshot', toDebugSnapshot(tirePayload));
              console.groupEnd();
              await createFleetTire(tirePayload);
            })
          );
          await processDriverDocuments();
        } catch (err) {
          for (let i = rollbackTasksForEdit.length - 1; i >= 0; i -= 1) {
            try {
              await rollbackTasksForEdit[i]();
            } catch (rollbackError) {
              console.error('[FROTA][ROLLBACK][EDICAO] Falha ao desfazer etapa', rollbackError);
            }
          }
          throw err;
        }
        openSnackbar({ open: true, message: 'Caminhão atualizado com sucesso.', variant: 'alert', alert: { color: 'success' } } as any);
      } else {
        let fleetId: string | undefined;
        let carrierId: string | undefined;
        if (hasExistingFleetSelection) {
          fleetId = form.existingFleetId;
        }
        if (!hasExistingTruckSelection && hasFleetData && !hasExistingFleetSelection && form.fleetType === 'third_party') {
          const carrierPayload = {
            razaoSocial: form.carrierRazaoSocial.trim(),
            cnpj: form.carrierCnpj.trim(),
            rntrc: rntrcTrim,
            status: form.carrierStatus || undefined,
            contractStartDate: form.carrierContractStartDate || undefined,
            contractEndDate: form.carrierContractEndDate || undefined,
            contactInfo: normalizeCarrierContactInfo(form.carrierContactInfo),
            description: form.carrierDescription.trim() || undefined
          };
          console.groupCollapsed('[FROTA][DEBUG] createFleetCarrier');
          console.log('payload', carrierPayload);
          console.log('snapshot', toDebugSnapshot(carrierPayload));
          console.groupEnd();
          const carrier = await createFleetCarrier(carrierPayload);
          console.log('[FROTA][DEBUG] createFleetCarrier response', carrier);
          carrierId = carrier.id;
          rollbackTasks.push(async () => {
            if (carrier.id) await deleteFleetCarrier(carrier.id);
          });
        }

        if (!hasExistingTruckSelection && hasFleetData && !hasExistingFleetSelection) {
          if (!form.fleetType) {
            openSnackbar({ open: true, message: 'Selecione o tipo da frota.', variant: 'alert', alert: { color: 'error' } } as any);
            return;
          }

          const fleetPayload = {
            name: form.fleetName.trim(),
            type: form.fleetType as 'own' | 'third_party',
            carrierId,
            status: form.fleetStatus || undefined,
            description: form.fleetDescription.trim() || undefined
          };
          console.groupCollapsed('[FROTA][DEBUG] createFleet');
          console.log('payload', fleetPayload);
          console.log('snapshot', toDebugSnapshot(fleetPayload));
          console.groupEnd();
          const fleet = await createFleet(fleetPayload);
          console.log('[FROTA][DEBUG] createFleet response', fleet);
          fleetId = fleet.id;
          if (!fleetId) {
            throw new Error('Falha ao obter ID da frota criada para vincular no caminhão.');
          }
          rollbackTasks.push(async () => {
            if (fleet.id) await deleteFleet(fleet.id);
          });
        }

        if (!hasTruckData) {
          if (hasTankData) {
            const tankOnlyPayload = {
              name: form.tankName.trim() || 'Tanque',
              identifier: form.tankIdentifier.trim() || `TK-${Date.now()}`,
              capacityLiters: parseLitersValue(form.tankCapacityLiters) ?? totalCapacity,
              description: form.tankDescription.trim() || undefined,
              status: form.tankStatus.trim() || undefined,
              statusReason: form.tankStatus !== 'active' ? form.tankStatusReason.trim() || undefined : undefined
            };
            console.groupCollapsed('[FROTA][DEBUG] createTank (somente tanque)');
            console.log('payload', tankOnlyPayload);
            console.log('snapshot', toDebugSnapshot(tankOnlyPayload));
            console.groupEnd();
            const tank = await createTank(tankOnlyPayload);
            console.log('[FROTA][DEBUG] createTank response', tank);
            rollbackTasks.push(async () => {
              if (tank.id) await deleteTank(tank.id);
            });

            const compartmentsToCreate = form.compartments.filter((c) => String(c.capacityLiters ?? '').trim());
            console.log('[FROTA][DEBUG] compartmentsToCreate (somente tanque)', {
              tankId: tank.id,
              count: compartmentsToCreate.length,
              rows: compartmentsToCreate
            });
            const createdCompartmentsOnlyTank = await Promise.all(
              compartmentsToCreate.map((c, idx) =>
                createCompartmentWithFallback({
                  tankId: tank.id,
                  index: idx,
                  capacityLiters: String(c.capacityLiters ?? ''),
                  fuelType: String(c.fuelType ?? '')
                })
              )
            );
            for (let i = createdCompartmentsOnlyTank.length - 1; i >= 0; i -= 1) {
              const createdCompartment = createdCompartmentsOnlyTank[i];
              rollbackTasks.push(async () => {
                if (createdCompartment.id) await deleteCompartment(createdCompartment.id);
              });
            }
          }

          openSnackbar({
            open: true,
            message: hasFleetData ? 'Cadastro realizado com sucesso.' : 'Tanque cadastrado com sucesso.',
            variant: 'alert',
            alert: { color: 'success' }
          } as any);
          setFormOpen(false);
          setEditingId(null);
          setForm(emptyForm);
          if (page !== 0) setPage(0);
          await reload();
          return;
        }

        let createdTruck: any;
        if (hasExistingTruckSelection) {
          const selectedTruckId = form.existingTruckId;
          if (!selectedTruckId) throw new Error('Caminhão existente não informado.');
          const selectedTruck = await getTruck(selectedTruckId);
          const selectedTruckCurrentFleetId =
            (selectedTruck as any)?.fleetId ??
            (selectedTruck as any)?.fleet_id ??
            (selectedTruck as any)?.frotaId ??
            (selectedTruck as any)?.frota_id ??
            undefined;
          const fleetIdToSync = fleetId ?? selectedTruckCurrentFleetId;
          const selectedDriver = drivers.find((d) => d.id === form.collaboratorId);
          const selectedDriverName = selectedDriver?.name?.trim() || undefined;

          await updateTruck(selectedTruckId, {
            collaboratorId: form.collaboratorId || undefined,
            driverId: form.collaboratorId || undefined,
            driverUserId: form.collaboratorId || undefined,
            motoristaId: form.collaboratorId || undefined,
            collaboratorName: selectedDriverName,
            driverName: selectedDriverName,
            motoristaNome: selectedDriverName,
            fleetId: fleetIdToSync,
            fleet_id: fleetIdToSync,
            frotaId: fleetIdToSync,
            frota_id: fleetIdToSync
          });

          createdTruck = await getTruck(selectedTruckId);
        } else {
          const truckPayload = {
            fleetId,
            fleet_id: fleetId,
            frotaId: fleetId,
            frota_id: fleetId,
            placa: normalizedTruckPlate,
            modelo: normalizedTruckModel,
            status: form.status || 'active',
            statusReason: truckNeedsStatusReason ? noteTrim : undefined,
            driverUserId: form.collaboratorId,
            documentFile: form.documentFile || undefined,
            documentStatus: form.documentStatus || undefined,
            documentNumber: form.documentNumber,
            documentIssueDate: form.documentIssueDate,
            documentExpirationDate: form.documentExpirationDate,
            documentStatusReason: documentNeedsStatusReason ? form.documentStatusReason : undefined,
            description: form.documentDescription
          };
          console.log('[FROTA][DEBUG] vinculo frota->caminhao', {
            hasFleetData,
            createdFleetId: fleetId,
            truckPayloadFleetId: truckPayload.fleetId,
            truckPayloadFleetIdSnake: truckPayload.fleet_id,
            truckPayloadFrotaId: truckPayload.frotaId,
            truckPayloadFrotaIdSnake: truckPayload.frota_id
          });
          console.groupCollapsed('[FROTA][DEBUG] createTruck');
          console.log('payload', truckPayload);
          console.log('snapshot', toDebugSnapshot(truckPayload));
          console.groupEnd();
          const createdTruckResult = await createTruck(truckPayload);
          createdTruck = createdTruckResult.truck;
          console.log('[FROTA][DEBUG] createTruck response', createdTruck);
          if (createdTruckResult.truckDocumentId) {
            rollbackTasks.push(async () => {
              await deleteTruckDocument(createdTruckResult.truckDocumentId as string);
            });
          }
          rollbackTasks.push(async () => {
            if (createdTruck.id) await deleteTruck(createdTruck.id);
          });
        }

        if (hasTankData) {
          if (usesLinkedTanksInForm) {
            await syncLinkedTanksToServer(createdTruck.id, linkedTanksForSave, rollbackTasks);
          } else {
            const tankPayload = {
              truckId: createdTruck.id,
              name: form.tankName.trim() || 'Tanque',
              identifier: form.tankIdentifier.trim() || `TK-${Date.now()}`,
              capacityLiters: parseLitersValue(form.tankCapacityLiters) ?? totalCapacity,
              description: form.tankDescription.trim() || undefined,
              status: form.tankStatus.trim() || undefined,
              statusReason: form.tankStatus !== 'active' ? form.tankStatusReason.trim() || undefined : undefined
            };
            console.groupCollapsed('[FROTA][DEBUG] createTank');
            console.log('payload', tankPayload);
            console.log('snapshot', toDebugSnapshot(tankPayload));
            console.groupEnd();
            const tank = await createTank(tankPayload);
            console.log('[FROTA][DEBUG] createTank response', tank);
            rollbackTasks.push(async () => {
              if (tank.id) await deleteTank(tank.id);
            });

            const compartmentsToCreate = form.compartments.filter((c) => String(c.capacityLiters ?? '').trim());
            console.log('[FROTA][DEBUG] compartmentsToCreate', {
              tankId: tank.id,
              count: compartmentsToCreate.length,
              rows: compartmentsToCreate
            });
            const createdCompartmentsWithTruck = await Promise.all(
              compartmentsToCreate.map((c, idx) =>
                createCompartmentWithFallback({
                  tankId: tank.id,
                  index: idx,
                  capacityLiters: String(c.capacityLiters ?? ''),
                  fuelType: String(c.fuelType ?? '')
                })
              )
            );
            for (let i = createdCompartmentsWithTruck.length - 1; i >= 0; i -= 1) {
              const createdCompartment = createdCompartmentsWithTruck[i];
              rollbackTasks.push(async () => {
                if (createdCompartment.id) await deleteCompartment(createdCompartment.id);
              });
            }
          }
        }
        const tiresToCreate = form.tires.filter((t) =>
          [t.axleNumber, t.side, t.assemblyType, t.status, t.brand, t.model, t.size, t.serialNumber, t.code, t.statusReason, t.description].some((v) =>
            String(v ?? '').trim()
          )
        );

        const createdTires = await Promise.all(
          tiresToCreate.map(async (t) => {
            const tirePayload = {
              truckId: createdTruck.id,
              axleNumber: Number(t.axleNumber || 0),
              side: t.side as 'left' | 'right',
              assemblyType: t.assemblyType as 'single' | 'dual',
              dualPosition: t.assemblyType === 'dual' ? (t.dualPosition as 'inner' | 'outer') : undefined,
              status: t.status as 'installed' | 'stock' | 'maintenance' | 'inactive' | 'damaged' | 'discarded',
              brand: t.brand || undefined,
              model: t.model || undefined,
              size: t.size || undefined,
              serialNumber: t.serialNumber || undefined,
              code: t.code || undefined,
              statusReason: criticalTireStatuses.includes(t.status) ? t.statusReason || undefined : undefined,
              description: t.description || undefined
            };
            console.groupCollapsed('[FROTA][DEBUG] createFleetTire');
            console.log('payload', tirePayload);
            console.log('snapshot', toDebugSnapshot(tirePayload));
            console.groupEnd();
            return createFleetTire(tirePayload);
          })
        );
        for (let i = createdTires.length - 1; i >= 0; i -= 1) {
          const createdTire = createdTires[i];
          rollbackTasks.push(async () => {
            if (createdTire.id) await deleteFleetTire(createdTire.id);
          });
        }
        await processDriverDocuments();
        openSnackbar({ open: true, message: 'Cadastro completo da frota realizado com sucesso.', variant: 'alert', alert: { color: 'success' } } as any);
      }
      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadFleetOptions();
      await loadTruckOptions();
      if (page !== 0) setPage(0);
      await reload();
    } catch (err: any) {
      const backendMessageRaw = err?.response?.data?.message;
      const backendMessage = Array.isArray(backendMessageRaw)
        ? backendMessageRaw.join(' | ')
        : backendMessageRaw || err?.message || 'Falha ao salvar os dados.';
      const shouldRollback = !editingId && rollbackTasks.length > 0;

      if (shouldRollback) {
        await runRollback();
      }

      const clearMessage = shouldRollback
        ? `Nao foi possivel concluir o cadastro: ${backendMessage} Nenhum dado foi salvo (rollback executado).`
        : `Nao foi possivel concluir a operacao: ${backendMessage}`;

      openSnackbar({ open: true, message: clearMessage, variant: 'alert', alert: { color: 'error' } } as any);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const truckId = deleteTarget.id ?? deleteTarget.truckId ?? deleteTarget._id ?? deleteTarget.vehicleId ?? deleteTarget.caminhaoId;
    if (!truckId) return;
    try {
      setDeleting(true);
      await deleteTruck(String(truckId));
      openSnackbar({ open: true, message: 'Caminhão removido com sucesso.', variant: 'alert', alert: { color: 'success' } } as any);
      setDeleteOpen(false);
      setDeleteTarget(null);
      await reload();
    } catch (err: any) {
      openSnackbar({ open: true, message: err?.response?.data?.message || err?.message || 'Falha ao remover caminhão', variant: 'alert', alert: { color: 'error' } } as any);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteTruckDocument = async () => {
    const confirmed = window.confirm('Tem certeza que deseja remover o documento do caminhão?');
    if (!confirmed) return;

    const documentId = form.existingDocumentId?.trim();
    const clearTruckDocumentFields = () =>
      setForm((prev) => ({
        ...prev,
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
        existingDocumentSize: null
      }));

    if (!documentId) {
      clearTruckDocumentFields();
      return;
    }

    try {
      setSaving(true);
      await deleteTruckDocument(documentId);
      clearTruckDocumentFields();
      openSnackbar({ open: true, message: 'Documento do caminhão removido com sucesso.', variant: 'alert', alert: { color: 'success' } } as any);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || err?.message || 'Falha ao remover documento do caminhão.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDriverDocument = async (index: number) => {
    const target = form.driverDocuments[index];
    if (!target) return;

    const confirmed = window.confirm('Tem certeza que deseja remover o documento do motorista?');
    if (!confirmed) return;

    try {
      setSaving(true);
      if (target.existingId) {
        await deleteDriverDocument(target.existingId);
      }

      setForm((prev) => ({
        ...prev,
        driverDocuments: prev.driverDocuments.filter((_, i) => i !== index)
      }));

      openSnackbar({ open: true, message: 'Documento do motorista removido com sucesso.', variant: 'alert', alert: { color: 'success' } } as any);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || err?.message || 'Falha ao remover documento do motorista.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  return {
    canCreate,
    canUpdate,
    search,
    setSearch,
    page,
    setPage,
    limit,
    setLimit,
    items,
    total,
    loading,
    drivers,
    driversLoading,
    driverNameById,
    fleetNameById,
    formOpen,
    setFormOpen,
    viewOpen,
    setViewOpen,
    truckDocumentModalOpen,
    setTruckDocumentModalOpen,
    driverDocumentModalOpen,
    setDriverDocumentModalOpen,
    saving,
    creatingTruck,
    editingId,
    form,
    setForm,
    fleetOptions,
    truckOptions,
    tankPickOptions,
    tirePickOptions,
    deleteOpen,
    setDeleteOpen,
    deleteTarget,
    setDeleteTarget,
    deleting,
    handleOpenCreate,
    handleOpenView,
    handleOpenEdit,
    handleSave,
    handleQuickTruckCreated,
    handleQuickTankAppended,
    handleQuickTireAppended,
    handleAddExistingTank,
    handleAddExistingTire,
    handleDelete,
    handleDeleteTruckDocument,
    handleDeleteDriverDocument,
    loadTruckOptions,
    loadDrivers,
    refreshFleetLists
  };
}

