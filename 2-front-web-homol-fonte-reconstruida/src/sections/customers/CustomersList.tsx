import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  Typography,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  FormControl,
  Tabs,
  Tab
} from '@mui/material';
import {
  PlusOutlined as AddIcon,
  SearchOutlined as SearchIcon,
  MoreOutlined as MoreVertIcon,
  EditOutlined as EditIcon,
  DeleteOutlined as DeleteIcon,
  EyeOutlined as ViewIcon,
  UserOutlined as PersonIcon,
  BankOutlined as BusinessIcon
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { Customer as UiCustomer, CustomerKind, CustomerBranch } from '../../types/customers';
import { listCustomersAdvanced, deleteCustomer, getCustomer, getCompanyBranches, updateCustomer, type Customer as ApiCustomer } from '../../api/customers';
import { openSnackbar } from '../../api/snackbar';
import Permission from '../../components/Permission';
import useDebounced from '../../utils/useDebounced';

// ==============================|| CUSTOMERS LIST ||============================== //

// ---------- Utils para exibir nomes/id de filiais ----------
const branchDisplayName = (b: CustomerBranch) => {
  const ch: any = (b as any).child;
  return ch?.displayName || ch?.customer?.displayName || ch?.company?.legalName || ch?.legalName || b.childId;
};
const branchTargetId = (b: CustomerBranch) => {
  const ch: any = (b as any).child;
  return b.childId || ch?.customer?.id || ch?.id;
};

// Hidrata filhos que vierem só com childId (para mostrar nomes no tooltip)
async function hydrateChildren(list: CustomerBranch[]): Promise<CustomerBranch[]> {
  const needs = list.some((b) => !b.child && b.childId);
  if (!needs) return list;
  const filled = await Promise.all(
    list.map(async (b) => {
      if (b.child || !b.childId) return b;
      try {
        const child = await getCustomer(b.childId, false);
        return { ...b, child };
      } catch {
        return b;
      }
    })
  );
  return filled;
}

// ---------- Componente da flag + tooltip ----------
function StructureFlag({ customer }: { customer: UiCustomer }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isBranch, setIsBranch] = useState<boolean | null>(null);
  const [parent, setParent] = useState<{ id: string; displayName: string } | null>(null);
  const [branches, setBranches] = useState<CustomerBranch[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    // Só para empresas: já carregamos na montagem para que a flag apareça de cara.
    if (customer.kind !== 'COMPANY') return;
    setLoading(true);
    (async () => {
      try {
        const data: any = await getCustomer(customer.id, true);
        const parentCustomer = data?.company?.parent?.customer || null;
        const branch = Boolean(parentCustomer);
        const baseId = branch ? parentCustomer.id : data.id;
        let list = await getCompanyBranches(baseId);
        if (branch) list = list.filter((b: any) => b.childId !== data.id);
        list = await hydrateChildren(list);
        if (!alive) return;
        setIsBranch(branch);
        setParent(parentCustomer ? { id: parentCustomer.id, displayName: parentCustomer.displayName } : null);
        setBranches(list);
      } catch (e: any) {
        if (!alive) return;
        setError(e?.response?.data?.message || e?.message || 'Falha ao carregar estrutura');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [customer.id, customer.kind]);

  if (customer.kind !== 'COMPANY')
    return (
      <Typography variant="body2" color="text.secondary">
        —
      </Typography>
    );

  const label = isBranch === null ? '...' : isBranch ? 'FILIAL' : 'MATRIZ';
  const color: any = isBranch ? 'info' : 'default';

  const content = (
    <Box sx={{ maxWidth: 420 }}>
      {loading && (
        <Stack direction="row" gap={1} alignItems="center">
          <CircularProgress size={16} /> <Typography variant="body2">Carregando…</Typography>
        </Stack>
      )}
      {!!error && (
        <Typography color="error" variant="body2">
          {error}
        </Typography>
      )}
      {!loading && !error && (
        <Stack gap={1}>
          {isBranch && parent && (
            <Typography variant="body2">
              <b>Matriz:</b>{' '}
              <Link component="button" onClick={() => navigate(`/clients/${parent.id}`)}>
                {parent.displayName}
              </Link>
            </Typography>
          )}
          {branches && (
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                Filiais
              </Typography>
              {branches.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  {isBranch ? 'Nenhuma outra filial vinculada à matriz.' : 'Nenhuma filial vinculada.'}
                </Typography>
              ) : (
                <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
                  {branches.slice(0, 10).map((b) => {
                    const nm = branchDisplayName(b);
                    const cid = branchTargetId(b);
                    return (
                      <Chip
                        key={b.id}
                        size="small"
                        label={nm}
                        clickable
                        onClick={() => cid && navigate(`/clients/${cid}`)}
                        sx={{ mb: 0.5 }}
                      />
                    );
                  })}
                  {branches.length > 10 && (
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                      e outras {branches.length - 10} filiais
                    </Typography>
                  )}
                </Stack>
              )}
            </Box>
          )}
        </Stack>
      )}
    </Box>
  );

  return (
    <Tooltip title={content} arrow enterDelay={400} placement="top">
      <Chip size="small" color={color} label={label} />
    </Tooltip>
  );
}

export default function CustomersList() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<UiCustomer[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounced(searchTerm, 500);
  const [selectedKind, setSelectedKind] = useState<CustomerKind>('PERSON');
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<UiCustomer | null>(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<{ [key: string]: boolean }>({});

  // Carregar clientes (paginado)
  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await listCustomersAdvanced({
        search: debouncedSearch || undefined,
        page: page + 1,
        limit,
        kind: selectedKind
      });
      const list = (res.data ?? []) as ApiCustomer[];
      const onlySelectedKind = list.filter((c) => (c.kind ?? selectedKind) === selectedKind);
      const mapped: UiCustomer[] = onlySelectedKind.map((c) => {
        const anyC = c as any;
        const createdAt: string = anyC.createdAt ?? new Date().toISOString();
        const updatedAt: string = anyC.updatedAt ?? createdAt;
        return {
          id: c.id,
          kind: (c.kind as any) || selectedKind,
          displayName: c.displayName ?? c.name ?? c.id,
          isActive: typeof anyC.isActive === 'boolean' ? anyC.isActive : true,
          createdAt,
          updatedAt
        };
      });
      setCustomers(mapped);
      setTotal(res.pagination?.total ?? list.length);
    } catch (err: any) {
      console.error('Erro ao carregar clientes:', err);
      if (err.response?.status !== 200) {
        openSnackbar({
          open: true,
          message: err.response?.data?.message || 'Erro ao carregar clientes',
          variant: 'alert',
          alert: { color: 'error' }
        } as any);
      }
      setCustomers([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKind, debouncedSearch, page, limit]);

  // Handlers
  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleKindChange = (kind: CustomerKind) => {
    setSelectedKind(kind);
    setPage(0);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, customer: UiCustomer) => {
    setAnchorEl(event.currentTarget);
    setSelectedCustomer(customer);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedCustomer(null);
  };

  const handleView = () => {
    if (selectedCustomer) {
      navigate(`/clients/${selectedCustomer.id}`);
    }
    handleMenuClose();
  };

  const handleEdit = () => {
    if (selectedCustomer) {
      navigate(`/clients/${selectedCustomer.id}/edit`);
    }
    handleMenuClose();
  };

  const handleDeleteClick = () => {
    setAnchorEl(null); // fecha o menu
    setDeleteDialog(true);
    // não chama handleMenuClose() para manter selectedCustomer e poder excluir
  };

  const handleDeleteConfirm = async () => {
    if (selectedCustomer) {
      try {
        await deleteCustomer(selectedCustomer.id);
        await loadCustomers();
        setDeleteDialog(false);
        setSelectedCustomer(null);
      } catch (err: any) {
        const msg =
          err.response?.data?.message ||
          err.response?.data?.error ||
          (typeof err.response?.data === 'string' ? err.response.data : null) ||
          'Erro ao excluir cliente. O cliente pode possuir vínculos (contratos, endereços, pessoas) que impedem a exclusão.';
        openSnackbar({
          open: true,
          message: msg,
          variant: 'alert',
          alert: { color: 'error' }
        } as any);
      }
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog(false);
    setSelectedCustomer(null);
  };

  const handleStatusChange = async (customerId: string, newIsActive: boolean) => {
    setUpdatingStatus((prev) => ({ ...prev, [customerId]: true }));
    try {
      await updateCustomer(customerId, { isActive: newIsActive });
      await loadCustomers();
      openSnackbar({
        open: true,
        message: `Status atualizado para ${newIsActive ? 'Ativo' : 'CRM'}`,
        variant: 'alert',
        alert: { color: 'success' }
      } as any);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err.response?.data?.message || 'Erro ao atualizar status',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setUpdatingStatus((prev) => ({ ...prev, [customerId]: false }));
    }
  };

  const getKindIcon = (kind: CustomerKind) => {
    return kind === 'PERSON' ? <PersonIcon /> : <BusinessIcon />;
  };

  const getKindColor = (kind: CustomerKind) => {
    return kind === 'PERSON' ? 'primary' : 'secondary';
  };

  const getKindLabel = (kind: CustomerKind) => {
    return kind === 'PERSON' ? 'Pessoa Física' : 'Pessoa Jurídica';
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Permission rule="customers.create">
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/clients/new')}>
            Novo Cliente
          </Button>
        </Permission>
      </Box>

      {/* Filtros */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, alignItems: { md: 'center' } }}>
            <Box sx={{ flex: 1 }}>
              <TextField
                fullWidth
                placeholder="Buscar por nome, CPF ou CNPJ..."
                value={searchTerm}
                onChange={handleSearch}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  )
                }}
              />
            </Box>
            <Tabs
              value={selectedKind}
              onChange={(_, v) => handleKindChange(v)}
              variant="fullWidth"
              sx={{ minWidth: { xs: '100%', md: 360 } }}
            >
              <Tab value="PERSON" label="Pessoas físicas" />
              <Tab value="COMPANY" label="Pessoas jurídicas" />
            </Tabs>
          </Box>
        </CardContent>
      </Card>

      {/* Tabela */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Tipo</TableCell>
                <TableCell>Nome</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Estrutura</TableCell>
                <TableCell>Criado em</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography>Carregando...</Typography>
                  </TableCell>
                </TableRow>
              ) : customers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography color="text.secondary">
                      {selectedKind === 'PERSON'
                        ? 'Nenhuma pessoa física encontrada'
                        : 'Nenhuma pessoa jurídica encontrada'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((customer) => (
                  <TableRow key={customer.id} hover>
                    <TableCell>
                      <Chip
                        icon={getKindIcon(customer.kind)}
                        label={getKindLabel(customer.kind)}
                        color={getKindColor(customer.kind)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2">{customer.displayName}</Typography>
                    </TableCell>
                    <TableCell>
                      <Permission
                        rule="customers.update"
                        fallback={
                          <Chip
                            size="small"
                            label={customer.isActive ? 'Ativo' : 'CRM'}
                            color={customer.isActive ? 'success' : 'default'}
                          />
                        }
                      >
                        <FormControl size="small" sx={{ minWidth: 120 }}>
                          <Select
                            value={customer.isActive ? 'ativo' : 'crm'}
                            onChange={(e) => {
                              const newIsActive = e.target.value === 'ativo';
                              if (newIsActive !== customer.isActive) {
                                handleStatusChange(customer.id, newIsActive);
                              }
                            }}
                            disabled={updatingStatus[customer.id]}
                            sx={{
                              '& .MuiSelect-select': {
                                py: 0.5,
                                px: 1
                              }
                            }}
                            renderValue={(value) => {
                              const isActive = value === 'ativo';
                              return (
                                <Chip
                                  label={isActive ? 'Ativo' : 'CRM'}
                                  color={isActive ? 'success' : 'default'}
                                  size="small"
                                  sx={{
                                    backgroundColor: isActive ? undefined : '#FFD700',
                                    color: isActive ? undefined : '#000',
                                    fontWeight: isActive ? undefined : 600,
                                    '& .MuiChip-label': {
                                      color: isActive ? undefined : '#000'
                                    }
                                  }}
                                />
                              );
                            }}
                          >
                            <MenuItem value="ativo">
                              <Chip label="Ativo" color="success" size="small" />
                            </MenuItem>
                            <MenuItem value="crm">
                              <Chip
                                label="CRM"
                                size="small"
                                sx={{
                                  backgroundColor: '#FFD700',
                                  color: '#000',
                                  fontWeight: 600,
                                  '& .MuiChip-label': {
                                    color: '#000'
                                  }
                                }}
                              />
                            </MenuItem>
                          </Select>
                        </FormControl>
                      </Permission>
                    </TableCell>
                    <TableCell>
                      {/* Flag Matriz/Filial + tooltip */}
                      <StructureFlag customer={customer} />
                    </TableCell>
                    <TableCell>{new Date(customer.createdAt).toLocaleDateString('pt-BR')}</TableCell>
                    <TableCell align="right">
                      <Permission rule={['customers.read', 'customers.update', 'customers.delete']}>
                        <IconButton onClick={(e) => handleMenuOpen(e, customer)} size="small">
                          <MoreVertIcon />
                        </IconButton>
                      </Permission>
                    </TableCell>
                  </TableRow>
                ))
              )}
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
          labelRowsPerPage="Linhas por página:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count !== -1 ? count : `mais de ${to}`}`}
        />
      </Card>

      {/* Menu de ações */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <Permission rule="customers.read">
          <MenuItem onClick={handleView}>
            <ListItemIcon>
              <ViewIcon />
            </ListItemIcon>
            <ListItemText>Visualizar</ListItemText>
          </MenuItem>
        </Permission>
        <Permission rule="customers.update">
          <MenuItem onClick={handleEdit}>
            <ListItemIcon>
              <EditIcon />
            </ListItemIcon>
            <ListItemText>Editar</ListItemText>
          </MenuItem>
        </Permission>
        <Permission rule="customers.delete">
          <MenuItem onClick={handleDeleteClick} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <DeleteIcon />
            </ListItemIcon>
            <ListItemText>Excluir</ListItemText>
          </MenuItem>
        </Permission>
      </Menu>

      {/* Dialog de confirmação de exclusão */}
      <Dialog open={deleteDialog} onClose={handleDeleteCancel}>
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <Typography>
            Tem certeza que deseja excluir o cliente "{selectedCustomer?.displayName}"? Esta ação não pode ser desfeita.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancelar</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Excluir
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
