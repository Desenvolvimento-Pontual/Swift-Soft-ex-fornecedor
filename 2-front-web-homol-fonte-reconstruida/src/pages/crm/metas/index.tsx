import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Chip from '@mui/material/Chip';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import LinearProgress from '@mui/material/LinearProgress';
import { useTheme } from '@mui/material/styles';

import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import HistoryOutlined from '@ant-design/icons/HistoryOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import TrophyOutlined from '@ant-design/icons/TrophyOutlined';

import {
  createCrmGoal,
  deleteCrmGoal,
  getCrmGoalHistory,
  listCrmGoals,
  updateCrmGoal,
  type CreateCrmGoalPayload,
  type CrmGoal,
  type CrmGoalHistoryItem
} from 'api/crmGoals';
import { listProducts, type Product } from 'api/products';
import type { CrmGoalDirection, CrmGoalMetricKey, CrmGoalScopeType } from 'api/negotiations';
import { openSnackbar } from 'api/snackbar';
import Permission from 'components/Permission';
import { CRM_ORDERS_READ_RULES, CRM_ORDERS_WRITE_RULES } from 'constants/crmPermissions';

const metricOptions: Array<{ value: CrmGoalMetricKey; label: string }> = [
  { value: 'volume_vendido', label: 'Volume vendido' },
  { value: 'faturamento_liquido', label: 'Faturamento líquido' },
  { value: 'margem_contribuicao', label: 'Margem de contribuição' },
  { value: 'novos_clientes', label: 'Novos clientes' },
  { value: 'crescimento_regional', label: 'Crescimento regional' },
  { value: 'margem_produto', label: 'Margem por produto' },
  { value: 'inadimplencia_maxima', label: 'Inadimplência máxima' },
  { value: 'nps', label: 'NPS' }
];

const scopeOptions: Array<{ value: CrmGoalScopeType; label: string }> = [
  { value: 'GLOBAL', label: 'Global' },
  { value: 'PRODUCT', label: 'Produto' },
  { value: 'REGION', label: 'Região' },
  { value: 'SEGMENT', label: 'Segmento' }
];

const directionOptions: Array<{ value: CrmGoalDirection; label: string }> = [
  { value: 'HIGHER_IS_BETTER', label: 'Maior e melhor' },
  { value: 'LOWER_IS_BETTER', label: 'Menor e melhor' }
];

type FormState = {
  name: string;
  metricKey: CrmGoalMetricKey;
  scopeType: CrmGoalScopeType;
  scopeRef: string;
  periodStart: string;
  periodEnd: string;
  targetValue: string;
  direction: CrmGoalDirection | '';
  isActive: boolean;
  reason: string;
};

const blankForm = (): FormState => {
  const today = new Date().toISOString().slice(0, 10);
  return {
    name: '',
    metricKey: 'volume_vendido',
    scopeType: 'GLOBAL',
    scopeRef: '',
    periodStart: `${new Date().getFullYear()}-01-01`,
    periodEnd: today,
    targetValue: '',
    direction: '',
    isActive: true,
    reason: ''
  };
};

function metricLabel(key: string) {
  return metricOptions.find((item) => item.value === key)?.label ?? key;
}

function directionLabel(key: string) {
  return directionOptions.find((item) => item.value === key)?.label ?? key;
}

function scopeLabel(key: string) {
  return scopeOptions.find((item) => item.value === key)?.label ?? key;
}

function productNameById(products: Product[], id?: string | null) {
  if (!id) return '';
  const product = products.find((item) => item.id === id);
  return product ? productLabel(product) : id;
}

function dateLabel(value?: string) {
  if (!value) return '-';
  const d = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString('pt-BR');
}

function numberLabel(value?: number) {
  return (value ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

function productLabel(product: Product) {
  return [product.code, product.name].filter(Boolean).join(' - ') || product.id;
}

function toPayload(form: FormState): CreateCrmGoalPayload {
  const payload: CreateCrmGoalPayload = {
    name: form.name.trim(),
    metricKey: form.metricKey,
    scopeType: form.scopeType,
    periodStart: form.periodStart,
    periodEnd: form.periodEnd,
    targetValue: Number(String(form.targetValue).replace(',', '.')),
    isActive: form.isActive
  };

  if (form.scopeType !== 'GLOBAL') payload.scopeRef = form.scopeRef.trim();
  else payload.scopeRef = null;

  if (form.direction) payload.direction = form.direction;
  return payload;
}

function formFromGoal(goal: CrmGoal): FormState {
  return {
    name: goal.name ?? '',
    metricKey: goal.metricKey,
    scopeType: goal.scopeType ?? 'GLOBAL',
    scopeRef: goal.scopeRef ?? '',
    periodStart: goal.periodStart?.slice(0, 10) ?? '',
    periodEnd: goal.periodEnd?.slice(0, 10) ?? '',
    targetValue: String(goal.targetValue ?? ''),
    direction: goal.direction ?? '',
    isActive: Boolean(goal.isActive),
    reason: ''
  };
}

export default function CrmGoalsPage() {
  const theme = useTheme();
  const [items, setItems] = useState<CrmGoal[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [metricKey, setMetricKey] = useState<CrmGoalMetricKey | ''>('');
  const [activeFilter, setActiveFilter] = useState<boolean | ''>('');
  const [loading, setLoading] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CrmGoal | null>(null);
  const [form, setForm] = useState<FormState>(blankForm);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CrmGoal | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [historyTarget, setHistoryTarget] = useState<CrmGoal | null>(null);
  const [historyItems, setHistoryItems] = useState<CrmGoalHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const errors = useMemo(() => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = 'Informe o nome da meta.';
    if (!form.periodStart) next.periodStart = 'Informe o início.';
    if (!form.periodEnd) next.periodEnd = 'Informe o fim.';
    if (form.periodStart && form.periodEnd && form.periodEnd < form.periodStart) next.periodEnd = 'Fim deve ser maior ou igual ao início.';
    const target = Number(String(form.targetValue).replace(',', '.'));
    if (!Number.isFinite(target)) next.targetValue = 'Informe um número válido.';
    if (form.scopeType !== 'GLOBAL' && !form.scopeRef.trim()) next.scopeRef = 'Escopo obrigatório para produto, região ou segmento.';
    if (form.scopeType === 'PRODUCT' && !form.scopeRef.trim()) next.scopeRef = 'Selecione um produto.';
    if (editing && !form.reason.trim()) next.reason = 'Informe o motivo da alteração.';
    return next;
  }, [editing, form]);

  function load() {
    setLoading(true);
    listCrmGoals({
      page: page + 1,
      limit,
      metricKey,
      isActive: activeFilter
    })
      .then((res) => {
        setItems(res.data ?? []);
        setTotal(res.pagination?.total ?? 0);
      })
      .catch((err: any) => {
        openSnackbar({
          open: true,
          message: err?.response?.data?.message || 'Falha ao carregar metas CRM',
          variant: 'alert',
          alert: { color: 'error' }
        } as any);
        setItems([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, metricKey, activeFilter]);

  useEffect(() => {
    setLoadingProducts(true);
    listProducts({ page: 1, limit: 500, active: true })
      .then((res) => setProducts(res.data ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoadingProducts(false));
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(blankForm());
    setFormOpen(true);
  };

  const openEdit = (goal: CrmGoal) => {
    setEditing(goal);
    setForm(formFromGoal(goal));
    setFormOpen(true);
  };

  const saveGoal = async () => {
    if (Object.keys(errors).length > 0) return;
    try {
      setSaving(true);
      const payload = toPayload(form);
      if (editing) {
        await updateCrmGoal(editing.id, { changes: payload, reason: form.reason.trim() });
        openSnackbar({ open: true, message: 'Meta atualizada com sucesso.', variant: 'alert', alert: { color: 'success' } } as any);
      } else {
        await createCrmGoal(payload);
        openSnackbar({ open: true, message: 'Meta criada com sucesso.', variant: 'alert', alert: { color: 'success' } } as any);
      }
      setFormOpen(false);
      load();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao salvar meta CRM',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  const openHistory = async (goal: CrmGoal) => {
    setHistoryTarget(goal);
    setHistoryItems([]);
    setHistoryLoading(true);
    try {
      const res = await getCrmGoalHistory(goal.id);
      setHistoryItems(res.data ?? []);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao carregar histórico da meta',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Box id="crm-tour-metas-header">
          <Typography variant="h4" fontWeight={700}>
            Metas CRM
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Metas que alimentam o bloco planejado vs realizado no Dashboard CRM.
          </Typography>
        </Box>
        <Permission rule={[...CRM_ORDERS_WRITE_RULES]}>
          <Button id="crm-tour-metas-nova" variant="contained" startIcon={<PlusOutlined />} onClick={openCreate}>
            Nova meta
          </Button>
        </Permission>
      </Box>

      <Paper id="crm-tour-metas-filtros" elevation={0} sx={{ p: 2, border: `1px solid ${theme.palette.divider}`, borderRadius: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField select size="small" label="Métrica" value={metricKey} onChange={(event) => setMetricKey(event.target.value as CrmGoalMetricKey | '')} sx={{ minWidth: 220 }}>
            <MenuItem value="">Todas</MenuItem>
            {metricOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField select size="small" label="Status" value={String(activeFilter)} onChange={(event) => {
            const value = event.target.value;
            setActiveFilter(value === '' ? '' : value === 'true');
          }} sx={{ minWidth: 160 }}>
            <MenuItem value="">Todos</MenuItem>
            <MenuItem value="true">Ativas</MenuItem>
            <MenuItem value="false">Inativas</MenuItem>
          </TextField>
        </Box>
        {loading && <LinearProgress sx={{ mt: 2 }} />}
      </Paper>

      <Paper elevation={0} sx={{ border: `1px solid ${theme.palette.divider}`, borderRadius: 2, overflow: 'hidden' }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Meta</TableCell>
                <TableCell>Métrica</TableCell>
                <TableCell>Escopo</TableCell>
                <TableCell>Período</TableCell>
                <TableCell align="right">Alvo</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((goal) => (
                <TableRow key={goal.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={700}>
                      {goal.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {directionLabel(goal.direction)}
                    </Typography>
                  </TableCell>
                  <TableCell>{metricLabel(goal.metricKey)}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{scopeLabel(goal.scopeType)}</Typography>
                    {goal.scopeRef && (
                      <Typography variant="caption" color="text.secondary">
                        {goal.scopeType === 'PRODUCT' ? productNameById(products, goal.scopeRef) : goal.scopeRef}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>{dateLabel(goal.periodStart)} a {dateLabel(goal.periodEnd)}</TableCell>
                  <TableCell align="right">{numberLabel(goal.targetValue)}</TableCell>
                  <TableCell>
                    <Chip size="small" color={goal.isActive ? 'success' : 'default'} label={goal.isActive ? 'Ativa' : 'Inativa'} />
                  </TableCell>
                  <TableCell align="right">
                    <Permission rule={[...CRM_ORDERS_READ_RULES]}>
                      <Tooltip title="Histórico">
                        <IconButton size="small" onClick={() => openHistory(goal)}>
                          <HistoryOutlined />
                        </IconButton>
                      </Tooltip>
                    </Permission>
                    <Permission rule={[...CRM_ORDERS_WRITE_RULES]}>
                      <Tooltip title="Editar">
                        <IconButton size="small" onClick={() => openEdit(goal)}>
                          <EditOutlined />
                        </IconButton>
                      </Tooltip>
                    </Permission>
                    <Permission rule={[...CRM_ORDERS_WRITE_RULES]}>
                      <Tooltip title="Excluir">
                        <IconButton size="small" color="error" onClick={() => {
                          setDeleteTarget(goal);
                          setDeleteReason('');
                        }}>
                          <DeleteOutlined />
                        </IconButton>
                      </Tooltip>
                    </Permission>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                      Nenhuma meta encontrada.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, next) => setPage(next)}
          rowsPerPage={limit}
          onRowsPerPageChange={(event) => {
            setLimit(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[10, 20, 50]}
          labelRowsPerPage="Linhas por página"
        />
      </Paper>

      <Dialog open={formOpen} onClose={() => !saving && setFormOpen(false)} fullWidth maxWidth="md">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TrophyOutlined />
          {editing ? 'Editar meta' : 'Nova meta'}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, pt: 1 }}>
            <TextField label="Nome" value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} error={Boolean(errors.name)} helperText={errors.name} />
            <TextField select label="Métrica" value={form.metricKey} onChange={(event) => {
              const nextMetric = event.target.value as CrmGoalMetricKey;
              setForm((prev) => ({
                ...prev,
                metricKey: nextMetric,
                direction: prev.direction || (nextMetric === 'inadimplencia_maxima' ? 'LOWER_IS_BETTER' : 'HIGHER_IS_BETTER')
              }));
            }}>
              {metricOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField select label="Escopo" value={form.scopeType} onChange={(event) => setForm((prev) => ({ ...prev, scopeType: event.target.value as CrmGoalScopeType, scopeRef: event.target.value === 'GLOBAL' ? '' : prev.scopeRef }))}>
              {scopeOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            {form.scopeType === 'PRODUCT' ? (
              <TextField
                select
                label="Produto"
                value={form.scopeRef}
                onChange={(event) => setForm((prev) => ({ ...prev, scopeRef: event.target.value }))}
                error={Boolean(errors.scopeRef)}
                helperText={errors.scopeRef || (loadingProducts ? 'Carregando produtos...' : 'Selecione o produto da meta.')}
                disabled={loadingProducts}
              >
                {products.map((product) => (
                  <MenuItem key={product.id} value={product.id}>
                    {productLabel(product)}
                  </MenuItem>
                ))}
                {!loadingProducts && products.length === 0 && (
                  <MenuItem value="" disabled>
                    Nenhum produto encontrado
                  </MenuItem>
                )}
              </TextField>
            ) : (
              <TextField
                label={form.scopeType === 'GLOBAL' ? 'Referência de escopo' : 'Referência'}
                value={form.scopeRef}
                disabled={form.scopeType === 'GLOBAL'}
                onChange={(event) => setForm((prev) => ({ ...prev, scopeRef: event.target.value }))}
                error={Boolean(errors.scopeRef)}
                helperText={form.scopeType === 'GLOBAL' ? 'Global não envia scopeRef.' : errors.scopeRef}
              />
            )}
            <TextField label="Início" type="date" value={form.periodStart} onChange={(event) => setForm((prev) => ({ ...prev, periodStart: event.target.value }))} InputLabelProps={{ shrink: true }} error={Boolean(errors.periodStart)} helperText={errors.periodStart} />
            <TextField label="Fim" type="date" value={form.periodEnd} onChange={(event) => setForm((prev) => ({ ...prev, periodEnd: event.target.value }))} InputLabelProps={{ shrink: true }} error={Boolean(errors.periodEnd)} helperText={errors.periodEnd} />
            <TextField label="Valor alvo" value={form.targetValue} onChange={(event) => setForm((prev) => ({ ...prev, targetValue: event.target.value }))} error={Boolean(errors.targetValue)} helperText={errors.targetValue} />
            <TextField select label="Direção" value={form.direction} onChange={(event) => setForm((prev) => ({ ...prev, direction: event.target.value as CrmGoalDirection }))} helperText="Se vazio, o backend aplica a regra padrão.">
              <MenuItem value="">Padrão do backend</MenuItem>
              {directionOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <FormControlLabel control={<Switch checked={form.isActive} onChange={(event) => setForm((prev) => ({ ...prev, isActive: event.target.checked }))} />} label="Meta ativa" />
            {editing && (
              <TextField
                label="Motivo da alteração"
                multiline
                minRows={2}
                value={form.reason}
                onChange={(event) => setForm((prev) => ({ ...prev, reason: event.target.value }))}
                error={Boolean(errors.reason)}
                helperText={errors.reason}
                sx={{ gridColumn: { xs: 'auto', sm: '1 / -1' } }}
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormOpen(false)} disabled={saving}>Cancelar</Button>
          <Permission rule={[...CRM_ORDERS_WRITE_RULES]}>
            <Button variant="contained" onClick={saveGoal} disabled={saving || Object.keys(errors).length > 0}>
              Salvar
            </Button>
          </Permission>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} fullWidth maxWidth="xs">
        <DialogTitle>Excluir meta</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Informe o motivo para excluir {deleteTarget?.name}.
          </Typography>
          <TextField fullWidth label="Motivo" multiline minRows={3} value={deleteReason} onChange={(event) => setDeleteReason(event.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Permission rule={[...CRM_ORDERS_WRITE_RULES]}>
          <Button
            color="error"
            variant="contained"
            disabled={!deleteReason.trim()}
            onClick={async () => {
              if (!deleteTarget) return;
              try {
                await deleteCrmGoal(deleteTarget.id, deleteReason.trim());
                setDeleteTarget(null);
                setDeleteReason('');
                load();
                openSnackbar({ open: true, message: 'Meta excluída com sucesso.', variant: 'alert', alert: { color: 'success' } } as any);
              } catch (err: any) {
                openSnackbar({ open: true, message: err?.response?.data?.message || 'Falha ao excluir meta', variant: 'alert', alert: { color: 'error' } } as any);
              }
            }}
          >
            Excluir
          </Button>
          </Permission>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(historyTarget)} onClose={() => setHistoryTarget(null)} fullWidth maxWidth="md">
        <DialogTitle>Histórico da meta</DialogTitle>
        <DialogContent dividers>
          {historyLoading && <LinearProgress sx={{ mb: 2 }} />}
          {!historyLoading && historyItems.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              Nenhum histórico encontrado para {historyTarget?.name}.
            </Typography>
          )}
          {historyItems.length > 0 && (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Ação</TableCell>
                  <TableCell>Usuário</TableCell>
                  <TableCell>Data</TableCell>
                  <TableCell>Motivo</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {historyItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.action ?? '-'}</TableCell>
                    <TableCell>{item.userName || item.userEmail || item.userId || '-'}</TableCell>
                    <TableCell>{dateLabel((item.at ?? item.createdAt) as string | undefined)}</TableCell>
                    <TableCell>{item.reason || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHistoryTarget(null)}>Fechar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
