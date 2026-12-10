import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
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
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { useTheme } from '@mui/material/styles';

import FundProjectionScreenOutlined from '@ant-design/icons/FundProjectionScreenOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import HistoryOutlined from '@ant-design/icons/HistoryOutlined';
import SettingOutlined from '@ant-design/icons/SettingOutlined';
import TeamOutlined from '@ant-design/icons/TeamOutlined';

import { listFunnels, deleteFunnel, getFunnelHistory, type Funnel, type FunnelHistoryItem } from 'api/funnels';
import { listStages } from 'api/stages';
import { openSnackbar } from 'api/snackbar';
import FunnelFormDialog from 'sections/crm/FunnelFormDialog';
import StageManagerDialog from 'sections/crm/StageManagerDialog';
import Permission from 'components/Permission';
import { dispatchCrmFunnelCreated } from 'utils/crmOnboarding';
import {
  CRM_FUNNELS_CREATE_RULES,
  CRM_FUNNELS_DELETE_RULES,
  CRM_FUNNELS_READ_RULES,
  CRM_FUNNELS_UPDATE_RULES,
  CRM_STAGES_READ_RULES
} from 'constants/crmPermissions';

function getFunnelColor(funnel: Funnel, fallback: string): string {
  const color =
    (funnel as any).color ||
    (funnel as any).headerColor ||
    (funnel as any).barColor;
  return typeof color === 'string' && color.trim() ? color : fallback;
}

export default function FunisPage() {
  const theme = useTheme();
  const { pathname } = useLocation();
  const primary = theme.palette.primary.main;
  const currentTab = pathname.includes('/funis') ? '/crm/funis' : '/crm/negociacoes';

  const [funnels, setFunnels] = useState<Funnel[]>([]);
  const [funnelsLoading, setFunnelsLoading] = useState(false);
  /** Quantidade de etapas por funil (funnelId -> count), vindo da API /stages */
  const [stageCountByFunnelId, setStageCountByFunnelId] = useState<Record<string, number>>({});
  const [funnelDialogOpen, setFunnelDialogOpen] = useState(false);
  const [editingFunnel, setEditingFunnel] = useState<Funnel | null>(null);
  const [stageDialogOpen, setStageDialogOpen] = useState(false);
  const [stageDialogFunnel, setStageDialogFunnel] = useState<Funnel | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyTarget, setHistoryTarget] = useState<Funnel | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyItems, setHistoryItems] = useState<FunnelHistoryItem[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<Funnel | null>(null);

  const loadFunnels = async () => {
    try {
      setFunnelsLoading(true);
      const [funnelsRes, stagesRes] = await Promise.all([
        listFunnels(),
        listStages({ limit: 500 })
      ]);
      const funnelList = funnelsRes.data || [];
      setFunnels(funnelList);

      const stages = stagesRes.data || [];
      const countByFunnel: Record<string, number> = {};
      funnelList.forEach((f) => {
        countByFunnel[f.id] = 0;
      });
      stages.forEach((s) => {
        const fid = s.funnelId ?? (s as any).funnel_id;
        if (fid) {
          countByFunnel[fid] = (countByFunnel[fid] ?? 0) + 1;
        }
      });
      setStageCountByFunnelId(countByFunnel);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao carregar funis',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setFunnelsLoading(false);
    }
  };

  useEffect(() => {
    loadFunnels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openHistory = async (funnel: Funnel) => {
    setHistoryTarget(funnel);
    setHistoryOpen(true);
    setHistoryLoading(true);
    setHistoryItems([]);
    try {
      const res = await getFunnelHistory(funnel.id);
      setHistoryItems(res.data || []);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao carregar histórico do funil',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleDeleteFunnel = (funnel: Funnel) => {
    setDeleteTarget(funnel);
  };

  const paperSx = {
    p: 2,
    borderRadius: 2,
    background: theme.palette.mode === 'dark' ? 'rgba(50, 50, 55, 0.85)' : 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(12px)',
    border: `1px solid ${theme.palette.divider}`,
    boxShadow: theme.palette.mode === 'dark' ? '0 2px 12px rgba(0,0,0,0.4)' : '0 2px 12px rgba(0,0,0,0.08)'
  };

  return (
    <Permission rule={[...CRM_FUNNELS_READ_RULES]}>
    <Box>
      <Box id="crm-tour-funis-header" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        <FundProjectionScreenOutlined style={{ color: primary, fontSize: 26 }} />
        <Box>
          <Typography variant="h4" fontWeight={600} color="text.primary">
            Funis
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Gerencie os funis de vendas do CRM.
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <Paper elevation={0} sx={{ ...paperSx }}>
            
            <Box
              sx={{
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1.5
              }}
            >
              <Typography variant="subtitle1" fontWeight={600}>
                Funis CRM
              </Typography>
              <Permission rule={[...CRM_FUNNELS_CREATE_RULES]}>
                <Button
                  id="crm-tour-funis-novo"
                  variant="contained"
                  color="primary"
                  startIcon={<PlusOutlined />}
                  onClick={() => {
                    setEditingFunnel(null);
                    setFunnelDialogOpen(true);
                  }}
                >
                  Novo funil
                </Button>
              </Permission>
            </Box>

            {funnelsLoading && (
              <Typography variant="body2" color="text.secondary">
                Carregando funis...
              </Typography>
            )}

            {!funnelsLoading && funnels.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                Nenhum funil encontrado.
              </Typography>
            )}

            {!funnelsLoading && funnels.length > 0 && (
              <Grid id="crm-tour-funis-lista" container spacing={2}>
                {funnels.map((funnel) => {
                  const stageCount =
                    stageCountByFunnelId[funnel.id] ??
                    (Array.isArray(funnel.stages) ? funnel.stages.length : 0);
                  const teamLabel =
                    (funnel as any).teamName ||
                    (funnel as any).team?.name ||
                    (funnel as any).team ||
                    'Interno';

                  return (
                    <Grid key={funnel.id} size={{ xs: 12, sm: 6, md: 4 }}>
                      <Paper
                        variant="outlined"
                        sx={{
                          borderRadius: 2,
                          overflow: 'hidden',
                          borderColor: theme.palette.divider
                        }}
                      >
                        <Box
                          sx={{
                            height: 4,
                            bgcolor: getFunnelColor(funnel, theme.palette.success.light)
                          }}
                        />
                        <Box sx={{ p: 2 }}>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              mb: 1
                            }}
                          >
                            <Typography variant="subtitle1" fontWeight={600} noWrap>
                              {funnel.name || funnel.id}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Tooltip title="Histórico de edição">
                                <IconButton size="small" onClick={() => openHistory(funnel)}>
                                  <HistoryOutlined style={{ fontSize: 16 }} />
                                </IconButton>
                              </Tooltip>
                              
                              <Permission rule={[...CRM_FUNNELS_UPDATE_RULES]}>
                                <Tooltip title="Editar funil">
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      setEditingFunnel(funnel);
                                      setFunnelDialogOpen(true);
                                    }}
                                  >
                                    <EditOutlined style={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                              </Permission>
                              <Permission rule={[...CRM_STAGES_READ_RULES]}>
                                <Tooltip title="Gerenciar etapas do funil">
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      setStageDialogFunnel(funnel);
                                      setStageDialogOpen(true);
                                    }}
                                  >
                                    <SettingOutlined style={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                              </Permission>
                              <Permission rule={[...CRM_FUNNELS_DELETE_RULES]}>
                                <Tooltip title="Excluir funil">
                                  <IconButton size="small" onClick={() => handleDeleteFunnel(funnel)}>
                                    <DeleteOutlined style={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                              </Permission>
                            </Box>
                          </Box>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ minHeight: 40, mb: 1 }}
                          >
                            {funnel.description || '—'}
                          </Typography>

                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              mt: 1,
                              gap: 1
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Typography variant="caption" color="text.secondary">
                                Etapas:
                              </Typography>
                              <Chip
                                size="small"
                                label={`${stageCount} etapa${stageCount === 1 ? '' : 's'}`}
                                sx={{
                                  height: 24,
                                  fontWeight: 600,
                                  bgcolor: theme.palette.action.selected,
                                  color: theme.palette.text.primary
                                }}
                              />
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <TeamOutlined style={{ fontSize: 16, color: theme.palette.text.secondary }} />
                              <Typography variant="caption" color="text.secondary">
                                Equipe: {teamLabel}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Paper>
        </Grid>
      </Grid>

      <FunnelFormDialog
        open={funnelDialogOpen}
        mode={editingFunnel ? 'edit' : 'create'}
        funnel={editingFunnel}
        onClose={() => {
          setFunnelDialogOpen(false);
          setEditingFunnel(null);
        }}
        onCreated={() => {
          loadFunnels();
          dispatchCrmFunnelCreated();
        }}
        onUpdated={loadFunnels}
      />
      {deleteTarget && (
        <Dialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle>Confirmar exclusão</DialogTitle>
          <DialogContent dividers>
            <Typography variant="body2" color="text.secondary">
              Deseja realmente excluir o funil{' '}
              <strong>{deleteTarget.name || deleteTarget.id}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button
              color="error"
              variant="contained"
              onClick={async () => {
                const target = deleteTarget;
                setDeleteTarget(null);
                if (!target) return;
                try {
                  await deleteFunnel(target.id);
                  openSnackbar({
                    open: true,
                    message: 'Funil excluído com sucesso!',
                    variant: 'alert',
                    alert: { color: 'success' }
                  } as any);
                  loadFunnels();
                } catch (err: any) {
                  openSnackbar({
                    open: true,
                    message: err?.response?.data?.message || 'Falha ao excluir funil',
                    variant: 'alert',
                    alert: { color: 'error' }
                  } as any);
                }
              }}
            >
              Excluir
            </Button>
          </DialogActions>
        </Dialog>
      )}
      {stageDialogFunnel && (
        <StageManagerDialog
          open={stageDialogOpen}
          funnelId={stageDialogFunnel.id}
          funnelName={stageDialogFunnel.name ?? stageDialogFunnel.id}
          onClose={() => {
            setStageDialogOpen(false);
            setStageDialogFunnel(null);
          }}
          onChanged={loadFunnels}
        />
      )}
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
          Histórico de edição do funil
          {historyTarget && (
            <Typography variant="subtitle2" color="text.secondary">
              {historyTarget.name || historyTarget.id}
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
              Nenhuma alteração registrada para este funil.
            </Typography>
          )}
          {!historyLoading && historyItems.length > 0 && (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Ação</TableCell>
                  <TableCell>Usuário</TableCell>
                  <TableCell>Data / hora</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {historyItems.map((h) => {
                  const d = new Date(h.at);
                  const when = Number.isNaN(d.getTime()) ? h.at : d.toLocaleString('pt-BR');
                  const userLabel = h.userName || h.userEmail || h.userId || '—';
                  let actionLabel = 'Editado';
                  if (h.action === 'CREATE') actionLabel = 'Criado';
                  else if (h.action === 'DELETE') actionLabel = 'Excluído';
                  return (
                    <TableRow key={h.id}>
                      <TableCell>{actionLabel}</TableCell>
                      <TableCell>{userLabel}</TableCell>
                      <TableCell>{when}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </DialogContent>
      </Dialog>
    </Box>
    </Permission>
  );
}
