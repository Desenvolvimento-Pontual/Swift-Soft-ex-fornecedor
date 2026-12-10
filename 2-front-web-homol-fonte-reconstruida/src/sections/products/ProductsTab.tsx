import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Tooltip from 'components/@extended/Tooltip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Theme } from '@mui/material/styles';

import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';

import useDebounced from 'utils/useDebounced';
import {
  listProducts,
  getProduct,
  deleteProduct,
  type Product
} from 'api/products';
import { openSnackbar } from 'api/snackbar';
import Permission from 'components/Permission';
import ProductFormDialog from 'sections/products/ProductFormDialog';
import ConfirmDeleteDialog from 'components/ConfirmDeleteDialog';

export default function ProductsTab() {
  const [items, setItems] = useState<Product[]>([]);
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounced(search, 300);
  const [loading, setLoading] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editInitial, setEditInitial] = useState<Partial<Product> | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'));

  async function load() {
    try {
      setLoading(true);
      const res = await listProducts({
        page: page + 1,
        limit,
        search: debouncedSearch.trim() || undefined
      });
      setItems(res.data ?? []);
      setTotal(res.pagination?.total ?? 0);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao carregar produtos',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [page, limit, debouncedSearch]);

  const openCreate = () => {
    setEditId(null);
    setEditInitial(null);
    setFormOpen(true);
  };

  const openEdit = async (id: string) => {
    try {
      setEditId(id);
      const p = await getProduct(id);
      setEditInitial({
        name: p.name,
        code: p.code ?? '',
        description: p.description ?? '',
        active: p.active ?? true
      });
      setFormOpen(true);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Não foi possível carregar o produto',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    }
  };

  const requestDelete = (p: Product) => {
    setDeleteTarget({ id: p.id, name: p.name });
    setDeleteOpen(true);
  };

  return (
    <Box>
      <Stack
        direction={isMobile ? 'column' : 'row'}
        spacing={isMobile ? 2 : 1.5}
        sx={{ p: 2, pb: 1 }}
        alignItems={isMobile ? 'stretch' : 'center'}
      >
        <TextField
          label="Buscar por nome ou código"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          placeholder="Digite para buscar..."
          sx={{ minWidth: isMobile ? '100%' : 280, flex: isMobile ? 'none' : 1 }}
        />
        <Stack direction="row" spacing={1}>
          <Permission rule="products.create">
            <Button variant="contained" startIcon={<PlusOutlined />} onClick={openCreate}>
              Novo Produto
            </Button>
          </Permission>
        </Stack>
      </Stack>

      <Divider />

      <TableContainer>
        <Table size="small" sx={{ '& td, & th': { whiteSpace: 'nowrap' } }}>
          <TableHead>
            <TableRow>
              <TableCell>Nome</TableCell>
              <TableCell>Código</TableCell>
              <TableCell>Descrição</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell>
                  <Stack>
                    <Typography fontWeight={600}>{p.name}</Typography>
                    {p.createdAt && (
                      <Typography variant="caption" color="text.secondary">
                        Criado em {new Date(p.createdAt).toLocaleString('pt-BR')}
                      </Typography>
                    )}
                  </Stack>
                </TableCell>
                <TableCell>{p.code || '—'}</TableCell>
                <TableCell sx={{ maxWidth: 320 }}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {p.description || '—'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={p.active !== false ? 'Ativo' : 'Inativo'}
                    color={p.active !== false ? 'success' : 'default'}
                    variant="outlined"
                  />
                </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Permission rule="products.update">
                          <Tooltip title="Editar">
                            <IconButton color="secondary" onClick={() => openEdit(p.id)}>
                              <EditOutlined />
                            </IconButton>
                          </Tooltip>
                        </Permission>
                        <Permission rule="products.delete">
                          <Tooltip title="Excluir">
                            <IconButton color="error" onClick={() => requestDelete(p)}>
                              <DeleteOutlined />
                            </IconButton>
                          </Tooltip>
                        </Permission>
                      </Stack>
                    </TableCell>
              </TableRow>
            ))}
            {!items.length && (
              <TableRow>
                <TableCell colSpan={5}>
                  <Stack alignItems="center" sx={{ py: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      {loading ? 'Carregando...' : 'Nenhum produto encontrado.'}
                    </Typography>
                  </Stack>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Divider />

      <Stack direction="row" justifyContent="center" sx={{ p: isMobile ? 1 : 2 }}>
        <TablePagination
          component="div"
          rowsPerPageOptions={isMobile ? [5, 10] : [5, 10, 20, 50]}
          count={total}
          rowsPerPage={limit}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          onRowsPerPageChange={(e) => {
            setLimit(parseInt(e.target.value, 10));
            setPage(0);
          }}
          labelRowsPerPage={isMobile ? 'Por página' : 'Linhas por página'}
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} de ${count !== -1 ? count : `mais de ${to}`}`
          }
        />
      </Stack>

      <ProductFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingId={editId}
        initial={editInitial ?? undefined}
        onSaved={load}
      />

      <ConfirmDeleteDialog
        open={deleteOpen}
        onCancel={() => {
          if (deleting) return;
          setDeleteOpen(false);
          setDeleteTarget(null);
        }}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            setDeleting(true);
            const response = await deleteProduct(deleteTarget.id);
            openSnackbar({
              open: true,
              message: response.message || 'Produto removido!',
              variant: 'alert',
              alert: { color: 'success' }
            } as any);
            if (items.length === 1 && page > 0) setPage((p) => p - 1);
            else load();
          } catch (err: any) {
            openSnackbar({
              open: true,
              message: err?.response?.data?.message || 'Não foi possível remover',
              variant: 'alert',
              alert: { color: 'error' }
            } as any);
          } finally {
            setDeleting(false);
            setDeleteOpen(false);
            setDeleteTarget(null);
          }
        }}
        loading={deleting}
        title="Remover produto"
        description={
          <span>
            Esta ação <b>não pode ser desfeita</b>. Deseja remover o produto <b>{deleteTarget?.name}</b>?
          </span>
        }
      />
    </Box>
  );
}
