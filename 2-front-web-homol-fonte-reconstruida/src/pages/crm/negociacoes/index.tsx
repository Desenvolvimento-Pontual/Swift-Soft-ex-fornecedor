import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import TablePagination from '@mui/material/TablePagination';
import { useTheme } from '@mui/material/styles';

import FundProjectionScreenOutlined from '@ant-design/icons/FundProjectionScreenOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import HistoryOutlined from '@ant-design/icons/HistoryOutlined';
import MoreOutlined from '@ant-design/icons/MoreOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import CloseCircleOutlined from '@ant-design/icons/CloseCircleOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';

import {
  listNegotiations,
  updateNegotiation,
  deleteNegotiation,
  getNegotiationHistory,
  getNegotiationMarketIndicatorSnapshots,
  type Negotiation,
  type NegotiationHistoryItem
} from 'api/negotiations';
import { listFunnels, type Funnel } from 'api/funnels';
import { listStages, type Stage } from 'api/stages';
import { openSnackbar } from 'api/snackbar';
import NegotiationFormDialog from 'sections/crm/NegotiationFormDialog';
import Permission from 'components/Permission';
import { CRM_ORDERS_READ_RULES, CRM_ORDERS_WRITE_RULES } from 'constants/crmPermissions';
import { NEGOTIATION_STAGES } from 'constants/negotiationStages';
import { usePermission } from 'hooks/usePermission';
import useDebounced from 'utils/useDebounced';
import { captureMarketSnapshot, NEGOTIATION_SNAPSHOT_ASSET_CODES, type MarketSnapshot } from 'utils/marketSnapshot';
import { formatDateOnlyBR } from 'utils/date';
import {
  formatCurrencyBR,
  formatQuantityBR,
  resolveNegotiationQuantity,
  resolveNegotiationStageFromSources,
  resolveNegotiationStageLabel,
  resolveNegotiationTotalValue
} from 'utils/negotiationMetrics';
import {
  formatNegotiationStatusLabel,
  isNegotiationCancelledStatus,
  isNegotiationConcludedStatus,
  isNegotiationFinishedStatus
} from 'utils/negotiationStatus';

/** 6 etapas padrão do Kanban (fallback), quando não há etapas configuradas no funil. */
const DEFAULT_KANBAN_STAGES = [
  { ...NEGOTIATION_STAGES[0], color: '#52c41a' },
  { ...NEGOTIATION_STAGES[1], color: '#faad14' },
  { ...NEGOTIATION_STAGES[2], color: '#faad14' },
  { ...NEGOTIATION_STAGES[3], color: '#52c41a' },
  { ...NEGOTIATION_STAGES[4], color: '#1890ff' },
  { ...NEGOTIATION_STAGES[5], color: '#52c41a' }
] as const;

/** Normaliza o stage da API para uma das chaves do Kanban (para agrupar na coluna). */
function normalizeStageToKey(stage: unknown): string {
  const label = resolveNegotiationStageLabel(stage);
  if (!label) return DEFAULT_KANBAN_STAGES[0].key;
  const s = label.toLowerCase().trim();
  if (s.includes('etapa 1') || s.includes('contato') || s.includes('prospect')) return DEFAULT_KANBAN_STAGES[0].key;
  if (s.includes('etapa 2') || s.includes('abordagem') || s.includes('agendamento') || s.includes('visita')) return DEFAULT_KANBAN_STAGES[1].key;
  if (s.includes('etapa 3') || s.includes('qualificação') || s.includes('levantamento') || s.includes('necessidade')) return DEFAULT_KANBAN_STAGES[2].key;
  if (s.includes('etapa 4') || s.includes('orçamento') || s.includes('orcamento')) return DEFAULT_KANBAN_STAGES[3].key;
  if (s.includes('etapa 5') || s.includes('follow') || s.includes('followup') || s.includes('acompanhamento')) return DEFAULT_KANBAN_STAGES[4].key;
  if (s.includes('etapa 6') || s.includes('fechamento') || s.includes('entrega')) return DEFAULT_KANBAN_STAGES[5].key;
  return DEFAULT_KANBAN_STAGES[0].key;
}

/** Extrai campos da negociação tanto na raiz quanto em payload (conforme retorno da API). */
function rowFields(n: Negotiation) {
  const p = n.payload && typeof n.payload === 'object' ? n.payload : {};
  const stageResolved = resolveNegotiationStageFromSources(
    n.stage,
    (n as any).etapa,
    (n as any).stageId,
    p.stage,
    p.etapa,
    (p as any).stageId
  );
  return {
    title:
      n.title ??
      (n as any).name ??
      p.title ??
      (p.name ? `Negociação ${p.name}` : undefined) ??
      `Negociação #${n.id}`,
    client:
      n.customerName ??
      (n as any).contactName ??
      (n as any).companyName ??
      p.contactName ??
      p.companyName ??
      p.customerName ??
      p.clientName,
    seller:
      n.sellerName ??
      (n as any).ownerName ??
      p.ownerName ??
      p.sellerName ??
      p.responsibleName,
    // Nome do funil ao qual a negociação pertence (se disponível)
    funnel:
      (n as any).pipeline ??
      (n as any).funnelName ??
      p.pipeline ??
      (p.funnelName as string | undefined) ??
      (n as any).funnelId ??
      (p.funnelId as string | undefined),
    stage: stageResolved.label,
    stageId: stageResolved.id,
    quantity: resolveNegotiationQuantity(n),
    totalValue: resolveNegotiationTotalValue(n),
    probability:
      typeof n.probability === 'number'
        ? n.probability
        : typeof (n as any).probability === 'number'
          ? (n as any).probability
          : typeof p.probability === 'number'
            ? p.probability
            : undefined,
    expectedCloseDate:
      n.expectedCloseDate ??
      (n as any).expectedCloseDate ??
      (n as any).closeDate ??
      p.expectedCloseDate ??
      p.closeDate ??
      p.dataFechamento,
    status:
      (n.status as string | undefined) ??
      ((n as any).status as string | undefined) ??
      (p.status as string | undefined),
    cancellationReason:
      (p.cancellationReason as string | undefined) ??
      ((n as any).cancellationReason as string | undefined),
    cancelledAt:
      (p.cancelledAt as string | undefined) ?? ((n as any).cancelledAt as string | undefined)
  };
}

function isCancelledStatus(raw?: string | null): boolean {
  return isNegotiationCancelledStatus(raw);
}

export default function NegotiationsPage() {
  const theme = useTheme();
  const { pathname } = useLocation();
  const canWriteNegotiations = usePermission([...CRM_ORDERS_WRITE_RULES]);
  const primary = theme.palette.primary.main;
  const currentTab = pathname.includes('/funis') ? '/crm/funis' : '/crm/negociacoes';

  const [items, setItems] = useState<Negotiation[]>([]);
  const [page, setPage] = useState(0); // zero-based
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Negotiation | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyTarget, setHistoryTarget] = useState<Negotiation | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyItems, setHistoryItems] = useState<NegotiationHistoryItem[]>([]);

  const [viewMode, setViewMode] = useState<'lista' | 'kanban' | 'finalizadas'>('lista');
  const [kanbanItems, setKanbanItems] = useState<Negotiation[]>([]);
  const [kanbanLoading, setKanbanLoading] = useState(false);
  const [searchKanban, setSearchKanban] = useState('');
  const [filterResponsavel, setFilterResponsavel] = useState('');
  const [filterFunil, setFilterFunil] = useState('');
  const [filterStatus, setFilterStatus] = useState('em-andamento');
  const [funnels, setFunnels] = useState<Funnel[]>([]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStageKey, setDragOverStageKey] = useState<string | null>(null);
  const [kanbanStages, setKanbanStages] = useState<
    { key: string; label: string; color: string; stageId?: string }[]
  >([]);
  const [usingFunnelStages, setUsingFunnelStages] = useState(false);

  // Valores debounced para evitar chamadas demais à API enquanto o usuário digita.
  const debouncedSearch = useDebounced(search, 400);
  const debouncedSearchKanban = useDebounced(searchKanban, 400);
  const [deleteTarget, setDeleteTarget] = useState<Negotiation | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Negotiation | null>(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [menuTarget, setMenuTarget] = useState<Negotiation | null>(null);
  const [finishedItems, setFinishedItems] = useState<Negotiation[]>([]);
  const [finishedLoading, setFinishedLoading] = useState(false);
  const [detailsTarget, setDetailsTarget] = useState<Negotiation | null>(null);
  const [detailsLoadingSnapshot, setDetailsLoadingSnapshot] = useState(false);
  const [detailsNowStartSnapshot, setDetailsNowStartSnapshot] = useState<MarketSnapshot | null>(null);
  const [detailsNowFinishSnapshot, setDetailsNowFinishSnapshot] = useState<MarketSnapshot | null>(null);

  const [latestMarketSnapshot, setLatestMarketSnapshot] = useState<MarketSnapshot | null>(null);

  const confirmCancelNegotiation = async () => {
    if (!cancelTarget) return;
    const reason = cancellationReason.trim();
    if (!reason) {
      openSnackbar({
        open: true,
        message: 'Informe o motivo do cancelamento.',
        variant: 'alert',
        alert: { color: 'warning' }
      } as any);
      return;
    }

    const target = cancelTarget;
    try {
      setCancelling(true);
      const finishSnapshot = latestMarketSnapshot ?? (await captureMarketSnapshot());
      await updateNegotiation(target.id, {
        status: 'cancelled',
        cancellationReason: reason,
        ...(finishSnapshot ? { marketSnapshotOnFinish: finishSnapshot } : {})
      });
      setKanbanItems((prev) => prev.filter((n) => n.id !== target.id));
      await loadFinished();
      setCancelTarget(null);
      setCancellationReason('');
      openSnackbar({
        open: true,
        message: 'Negociação marcada como cancelada.',
        variant: 'alert',
        alert: { color: 'success' }
      } as any);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao marcar como cancelada',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setCancelling(false);
    }
  };

  async function load() {
    try {
      setLoading(true);
      const res = await listNegotiations({
        page: page + 1,
        limit,
        search: debouncedSearch.trim() || undefined
      });
      let data = res.data ?? [];

      // Filtro adicional no cliente para garantir busca por cliente, vendedor ou título
      const term = search.trim().toLowerCase();
      if (term) {
        data = data.filter((n) => {
          const f = rowFields(n);
          const title = (f.title ?? '').toString().toLowerCase();
          const client = (f.client ?? '').toString().toLowerCase();
          const seller = (f.seller ?? '').toString().toLowerCase();
          return title.includes(term) || client.includes(term) || seller.includes(term);
        });
        setItems(data);
        setTotal(data.length);
      } else {
        setItems(data);
        setTotal(res.pagination.total);
      }
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao carregar negociações',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setLoading(false);
    }
  }

  // Mantém um snapshot "quase em tempo real" para usar quando concluir/cancelar.
  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      const snap = await captureMarketSnapshot();
      if (!cancelled && snap) setLatestMarketSnapshot(snap);
    }

    refresh();
    const id = window.setInterval(refresh, 25_000);

    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  async function loadFinished() {
    try {
      setFinishedLoading(true);
      const res = await listNegotiations({
        page: 1,
        limit: 500,
        search: debouncedSearch.trim() || undefined
      });
      let data = res.data ?? [];
      // Mantém apenas negociações concluídas/canceladas
      data = data.filter((n) => {
        const status =
          ((n as any).status as string | undefined) ??
          ((n.payload as any)?.status as string | undefined);
        return isFinishedStatus(status ?? null);
      });
      const term = debouncedSearch.trim().toLowerCase();
      if (term) {
        data = data.filter((n) => {
          const f = rowFields(n);
          const title = (f.title ?? '').toString().toLowerCase();
          const client = (f.client ?? '').toString().toLowerCase();
          const seller = (f.seller ?? '').toString().toLowerCase();
          return title.includes(term) || client.includes(term) || seller.includes(term);
        });
      }
      setFinishedItems(data);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao carregar negociações finalizadas',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setFinishedLoading(false);
    }
  }

function isFinishedStatus(raw?: string | null): boolean {
  return isNegotiationFinishedStatus(raw);
}

  // Sempre que página, tamanho ou texto de busca (debounced) mudarem na aba Lista, recarrega os dados.
  useEffect(() => {
    if (viewMode === 'lista') {
      load();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, debouncedSearch, viewMode]);

  // Aba "Negociações finalizadas"
  useEffect(() => {
    if (viewMode === 'finalizadas') {
      loadFinished();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, viewMode]);

  // Quando o texto de busca mudar, sempre volta para a primeira página.
  useEffect(() => {
    setPage(0);
  }, [search]);

  // Ao abrir "Detalhes", busca snapshots gravados se a listagem/kanban não trouxer.
  useEffect(() => {
    let cancelled = false;
    async function maybeLoadMissingSnapshot() {
      if (!detailsTarget?.id) return;

      setDetailsNowStartSnapshot(null);
      setDetailsNowFinishSnapshot(null);

      const rawStatus =
        ((detailsTarget as any).status as string | undefined) ??
        ((detailsTarget as any).payload as any)?.status as string | undefined;
      const showFinish = isFinishedStatus(rawStatus ?? null);

      const start = (detailsTarget as any).marketSnapshotOnStart as MarketSnapshot | undefined;
      const finish = (detailsTarget as any).marketSnapshotOnFinish as MarketSnapshot | undefined;

      const hasStart = Boolean(start?.capturedAt);
      const hasFinish = Boolean(finish?.capturedAt);

      const startMissing = !hasStart;
      const finishMissing = showFinish && !hasFinish;

      if (!startMissing && !finishMissing) return;

      setDetailsLoadingSnapshot(true);
      try {
        const snapshots = await getNegotiationMarketIndicatorSnapshots(detailsTarget.id);
        if (cancelled) return;

        const start2 = snapshots.marketSnapshotOnStart;
        const finish2 = snapshots.marketSnapshotOnFinish;

        if (start2 || finish2) {
          setDetailsTarget((prev) =>
            prev
              ? {
                  ...prev,
                  ...(start2 ? { marketSnapshotOnStart: start2 } : {}),
                  ...(finish2 ? { marketSnapshotOnFinish: finish2 } : {})
                }
              : prev
          );
        }

        if (finishMissing && !finish2) {
          setDetailsNowFinishSnapshot(latestMarketSnapshot ?? (await captureMarketSnapshot()));
        }
      } catch {
        if (cancelled) return;
        if (finishMissing) setDetailsNowFinishSnapshot(latestMarketSnapshot ?? (await captureMarketSnapshot()));
      } finally {
        if (!cancelled) setDetailsLoadingSnapshot(false);
      }
    }

    maybeLoadMissingSnapshot();
    return () => {
      cancelled = true;
    };
  }, [detailsTarget?.id]);

  const loadFunnels = async () => {
    try {
      const res = await listFunnels();
      const list = res.data ?? [];
      setFunnels(list);
      // Se existir apenas um funil e nenhum estiver selecionado, seleciona-o automaticamente
      if (viewMode === 'kanban' && (!filterFunil || filterFunil === 'todos') && list.length === 1) {
        setFilterFunil(list[0].id);
      }
    } catch {
      setFunnels([]);
    }
  };

  // Carrega as etapas do funil selecionado para montar as colunas do Kanban.
  const loadKanbanStages = async () => {
    // Sem funil específico: não mostra etapas nem cards.
    if (!filterFunil || filterFunil === 'todos') {
      setKanbanStages([]);
      setUsingFunnelStages(false);
      setKanbanItems([]);
      return;
    }
    try {
      const res = await listStages({ funnelId: filterFunil, limit: 200, page: 1 });
      const stages = (res.data ?? []) as Stage[];
      if (!stages.length) {
        setKanbanStages([]);
        setUsingFunnelStages(false);
        setKanbanItems([]);
        return;
      }
      stages.sort((a, b) => {
        const ao = typeof a.order === 'number' ? a.order : 9999;
        const bo = typeof b.order === 'number' ? b.order : 9999;
        return ao - bo;
      });
      const palette = ['#52c41a', '#faad14', '#13c2c2', '#1890ff', '#722ed1', '#eb2f96'];
      const mapped = stages.map((s, idx) => {
        const label = (s as Stage & { displayLabel?: string }).displayLabel ?? s.name ?? s.id;
        return {
          key: label,
          label,
          color: palette[idx % palette.length],
          stageId: s.id
        };
      });
      setKanbanStages(mapped);
      setUsingFunnelStages(true);
    } catch (err: any) {
      setKanbanStages([]);
      setUsingFunnelStages(false);
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao carregar etapas do funil',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    }
  };

  const loadKanban = async () => {
    try {
      setKanbanLoading(true);
      const res = await listNegotiations({
        page: 1,
        limit: 500,
        search: debouncedSearchKanban.trim() || undefined,
        status: filterStatus === 'todos' ? undefined : filterStatus
      });
      let data = res.data ?? [];
      // Sem funil selecionado, não exibe cards (mantém lista vazia).
      if (!filterFunil || filterFunil === 'todos') {
        setKanbanItems([]);
        return;
      }
      data = data.filter(
        (n) =>
          (n as any).pipeline === filterFunil ||
          (n as any).funnelId === filterFunil ||
          (n?.payload && (n.payload as any).funnelId === filterFunil)
      );
      if (filterResponsavel) {
        data = data.filter((n) => rowFields(n).seller === filterResponsavel);
      }

      // Sempre remover negociações finalizadas do Kanban
      data = data.filter((n) => {
        const status =
          ((n as any).status as string | undefined) ??
          ((n.payload as any)?.status as string | undefined);
        return !isFinishedStatus(status ?? null);
      });

      // Filtro adicional no cliente para garantir busca por título, cliente ou vendedor no Kanban
      const term = debouncedSearchKanban.trim().toLowerCase();
      if (term) {
        data = data.filter((n) => {
          const f = rowFields(n);
          const title = (f.title ?? '').toString().toLowerCase();
          const client = (f.client ?? '').toString().toLowerCase();
          const seller = (f.seller ?? '').toString().toLowerCase();
          return title.includes(term) || client.includes(term) || seller.includes(term);
        });
      }

      setKanbanItems(data);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao carregar negociações',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setKanbanLoading(false);
    }
  };

  useEffect(() => {
    if (viewMode === 'kanban') {
      loadFunnels();
      loadKanbanStages();
    }
  }, [viewMode]);

  useEffect(() => {
    if (viewMode === 'kanban') {
      loadKanban();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, debouncedSearchKanban, filterResponsavel, filterFunil, filterStatus]);

  // Recarrega apenas as etapas (colunas) quando o funil muda.
  useEffect(() => {
    if (viewMode === 'kanban') {
      loadKanbanStages();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterFunil]);

  const getNegotiationsByStage = (stageKey: string, stageId?: string): Negotiation[] => {
    return kanbanItems.filter((n) => {
      const f = rowFields(n);
      const stageVal = (f.stage ?? '').trim().toLowerCase();
      if (usingFunnelStages) {
        const keyMatch = stageVal === stageKey.toLowerCase();
        const idMatch = Boolean(stageId && f.stageId && f.stageId === stageId);
        return keyMatch || idMatch;
      }
      return normalizeStageToKey(f.stage) === stageKey;
    });
  };

  const handleKanbanDrop = async (targetStageKey: string, event: React.DragEvent) => {
    event.preventDefault();
    if (!canWriteNegotiations) return;
    const id = event.dataTransfer?.getData('text/plain');
    if (!id) return;

    const targetStage = kanbanStages.find((s) => s.key === targetStageKey);
    if (!targetStage) return;

    const neg = kanbanItems.find((n) => n.id === id);
    if (!neg) return;

    const f = rowFields(neg);
    if (usingFunnelStages) {
      const alreadyThere =
        (f.stage ?? '').trim().toLowerCase() === targetStage.label.toLowerCase() ||
        Boolean(targetStage.stageId && f.stageId && f.stageId === targetStage.stageId);
      if (alreadyThere) {
        setDraggingId(null);
        setDragOverStageKey(null);
        return;
      }
    } else {
      const currentKey = normalizeStageToKey(f.stage);
      if (currentKey === targetStageKey) {
        setDraggingId(null);
        setDragOverStageKey(null);
        return;
      }
    }

    try {
      await updateNegotiation(id, { stage: targetStage.label });
      setKanbanItems((prev) =>
        prev.map((n) => (n.id === id ? { ...n, stage: targetStage.label } : n))
      );
      openSnackbar({
        open: true,
        message: 'Etapa atualizada.',
        variant: 'alert',
        alert: { color: 'success' }
      } as any);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao atualizar etapa',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    }
    setDraggingId(null);
    setDragOverStageKey(null);
  };

  const uniqueSellers = Array.from(
    new Set(kanbanItems.map((n) => rowFields(n).seller).filter(Boolean))
  ) as string[];

  const paperSx = {
    p: 2,
    borderRadius: 2,
    background: theme.palette.mode === 'dark' ? 'rgba(50, 50, 55, 0.85)' : 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(12px)',
    border: `1px solid ${theme.palette.divider}`,
    boxShadow: theme.palette.mode === 'dark' ? '0 2px 12px rgba(0,0,0,0.4)' : '0 2px 12px rgba(0,0,0,0.08)'
  };

  const handleSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setPage(0);
    }
  };

  const handleDelete = (n: Negotiation) => {
    setDeleteTarget(n);
  };

  const openHistory = async (n: Negotiation) => {
    setHistoryTarget(n);
    setHistoryOpen(true);
    setHistoryLoading(true);
    setHistoryItems([]);
    try {
      const res = await getNegotiationHistory(n.id);
      setHistoryItems(res.data || []);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao carregar histórico da negociação',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <Box>
      <Box id="crm-tour-negociacoes-header" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        <FundProjectionScreenOutlined style={{ color: primary, fontSize: 26 }} />
        <Box>
          <Typography variant="h4" fontWeight={600} color="text.primary">
            Negociações
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Acompanhe as oportunidades em negociação por cliente e vendedor.
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <Paper id="crm-tour-negociacoes-painel" elevation={0} sx={{ ...paperSx }}>
            <Tabs
              id="crm-tour-negociacoes-tabs"
              value={viewMode}
              onChange={(_, v) => setViewMode(v as 'lista' | 'kanban' | 'finalizadas')}
              sx={{ mb: 2, borderBottom: `1px solid ${theme.palette.divider}` }}
            >
              <Tab label="Negociações" value="lista" />
              <Tab label="Etapas" value="kanban" />
              <Tab label="Negociações finalizadas" value="finalizadas" />
            </Tabs>

            {viewMode === 'kanban' && (
              <Box sx={{ mb: 2, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
                <TextField
                  size="small"
                  placeholder="Buscar negociações..."
                  value={searchKanban}
                  onChange={(e) => setSearchKanban(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadKanban()}
                  sx={{ minWidth: 220 }}
                />
                <TextField
                  select
                  size="small"
                  label="Responsável"
                  value={filterResponsavel}
                  onChange={(e) => setFilterResponsavel(e.target.value)}
                  SelectProps={{ native: true }}
                  sx={{ minWidth: 180 }}
                >
                  <option value="">Todos</option>
                  {uniqueSellers.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </TextField>
                <TextField
                  select
                  size="small"
                  label="Selecione um Funil"
                  value={filterFunil}
                  onChange={(e) => setFilterFunil(e.target.value)}
                  SelectProps={{ native: true }}
                  sx={{ minWidth: 200 }}
                >
                  <option value="todos">Todos</option>
                  {funnels.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name ?? f.id}
                    </option>
                  ))}
                </TextField>
                <TextField
                  select
                  size="small"
                  label="Status"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  SelectProps={{ native: true }}
                  sx={{ minWidth: 160 }}
                >
                  <option value="em-andamento">Em Andamento</option>
                  <option value="fechado">Fechado</option>
                  <option value="todos">Todos</option>
                </TextField>
              </Box>
            )}

            {viewMode === 'kanban' && (
              <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 1, minHeight: 420 }}>
                {kanbanStages.map((col) => {
                  const columnItems = getNegotiationsByStage(col.key, col.stageId);
                  const isDragOver = dragOverStageKey === col.key;
                  return (
                    <Box
                      key={col.key}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverStageKey(col.key);
                      }}
                      onDragLeave={() => setDragOverStageKey((k) => (k === col.key ? null : k))}
                      onDrop={(e) => handleKanbanDrop(col.key, e)}
                      sx={{
                        flex: '0 0 280px',
                        borderRadius: 2,
                        bgcolor: isDragOver
                          ? theme.palette.mode === 'dark'
                            ? 'rgba(56, 97, 251, 0.12)'
                            : 'rgba(56, 97, 251, 0.08)'
                          : theme.palette.mode === 'dark'
                            ? 'rgba(35,35,40,0.9)'
                            : 'rgba(248,249,252,0.9)',
                        border: `1px solid ${isDragOver ? primary : theme.palette.divider}`,
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden'
                      }}
                    >
                      <Box
                        sx={{
                          px: 2,
                          py: 1.5,
                          borderBottom: `1px solid ${theme.palette.divider}`,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1
                        }}
                      >
                        <Box
                          sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: col.color }}
                        />
                        <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ flex: 1 }}>
                          {col.label}
                        </Typography>
                        <Chip
                          size="small"
                          label={columnItems.length}
                          sx={{ bgcolor: `${col.color}25`, color: col.color, fontWeight: 600 }}
                        />
                      </Box>
                      <Box
                        sx={{
                          p: 1.5,
                          flex: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 1,
                          overflowY: 'auto'
                        }}
                      >
                        {kanbanLoading && (
                          <Typography variant="body2" color="text.secondary">
                            Carregando...
                          </Typography>
                        )}
                        {!kanbanLoading && columnItems.length === 0 && (
                          <Typography variant="body2" color="text.secondary">
                            Nenhuma negociação
                          </Typography>
                        )}
                        {!kanbanLoading &&
                          columnItems.map((n) => {
                            const f = rowFields(n);
                            return (
                              <Paper
                                key={n.id}
                                variant="outlined"
                                draggable={canWriteNegotiations}
                                onDragStart={(e) => {
                                  if (!canWriteNegotiations) return;
                                  e.dataTransfer.setData('text/plain', n.id);
                                  setDraggingId(n.id);
                                }}
                                onDragEnd={() => {
                                  setDraggingId(null);
                                  setDragOverStageKey(null);
                                }}
                                sx={{
                                  p: 1.25,
                                  borderRadius: 1.5,
                                  borderColor: theme.palette.divider,
                                  cursor: canWriteNegotiations ? 'grab' : 'default',
                                  opacity: draggingId === n.id ? 0.7 : 1
                                }}
                              >
                                <Typography variant="body2" fontWeight={600} noWrap>
                                  {f.title}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" display="block" noWrap>
                                  {f.client ?? '—'}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" display="block" noWrap>
                                  {f.seller ?? '—'}
                                </Typography>
                                {typeof f.totalValue === 'number' && (
                                  <Typography variant="caption" color="text.secondary" display="block">
                                    {formatCurrencyBR(f.totalValue)}
                                  </Typography>
                                )}
                                {typeof f.quantity === 'number' && (
                                  <Typography variant="caption" color="text.secondary" display="block">
                                    {formatQuantityBR(f.quantity)} L
                                  </Typography>
                                )}
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5, mt: 0.5 }}>
                                  <Tooltip title="Visualizar negociação">
                                    <IconButton
                                      size="small"
                                      onClick={() => {
                                        setDetailsTarget(n);
                                      }}
                                    >
                                      <EyeOutlined style={{ fontSize: 14 }} />
                                    </IconButton>
                                  </Tooltip>
                                  {canWriteNegotiations && (
                                    <Tooltip title="Mais ações">
                                      <IconButton
                                        size="small"
                                        onClick={(e) => {
                                          setMenuTarget(n);
                                          setMenuAnchorEl(e.currentTarget);
                                        }}
                                      >
                                        <MoreOutlined style={{ fontSize: 14 }} />
                                      </IconButton>
                                    </Tooltip>
                                  )}
                                </Box>
                              </Paper>
                            );
                          })}
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            )}

            {viewMode === 'lista' && (
            <>
            <Box
              sx={{
                mb: 2,
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { sm: 'center' },
                justifyContent: 'space-between',
                gap: 2
              }}
            >
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                <TextField
                  size="small"
                  placeholder="Buscar por cliente, vendedor ou título..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleSearchKey}
                  InputProps={{
                    startAdornment: <SearchOutlined style={{ fontSize: 18, color: theme.palette.text.secondary, marginRight: 8 }} />
                  }}
                  sx={{ minWidth: { xs: '100%', sm: 320 } }}
                />
                <Chip
                  size="small"
                  label={loading ? 'Carregando…' : `${total} negociação${total === 1 ? '' : 'es'}`}
                  sx={{ bgcolor: `${primary}15`, color: primary, fontWeight: 600 }}
                />
              </Box>

              <Permission rule={[...CRM_ORDERS_WRITE_RULES]}>
                <Button
                  variant="contained"
                  startIcon={<PlusOutlined />}
                  onClick={() => setFormOpen(true)}
                >
                  Nova negociação
                </Button>
              </Permission>
            </Box>

            <TableContainer>
              <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Negociações</TableCell>
                  <TableCell>Clientes</TableCell>
                  <TableCell>Vendedores</TableCell>
                  <TableCell>Funil</TableCell>
                  <TableCell>Etapas</TableCell>
                  <TableCell>Valores</TableCell>
                  <TableCell>Fechamentos esperados</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
                <TableBody>
                  {items.length === 0 && !loading && (
                    <TableRow>
                      <TableCell colSpan={8}>
                        <Typography variant="body2" color="text.secondary">
                          Nenhuma negociação encontrada.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                  {items.map((n) => {
                    const f = rowFields(n);
                    return (
                      <TableRow key={n.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {f.title}
                          </Typography>
                        </TableCell>
                        <TableCell>{f.client ?? '—'}</TableCell>
                        <TableCell>{f.seller ?? '—'}</TableCell>
                        <TableCell>{f.funnel ?? '—'}</TableCell>
                        <TableCell>
                          {f.stage ? (
                            <Chip
                              size="small"
                              label={f.stage}
                              sx={{ bgcolor: `${primary}15`, color: primary, fontWeight: 600 }}
                            />
                          ) : (
                            '—'
                          )}
                        </TableCell>
                        <TableCell>
                          {typeof f.totalValue === 'number' ? formatCurrencyBR(f.totalValue) : '—'}
                          {typeof f.quantity === 'number' && (
                            <Typography variant="caption" color="text.secondary" display="block">
                              {formatQuantityBR(f.quantity)} L
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          {f.expectedCloseDate
                            ? formatDateOnlyBR(f.expectedCloseDate)
                            : '—'}
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Visualizar negociação">
                            <IconButton size="small" onClick={() => setDetailsTarget(n)}>
                              <EyeOutlined style={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                          <Permission rule={[...CRM_ORDERS_READ_RULES]}>
                            <Tooltip title="Histórico da negociação">
                              <IconButton size="small" onClick={() => openHistory(n)}>
                                <HistoryOutlined style={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          </Permission>
                          <Permission rule={[...CRM_ORDERS_WRITE_RULES]}>
                            <Tooltip title="Editar negociação">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setEditing(n);
                                  setFormOpen(true);
                                }}
                              >
                                <EditOutlined style={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          </Permission>
                          <Permission rule={[...CRM_ORDERS_WRITE_RULES]}>
                            <Tooltip title="Excluir negociação">
                              <IconButton size="small" onClick={() => handleDelete(n)}>
                                <DeleteOutlined style={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          </Permission>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
                component="div"
                count={total}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={limit}
                onRowsPerPageChange={(e) => {
                  setLimit(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                rowsPerPageOptions={[5, 10, 20, 50]}
              />
            </>
            )}

            {viewMode === 'finalizadas' && (
              <>
                <Box
                  sx={{
                    mb: 2,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 2
                  }}
                >
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                    <TextField
                      size="small"
                      placeholder="Buscar por cliente, vendedor ou título..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={handleSearchKey}
                      InputProps={{
                        startAdornment: (
                          <SearchOutlined
                            style={{
                              fontSize: 18,
                              color: theme.palette.text.secondary,
                              marginRight: 8
                            }}
                          />
                        )
                      }}
                      sx={{ minWidth: { xs: '100%', sm: 320 } }}
                    />
                    <Chip
                      size="small"
                      label={
                        finishedLoading
                          ? 'Carregando…'
                          : `${finishedItems.length} negociação${
                              finishedItems.length === 1 ? '' : 'es'
                            } finalizada${
                              finishedItems.length === 1 ? '' : 's'
                            }`
                      }
                      sx={{ bgcolor: `${primary}15`, color: primary, fontWeight: 600 }}
                    />
                  </Box>
                </Box>

                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Negociações</TableCell>
                        <TableCell>Clientes</TableCell>
                        <TableCell>Vendedores</TableCell>
                        <TableCell>Funil</TableCell>
                        <TableCell>Etapa</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Fechamento</TableCell>
                        <TableCell>Detalhes</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {finishedItems.length === 0 && !finishedLoading && (
                        <TableRow>
                          <TableCell colSpan={8}>
                            <Typography variant="body2" color="text.secondary">
                              Nenhuma negociação finalizada encontrada.
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                      {finishedItems.map((n) => {
                        const f = rowFields(n);
                        const rawStatus =
                          ((n as any).status as string | undefined) ??
                          ((n.payload as any)?.status as string | undefined);
                        const statusLabel = formatNegotiationStatusLabel(rawStatus);
                        const isConcluded = isNegotiationConcludedStatus(rawStatus);
                        const isCancelled = isNegotiationCancelledStatus(rawStatus);
                        return (
                          <TableRow key={n.id} hover>
                            <TableCell>
                              <Typography variant="body2" fontWeight={600}>
                                {f.title}
                              </Typography>
                            </TableCell>
                            <TableCell>{f.client ?? '—'}</TableCell>
                            <TableCell>{f.seller ?? '—'}</TableCell>
                            <TableCell>{f.funnel ?? '—'}</TableCell>
                            <TableCell>{f.stage ?? '—'}</TableCell>
                            <TableCell>
                              {rawStatus ? (
                                <Chip
                                  size="small"
                                  label={statusLabel}
                                  sx={{
                                    fontWeight: 600,
                                    bgcolor: isConcluded
                                      ? 'rgba(82, 196, 26, 0.12)'
                                      : isCancelled
                                        ? 'rgba(250, 84, 28, 0.12)'
                                        : `${primary}15`,
                                    color: isConcluded
                                      ? 'success.main'
                                      : isCancelled
                                        ? 'error.main'
                                        : primary
                                  }}
                                />
                              ) : (
                                '—'
                              )}
                            </TableCell>
                            <TableCell>
                              {f.expectedCloseDate
                                ? formatDateOnlyBR(f.expectedCloseDate)
                                : '—'}
                            </TableCell>
                            <TableCell align="center">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setDetailsTarget(n);
                                }}
                              >
                                <EyeOutlined style={{ fontSize: 18 }} />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>

      <NegotiationFormDialog
        open={formOpen}
        mode={editing ? 'edit' : 'create'}
        negotiation={editing || undefined}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onCreated={(data) => {
          setPage(0);
          load();
          if (viewMode === 'kanban') {
            if (data) setKanbanItems((prev) => [...prev.filter((n) => n.id !== data.id), data]);
            loadKanban();
          }
        }}
        onUpdated={(data) => {
          load();
          if (viewMode === 'kanban') {
            if (data) setKanbanItems((prev) => prev.map((n) => (n.id === data.id ? { ...data } : n)));
            loadKanban();
          }
        }}
      />
      {canWriteNegotiations && (
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl && menuTarget)}
        onClose={() => {
          setMenuAnchorEl(null);
          setMenuTarget(null);
        }}
      >
        <MenuItem
          onClick={async () => {
            if (!menuTarget) return;
            const target = menuTarget;
            setMenuAnchorEl(null);
            setMenuTarget(null);
            try {
              const finishSnapshot = latestMarketSnapshot ?? (await captureMarketSnapshot());
              const res = await updateNegotiation(target.id, {
                status: 'fechado',
                ...(finishSnapshot ? { marketSnapshotOnFinish: finishSnapshot } : {})
              });
              const updated = res?.data ?? { ...target, status: 'fechado' };
              // Remove do Kanban imediatamente
              setKanbanItems((prev) => prev.filter((n) => n.id !== target.id));
              // Atualiza lista de finalizadas
              await loadFinished();
              openSnackbar({
                open: true,
                message: 'Negociação marcada como concluída.',
                variant: 'alert',
                alert: { color: 'success' }
              } as any);
            } catch (err: any) {
              openSnackbar({
                open: true,
                message: err?.response?.data?.message || 'Falha ao marcar como concluída',
                variant: 'alert',
                alert: { color: 'error' }
              } as any);
            }
          }}
        >
          <ListItemIcon>
            <CheckCircleOutlined style={{ fontSize: 18, color: '#52c41a' }} />
          </ListItemIcon>
          Concluída
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (!menuTarget) return;
            setCancelTarget(menuTarget);
            setCancellationReason('');
            setMenuAnchorEl(null);
            setMenuTarget(null);
          }}
        >
          <ListItemIcon>
            <CloseCircleOutlined style={{ fontSize: 18, color: '#fa541c' }} />
          </ListItemIcon>
          Cancelada
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (menuTarget) {
              setDeleteTarget(menuTarget);
            }
            setMenuAnchorEl(null);
            setMenuTarget(null);
          }}
        >
          <ListItemIcon>
            <DeleteOutlined style={{ fontSize: 18, color: '#ff4d4f' }} />
          </ListItemIcon>
          Excluir
        </MenuItem>
      </Menu>
      )}
      <Dialog
        open={Boolean(cancelTarget)}
        onClose={() => {
          if (cancelling) return;
          setCancelTarget(null);
          setCancellationReason('');
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Cancelar negociação</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Informe o motivo do cancelamento de{' '}
            <strong>{cancelTarget ? rowFields(cancelTarget).title : ''}</strong>.
          </Typography>
          <TextField
            fullWidth
            label="Motivo do cancelamento"
            multiline
            minRows={3}
            value={cancellationReason}
            onChange={(e) => setCancellationReason(e.target.value)}
            placeholder="Ex.: Cliente desistiu por prazo de entrega"
            disabled={cancelling}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setCancelTarget(null);
              setCancellationReason('');
            }}
            disabled={cancelling}
          >
            Voltar
          </Button>
          <Button
            color="warning"
            variant="contained"
            disabled={cancelling || !cancellationReason.trim()}
            onClick={confirmCancelNegotiation}
          >
            Confirmar cancelamento
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Confirmar exclusão</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary">
            Deseja realmente excluir a negociação{' '}
            <strong>{deleteTarget ? rowFields(deleteTarget).title : ''}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Permission rule={[...CRM_ORDERS_WRITE_RULES]}>
          <Button
            color="error"
            variant="contained"
            onClick={async () => {
              if (!deleteTarget) return;
              const n = deleteTarget;
              setDeleteTarget(null);
              try {
                await deleteNegotiation(n.id);
                openSnackbar({
                  open: true,
                  message: 'Negociação excluída com sucesso!',
                  variant: 'alert',
                  alert: { color: 'success' }
                } as any);
                load();
              } catch (err: any) {
                openSnackbar({
                  open: true,
                  message: err?.response?.data?.message || 'Falha ao excluir negociação',
                  variant: 'alert',
                  alert: { color: 'error' }
                } as any);
              }
            }}
          >
            Excluir
          </Button>
          </Permission>
        </DialogActions>
      </Dialog>
      <Dialog
        open={historyOpen}
        onClose={() => {
          setHistoryOpen(false);
          setHistoryTarget(null);
          setHistoryItems([]);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Histórico da negociação
          {historyTarget && (
            <Typography variant="subtitle2" color="text.secondary">
              {rowFields(historyTarget).title}
            </Typography>
          )}
        </DialogTitle>
        <DialogContent dividers>
          {historyLoading && (
            <Typography variant="body2" color="text.secondary">
              Carregando histórico...
            </Typography>
          )}
          {!historyLoading && historyItems.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              Nenhuma alteração registrada para esta negociação.
            </Typography>
          )}
          {!historyLoading && historyItems.length > 0 && (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Ação</TableCell>
                  <TableCell>Usuário</TableCell>
                  <TableCell>Data / hora</TableCell>
                  <TableCell>Alterações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {historyItems.map((h) => {
                  const d = new Date(h.at);
                  const when = Number.isNaN(d.getTime()) ? h.at : d.toLocaleString('pt-BR');
                  const userLabel = h.userName || h.userEmail || h.userId || '—';
                  let actionLabel = 'Editado';
                  if (h.action === 'CREATE') actionLabel = 'Criado';
                  else if (h.action === 'DELETE') actionLabel = 'Deletado';

                  // Melhores tentativas para encontrar título antes/depois em diferentes formatos de payload
                  const beforeObj =
                    (h as any).before ||
                    (h as any).old ||
                    (h as any).previous ||
                    (h as any).payloadBefore ||
                    (h as any).payload_before;
                  const afterObj =
                    (h as any).after ||
                    (h as any).new ||
                    (h as any).current ||
                    (h as any).payloadAfter ||
                    (h as any).payload_after;

                  // 1) Casos simples: campos diretos em objetos before/after
                  let titleBefore: any =
                    beforeObj?.title ??
                    beforeObj?.name ??
                    (beforeObj?.payload && beforeObj.payload.title) ??
                    (beforeObj?.payload && beforeObj.payload.name) ??
                    (h as any).oldTitle ??
                    (h as any).previousTitle;

                  let titleAfter: any =
                    afterObj?.title ??
                    afterObj?.name ??
                    (afterObj?.payload && afterObj.payload.title) ??
                    (afterObj?.payload && afterObj.payload.name) ??
                    (h as any).newTitle ??
                    (h as any).currentTitle;

                  // 2) Formatos com lista de mudanças: h.changes / h.diffs / h.diff
                  const changes: any =
                    (h as any).changes || (h as any).diffs || (h as any).diff || (h as any).delta;

                  if (!titleBefore && !titleAfter && changes) {
                    if (Array.isArray(changes)) {
                      const titleChange =
                        changes.find(
                          (c: any) =>
                            c.field === 'title' ||
                            c.field === 'name' ||
                            c.key === 'title' ||
                            c.key === 'name' ||
                            c.property === 'title' ||
                            c.property === 'name'
                        ) || null;
                      if (titleChange) {
                        titleBefore =
                          titleChange.from ??
                          titleChange.old ??
                          titleChange.previous ??
                          titleChange.before;
                        titleAfter =
                          titleChange.to ?? titleChange.new ?? titleChange.current ?? titleChange.after;
                      }
                    } else if (typeof changes === 'object') {
                      const titleChange = changes.title || changes.name;
                      if (titleChange && typeof titleChange === 'object') {
                        titleBefore =
                          titleChange.from ??
                          titleChange.old ??
                          titleChange.previous ??
                          titleChange.before;
                        titleAfter =
                          titleChange.to ?? titleChange.new ?? titleChange.current ?? titleChange.after;
                      }
                    }
                  }

                  const hasTitleChange =
                    typeof titleBefore !== 'undefined' || typeof titleAfter !== 'undefined';

                  return (
                    <TableRow key={h.id}>
                      <TableCell>{actionLabel}</TableCell>
                      <TableCell>{userLabel}</TableCell>
                      <TableCell>{when}</TableCell>
                      <TableCell>
                        {hasTitleChange ? (
                          <Typography variant="caption" color="text.secondary">
                            <strong>Título:</strong>{' '}
                            {titleBefore ?? '—'} {' → '} {titleAfter ?? '—'}
                          </Typography>
                        ) : (
                          <Typography variant="caption" color="text.disabled">
                            —
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </DialogContent>
      </Dialog>
      {detailsTarget && (
        <Dialog
          open={Boolean(detailsTarget)}
          onClose={() => setDetailsTarget(null)}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle>Detalhes da negociação</DialogTitle>
          <DialogContent dividers>
            {(() => {
              const f = rowFields(detailsTarget);
              const startSnapshot = (detailsTarget as any).marketSnapshotOnStart as MarketSnapshot | undefined;
              const finishSnapshot = (detailsTarget as any).marketSnapshotOnFinish as MarketSnapshot | undefined;
              const hasStart = Boolean(startSnapshot?.capturedAt);
              const hasFinish = Boolean(finishSnapshot?.capturedAt);
              const startToShow = hasStart && startSnapshot ? startSnapshot : detailsNowStartSnapshot;
              const finishToShow = hasFinish && finishSnapshot ? finishSnapshot : detailsNowFinishSnapshot;
              const hasStartToShow = Boolean(startToShow?.capturedAt);
              const hasFinishToShow = Boolean(finishToShow?.capturedAt);
              const rawStatus =
                ((detailsTarget as any).status as string | undefined) ??
                ((detailsTarget.payload as any)?.status as string | undefined);
              const status = formatNegotiationStatusLabel(rawStatus);
              const showFinishSnapshot = isFinishedStatus(rawStatus ?? null);

              const formatCapturedAt = (iso?: string | null) => {
                if (!iso) return '—';
                const d = new Date(iso);
                if (Number.isNaN(d.getTime())) return '—';
                return d.toLocaleString('pt-BR');
              };

              const formatValue = (v: number | null | undefined) => {
                if (typeof v !== 'number') return '—';
                return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 6 });
              };

              return (
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
                  <Box sx={{ flex: 1, minWidth: 240, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {f.title}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Cliente:</strong> {f.client ?? '—'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Vendedor:</strong> {f.seller ?? '—'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Funil:</strong> {f.funnel ?? '—'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Etapa:</strong> {f.stage ?? '—'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Status:</strong> {status}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Valor total:</strong>{' '}
                      {typeof f.totalValue === 'number' ? formatCurrencyBR(f.totalValue) : '—'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Volume:</strong>{' '}
                      {typeof f.quantity === 'number' ? `${formatQuantityBR(f.quantity)} L` : '—'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Fechamento esperado:</strong>{' '}
                      {f.expectedCloseDate ? formatDateOnlyBR(f.expectedCloseDate) : '—'}
                    </Typography>
                    {isCancelledStatus(f.status) && (
                      <>
                        <Typography variant="body2">
                          <strong>Motivo do cancelamento:</strong> {f.cancellationReason?.trim() || '—'}
                        </Typography>
                        <Typography variant="body2">
                          <strong>Cancelada em:</strong>{' '}
                          {f.cancelledAt
                            ? new Date(f.cancelledAt).toLocaleString('pt-BR')
                            : '—'}
                        </Typography>
                      </>
                    )}
                  </Box>

                  <Box sx={{ flex: 1, minWidth: 320 }}>
                    {hasStartToShow || (showFinishSnapshot && hasFinishToShow) ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                              xs: '1fr',
                              sm: hasStartToShow && showFinishSnapshot && hasFinishToShow ? '1fr 1fr' : '1fr'
                            },
                            gap: 1
                          }}
                        >
                          {hasStartToShow && startToShow && (
                            <Box
                              sx={{
                                border: `1px solid ${theme.palette.divider}`,
                                borderRadius: 2,
                                p: 1.25,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 0.75
                              }}
                            >
                              <Typography variant="subtitle2" fontWeight={700}>
                                Snapshot de início do mercado
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Capturado em: {formatCapturedAt(startToShow.capturedAt)}
                              </Typography>
                              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                {NEGOTIATION_SNAPSHOT_ASSET_CODES.map((code) => (
                                  <Typography variant="body2" key={`start-show-${code}`}>
                                    <strong>{code === 'usd_brl' ? 'usd_brl' : code}:</strong>{' '}
                                    {formatValue(startToShow.values?.[code])}
                                  </Typography>
                                ))}
                              </Box>
                            </Box>
                          )}

                          {showFinishSnapshot && hasFinishToShow && finishToShow && (
                            <Box
                              sx={{
                                border: `1px solid ${theme.palette.divider}`,
                                borderRadius: 2,
                                p: 1.25,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 0.75
                              }}
                            >
                              <Typography variant="subtitle2" fontWeight={700}>
                                Snapshot de finalização do mercado
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Capturado em: {formatCapturedAt(finishToShow.capturedAt)}
                              </Typography>
                              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                {NEGOTIATION_SNAPSHOT_ASSET_CODES.map((code) => (
                                  <Typography variant="body2" key={`finish-show-${code}`}>
                                    <strong>{code === 'usd_brl' ? 'usd_brl' : code}:</strong>{' '}
                                    {formatValue(finishToShow.values?.[code])}
                                    {hasStartToShow && startToShow && (
                                      (() => {
                                        const a = startToShow.values?.[code];
                                        const b = finishToShow.values?.[code];
                                        if (typeof a !== 'number' || typeof b !== 'number') return null;
                                        const delta = b - a;
                                        const color = delta > 0 ? 'success.main' : delta < 0 ? 'error.main' : 'text.secondary';
                                        const sign = delta > 0 ? '+' : '';
                                        const deltaText = `${sign}${delta.toLocaleString('pt-BR', {
                                          minimumFractionDigits: 2,
                                          maximumFractionDigits: 6
                                        })}`;
                                        return (
                                          <Box component="span" sx={{ ml: 0.75, color }}>
                                            ({deltaText})
                                          </Box>
                                        );
                                      })()
                                    )}
                                  </Typography>
                                ))}
                              </Box>
                            </Box>
                          )}
                        </Box>
                      </Box>
                    ) : detailsLoadingSnapshot ? (
                      <Typography variant="body2" color="text.secondary">
                        Carregando snapshot do mercado...
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Snapshot do mercado não disponível para esta negociação.
                      </Typography>
                    )}
                  </Box>
                </Box>
              );
            })()}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDetailsTarget(null)}>Fechar</Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}

