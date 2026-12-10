import { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import TablePagination from '@mui/material/TablePagination';

import UserSwitchOutlined from '@ant-design/icons/UserSwitchOutlined';

import { listCustomersAdvanced, type Customer } from 'api/customers';
import { listUserCustomers, addUserCustomer, removeUserCustomer } from 'api/userCustomers';
import { openSnackbar } from 'api/snackbar';
import useDebounced from '../../utils/useDebounced';

type Props = {
  open: boolean;
  userId: string | null;
  userName?: string;
  onClose: () => void;
};

export default function UserCustomersDialog({ open, userId, userName, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [allowedCustomers, setAllowedCustomers] = useState<Customer[]>([]);
  const [allCustomers, setAllCustomers] = useState<Customer[]>([]);
  const [filter, setFilter] = useState('');
  const debouncedFilter = useDebounced(filter, 500);
  const [tabKind, setTabKind] = useState<'PERSON' | 'COMPANY'>('PERSON');
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  // Ao abrir o diálogo, resetar página
  useEffect(() => {
    if (open) setPage(0);
  }, [open]);

  // Carregar clientes permitidos ao abrir (ou ao mudar userId)
  useEffect(() => {
    if (!open || !userId) {
      if (!open) setAllowedCustomers([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const list = await listUserCustomers(userId);
        if (!cancelled) setAllowedCustomers(list ?? []);
      } catch {
        if (!cancelled) setAllowedCustomers([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, userId]);

  // Carregar lista paginada de clientes (por aba e filtro)
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    let cancelled = false;
    (async () => {
      try {
        const res = await listCustomersAdvanced({
          kind: tabKind,
          search: debouncedFilter.trim() || undefined,
          page: page + 1,
          limit,
          includeHierarchy: false
        });
        if (!cancelled) {
          setAllCustomers(res.data ?? []);
          setTotal(res.pagination?.total ?? res.data?.length ?? 0);
        }
      } catch (err: any) {
        if (!cancelled) {
          setAllCustomers([]);
          setTotal(0);
          openSnackbar({
            open: true,
            message: err?.response?.data?.message || 'Falha ao carregar clientes',
            variant: 'alert',
            alert: { color: 'error' }
          } as any);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, tabKind, debouncedFilter, page, limit]);

  const handleAdd = async (customer: Customer | null) => {
    if (!userId || !customer?.id) return;
    try {
      setSaving(true);
      await addUserCustomer(userId, customer.id);
      setAllowedCustomers((prev) =>
        prev.find((c) => c.id === customer.id) ? prev : [...prev, customer]
      );
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao adicionar cliente para o colaborador',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (customerId: string) => {
    if (!userId) return;
    try {
      setSaving(true);
      await removeUserCustomer(userId, customerId);
      setAllowedCustomers((prev) => prev.filter((c) => c.id !== customerId));
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao remover cliente do colaborador',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (saving) return;
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <UserSwitchOutlined />
        <Box>
          <Typography variant="h6" fontWeight={600}>
            Clientes permitidos
          </Typography>
          {userName && (
            <Typography variant="body2" color="text.secondary">
              Colaborador: {userName}
            </Typography>
          )}
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            Selecione quais clientes este colaborador pode visualizar. Você pode adicionar ou remover clientes a qualquer momento.
          </Typography>

          <Tabs
            value={tabKind}
            onChange={(_, v) => {
              setTabKind(v);
              setPage(0);
            }}
            variant="fullWidth"
            sx={{ borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}
          >
            <Tab value="PERSON" label="Pessoas físicas" />
            <Tab value="COMPANY" label="Pessoas jurídicas" />
          </Tabs>

          <TextField
            label="Filtrar clientes por nome ou CNPJ"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(0);
            }}
            fullWidth
          />

          <Box sx={{ mt: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Clientes cadastrados ({total})
            </Typography>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                <CircularProgress size={24} />
              </Box>
            ) : (
              <>
                <Box
                  sx={{
                    border: (theme) => `1px solid ${theme.palette.divider}`,
                    borderRadius: 1,
                    maxHeight: 360,
                    overflow: 'auto'
                  }}
                >
                  <List dense disablePadding>
                    {allCustomers.map((c, index, arr) => {
                      const allowed = allowedCustomers.some((ac) => ac.id === c.id);
                      const label = c.displayName ?? c.name ?? c.id;
                      return (
                        <Box key={c.id}>
                          <ListItem
                            secondaryAction={
                              <Typography variant="caption" color="text.secondary">
                                {c.kind === 'COMPANY' ? 'Pessoa jurídica' : 'Pessoa física'}
                              </Typography>
                            }
                          >
                            <ListItemIcon>
                              <Checkbox
                                edge="start"
                                checked={allowed}
                                tabIndex={-1}
                                disableRipple
                                onChange={() => (allowed ? handleRemove(c.id) : handleAdd(c))}
                              />
                            </ListItemIcon>
                            <ListItemText primary={label} />
                          </ListItem>
                          {index < arr.length - 1 && <Divider component="li" />}
                        </Box>
                      );
                    })}
                  </List>
                </Box>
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
                  labelRowsPerPage="Por página:"
                  labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count !== -1 ? count : `mais de ${to}`}`}
                  sx={{ borderTop: (theme) => `1px solid ${theme.palette.divider}` }}
                />
              </>
            )}
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={saving}>
          Fechar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

