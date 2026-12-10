import { useCallback, useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { openSnackbar } from 'api/snackbar';
import Permission from 'components/Permission';
import { usePermission } from 'hooks/usePermission';
import { mockOrders } from 'mocks/logisticsLinkedMock';
import LogisticsOrderDetailDialogSection from 'sections/logisticsOrders/LogisticsOrderDetailDialogSection';
import LogisticsOrderEditDialogSection from 'sections/logisticsOrders/LogisticsOrderEditDialogSection';
import LogisticsOrdersListSection from 'sections/logisticsOrders/LogisticsOrdersListSection';
import { STATUS_TAB_API, type LogisticsStatusTabKey } from 'sections/logisticsOrders/logisticsOrderStatus';
import type { LogisticsOrder } from 'types/logisticsOrders';
import useDebounced from 'utils/useDebounced';

const logisticsOrdersReadRules = ['orders.read', 'fleet.logistics.read'];
const logisticsOrdersUpdateRules = ['orders.update', 'fleet.logistics.read'];

function normalizeStatusValue(value: string | null | undefined): string {
  return String(value ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-_]/g, ' ');
}

function matchesStatusTab(status: string | null | undefined, tab: LogisticsStatusTabKey): boolean {
  if (tab === 'all') return true;
  const normalized = normalizeStatusValue(status);
  if (tab === 'pending') return normalized === 'pending' || normalized === 'pendente';
  if (tab === 'processing')
    return (
      normalized === 'processing' ||
      normalized === 'processando' ||
      normalized === 'in progress' ||
      normalized === 'in route' ||
      normalized === 'on route' ||
      normalized === 'em rota'
    );
  if (tab === 'completed')
    return normalized === 'completed' || normalized === 'complete' || normalized === 'concluida' || normalized === 'entregue';
  if (tab === 'planned') return normalized === 'planned' || normalized === 'planejada';
  if (tab === 'delayed') return normalized === 'delayed' || normalized === 'atrasada';
  return false;
}

function normalizeStatusForSelect(status: string | null | undefined): string {
  const k = String(status ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-_]/g, ' ');
  if (k === 'pending' || k === 'pendente') return STATUS_TAB_API.pending;
  if (k === 'processing' || k === 'processando' || k === 'assigned' || k === 'in progress' || k === 'on route' || k === 'em rota')
    return STATUS_TAB_API.processing;
  if (k === 'completed' || k === 'complete' || k === 'completo' || k === 'concluida' || k === 'delivered' || k === 'entregue')
    return STATUS_TAB_API.completed;
  if (k === 'planned' || k === 'planejada') return STATUS_TAB_API.planned;
  if (k === 'delayed' || k === 'atrasada') return STATUS_TAB_API.delayed;
  return STATUS_TAB_API.pending;
}

export default function LogisticsOrdersPage() {
  const canRead = usePermission(logisticsOrdersReadRules);
  const canUpdate = usePermission(logisticsOrdersUpdateRules);

  const [items, setItems] = useState<LogisticsOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounced(search, 400);
  const [statusTab, setStatusTab] = useState<LogisticsStatusTabKey>('all');
  const [deliveryDate, setDeliveryDate] = useState('');

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailOrder, setDetailOrder] = useState<LogisticsOrder | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editTarget, setEditTarget] = useState<LogisticsOrder | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState(STATUS_TAB_API.pending);
  const [mockList, setMockList] = useState<LogisticsOrder[]>(mockOrders);

  const refresh = useCallback(async () => {
    if (!canRead) return;
    setLoading(true);
    try {
      const term = debouncedSearch.trim().toLowerCase();
      const filtered = mockList.filter((order) => {
        const statusOk = matchesStatusTab(order.status as string, statusTab);
        const dateValue = String((order.negotiation as any)?.payload?.deliveryDate ?? '');
        const dateOk = deliveryDate.trim() ? dateValue.includes(deliveryDate.trim()) : true;
        const searchBlob = `${order.id} ${order.name ?? ''} ${order.description ?? ''} ${(order.negotiation as any)?.company?.nomeFantasia ?? ''}`.toLowerCase();
        const searchOk = term ? searchBlob.includes(term) : true;
        return statusOk && dateOk && searchOk;
      });
      const start = page * limit;
      const end = start + limit;
      setItems(filtered.slice(start, end));
      setTotal(filtered.length);
    } finally {
      setLoading(false);
    }
  }, [canRead, page, limit, debouncedSearch, deliveryDate, mockList, statusTab]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const openDetail = async (id: string) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailOrder(null);
    try {
      const row = mockList.find((order) => order.id === id) ?? null;
      setDetailOrder(row);
    } finally {
      setDetailLoading(false);
    }
  };

  const openEdit = (order: LogisticsOrder) => {
    setEditTarget(order);
    setEditName(String(order.name ?? ''));
    setEditDescription(String(order.description ?? ''));
    setEditStatus(normalizeStatusForSelect(order.status as string));
    setEditOpen(true);
  };

  const submitEdit = async () => {
    if (!editTarget?.id) return;
    setEditSaving(true);
    try {
      setMockList((prev) =>
        prev.map((order) =>
          order.id === editTarget.id
            ? {
                ...order,
                name: editName.trim() || order.name,
                description: editDescription.trim() || order.description,
                status: editStatus
              }
            : order
        )
      );
      openSnackbar({ open: true, variant: 'alert', alert: { color: 'success' }, message: 'Pedido atualizado.' } as any);
      setEditOpen(false);
      setEditTarget(null);
      await refresh();
    } finally {
      setEditSaving(false);
    }
  };

  return (
    <Permission
      rule={logisticsOrdersReadRules}
      fallback={
        <Box sx={{ p: 2 }}>
          <Typography>Você não tem permissão para visualizar pedidos de logística.</Typography>
        </Box>
      }
    >
      <Box>
        <LogisticsOrdersListSection
          loading={loading}
          items={items}
          total={total}
          page={page}
          limit={limit}
          search={search}
          onSearchChange={setSearch}
          statusTab={statusTab}
          onStatusTabChange={(key) => {
            setStatusTab(key);
            setPage(0);
          }}
          deliveryDate={deliveryDate}
          onDeliveryDateChange={(v) => {
            setDeliveryDate(v);
            setPage(0);
          }}
          onPageChange={(p) => setPage(p)}
          onRowsPerPageChange={(rows) => {
            setLimit(rows);
            setPage(0);
          }}
          onRefresh={() => void refresh()}
          onView={(id) => void openDetail(id)}
          onEdit={openEdit}
          canUpdate={canUpdate}
        />

        <LogisticsOrderDetailDialogSection
          open={detailOpen}
          loading={detailLoading}
          order={detailOrder}
          onClose={() => {
            setDetailOpen(false);
            setDetailOrder(null);
          }}
        />

        <LogisticsOrderEditDialogSection
          open={editOpen}
          saving={editSaving}
          order={editTarget}
          name={editName}
          description={editDescription}
          status={editStatus}
          onNameChange={setEditName}
          onDescriptionChange={setEditDescription}
          onStatusChange={setEditStatus}
          onClose={() => {
            if (editSaving) return;
            setEditOpen(false);
            setEditTarget(null);
          }}
          onSubmit={() => void submitEdit()}
        />
      </Box>
    </Permission>
  );
}
