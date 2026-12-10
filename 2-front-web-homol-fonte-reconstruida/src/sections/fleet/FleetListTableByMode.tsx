import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';

import Permission from 'components/Permission';
import type { Truck } from 'api/trucks';

import {
  FLEET_LIST_EMPTY_MESSAGE,
  fleetListColumnCount,
  getCapacityLabel,
  getCompartmentsSummary,
  getDriverDisplayLabel,
  getFleetNameForRow,
  getTankIdentifier,
  getTankName,
  getTiresSummary
} from './fleetListRowHelpers';
import type { FleetListViewMode } from './fleetListTypes';

type Props = {
  viewMode: FleetListViewMode;
  fleetNameById: Record<string, string>;
  search: string;
  onSearchChange: (value: string) => void;
  canCreate: boolean;
  loading: boolean;
  items: Truck[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (newPage: number) => void;
  onRowsPerPageChange: (rows: number) => void;
  driverNameById: Record<string, string>;
  /** Aba Frotas: fluxo completo (modal principal). */
  onCreate: () => void;
  /** Abas específicas: cadastro rápido isolado. */
  onQuickCreateTruck?: () => void;
  onQuickCreateTank?: () => void;
  onQuickCreateTire?: () => void;
  onView: (truckId: string) => void;
  onEdit: (truckId: string) => void;
  onDelete: (truck: Truck) => void;
};


function TruckStatusChip({ truck }: { truck: Truck }) {
  const rawStatus = String(truck.status ?? '').toLowerCase();
  const isUnavailableByStatus = rawStatus.includes('indispon') || ['inactive', 'maintenance', 'blocked'].includes(rawStatus);
  const isAvailableByStatus = rawStatus.includes('dispon') || rawStatus === 'active';
  const resolvedAvailable =
    typeof truck.available === 'boolean'
      ? truck.available
      : isUnavailableByStatus
        ? false
        : isAvailableByStatus
          ? true
          : null;
  if (resolvedAvailable === null) return '—';
  return <Chip size="small" label={resolvedAvailable ? 'Disponível' : 'Indisponível'} color={resolvedAvailable ? 'success' : 'error'} />;
}

function TruckObsCell({ truck }: { truck: Truck }) {
  const rawStatus = String(truck.status ?? '').toLowerCase();
  const isUnavailableByStatus = rawStatus.includes('indispon') || ['inactive', 'maintenance', 'blocked'].includes(rawStatus);
  const resolvedUnavailable = typeof truck.available === 'boolean' ? !truck.available : isUnavailableByStatus;
  const t = truck as Record<string, unknown>;
  const text = String(truck.observacao ?? t.obs ?? t.motivoIndisponibilidade ?? t.statusReason ?? '').trim();
  if (!resolvedUnavailable || !text) return '—';
  return (
    <Typography variant="body2" color="text.secondary" noWrap title={text}>
      {text.length > 48 ? `${text.slice(0, 48)}…` : text}
    </Typography>
  );
}

function TireStatusChip({ status }: { status: unknown }) {
  const s = String(status ?? '').trim().toLowerCase();
  if (!s) return '—';
  const labelByStatus: Record<string, string> = {
    installed: 'Instalado',
    stock: 'Estoque',
    maintenance: 'Manutenção',
    inactive: 'Inativo',
    damaged: 'Danificado',
    discarded: 'Descartado'
  };
  const label = labelByStatus[s] ?? s;
  const colorByStatus: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
    installed: 'success',
    stock: 'default',
    maintenance: 'warning',
    inactive: 'warning',
    damaged: 'error',
    discarded: 'error'
  };
  return <Chip size="small" label={label} color={colorByStatus[s] ?? 'default'} />;
}

function RowActions({
  truck,
  onView,
  onEdit,
  onDelete
}: {
  truck: Truck;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (t: Truck) => void;
}) {
  return (
    <TableCell align="right">
      <Permission rule={['fleet.logistics.read', 'fleet.trucks.read']}>
        <IconButton size="small" onClick={() => onView(truck.id)} aria-label="Visualizar detalhes">
          <EyeOutlined />
        </IconButton>
      </Permission>
      <Permission rule={['fleet.logistics.read', 'fleet.trucks.update']}>
        <IconButton size="small" onClick={() => onEdit(truck.id)}>
          <EditOutlined />
        </IconButton>
      </Permission>
      <Permission rule={['fleet.logistics.read', 'fleet.trucks.delete']}>
        <IconButton size="small" color="error" onClick={() => onDelete(truck)}>
          <DeleteOutlined />
        </IconButton>
      </Permission>
    </TableCell>
  );
}

export default function FleetListTableByMode({
  viewMode,
  fleetNameById,
  search,
  onSearchChange,
  canCreate,
  loading,
  items,
  total,
  page,
  limit,
  onPageChange,
  onRowsPerPageChange,
  driverNameById,
  onCreate,
  onQuickCreateTruck,
  onQuickCreateTank,
  onQuickCreateTire,
  onView,
  onEdit,
  onDelete
}: Props) {
  const colSpan = fleetListColumnCount(viewMode);
  const visibleItems = items;

  const handlePrimaryAdd = () => {
    if (viewMode === 'trucks' && onQuickCreateTruck) {
      onQuickCreateTruck();
      return;
    }
    if (viewMode === 'tank' && onQuickCreateTank) {
      onQuickCreateTank();
      return;
    }
    if (viewMode === 'tires' && onQuickCreateTire) {
      onQuickCreateTire();
      return;
    }
    onCreate();
  };

  return (
    <>
      <Box
        sx={{
          mb: 2,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { sm: 'center' },
          justifyContent: 'space-between',
          gap: 1.5
        }}
      >
        <TextField
          size="small"
          placeholder={viewMode === 'tank' ? 'Buscar tanque...' : viewMode === 'tires' ? 'Buscar pneu...' : 'Buscar por placa ou motorista...'}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined />
              </InputAdornment>
            )
          }}
          sx={{ minWidth: { xs: '100%', sm: 320 } }}
        />
        <Permission rule={['fleet.logistics.read', 'fleet.trucks.create']}>
          <Button variant="contained" startIcon={<PlusOutlined />} onClick={handlePrimaryAdd} disabled={!canCreate}>
            Cadastrar
          </Button>
        </Permission>
      </Box>

      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            {viewMode === 'fleets' && (
              <TableRow>
                <TableCell>Frota</TableCell>
                <TableCell>Caminhão</TableCell>
                <TableCell>Motorista</TableCell>
                <TableCell>Tanque</TableCell>
                <TableCell sx={{ minWidth: 200 }}>Compartimentos</TableCell>
                <TableCell sx={{ minWidth: 160 }}>Pneus</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Obs.</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            )}
            {viewMode === 'trucks' && (
              <TableRow>
                <TableCell>Motorista</TableCell>
                <TableCell>Placa</TableCell>
                <TableCell>Modelo</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Obs.</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            )}
            {viewMode === 'tank' && (
              <TableRow>
                <TableCell>Tanque</TableCell>
                <TableCell>Identificador</TableCell>
                <TableCell>Capacidade</TableCell>
                <TableCell sx={{ minWidth: 220 }}>Compartimentos</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            )}
            {viewMode === 'tires' && (
              <TableRow>
                <TableCell>Eixo</TableCell>
                <TableCell>Lado</TableCell>
                <TableCell>Montagem</TableCell>
                <TableCell>Status</TableCell>
                <TableCell sx={{ minWidth: 220 }}>Detalhes</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            )}
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={colSpan} align="center">
                  <CircularProgress size={20} />
                </TableCell>
              </TableRow>
            ) : visibleItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colSpan}>
                  <Typography variant="body2" color="text.secondary">
                    {FLEET_LIST_EMPTY_MESSAGE[viewMode]}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              visibleItems.map((truck) => (
                <TableRow key={truck.id} hover>
                  {viewMode === 'fleets' && (
                    <>
                      <TableCell>{getFleetNameForRow(truck, fleetNameById)}</TableCell>
                      <TableCell>{(truck.plate ?? '—') + (truck.model ? ` · ${truck.model}` : '')}</TableCell>
                      <TableCell>{getDriverDisplayLabel(truck, driverNameById)}</TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap title={getTankName(truck)}>
                          {getTankName(truck)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'normal' }}>
                          {getCompartmentsSummary(truck)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'normal' }}>
                          {getTiresSummary(truck)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <TruckStatusChip truck={truck} />
                      </TableCell>
                      <TableCell sx={{ maxWidth: 200 }}>
                        <TruckObsCell truck={truck} />
                      </TableCell>
                      <RowActions truck={truck} onView={onView} onEdit={onEdit} onDelete={onDelete} />
                    </>
                  )}
                  {viewMode === 'trucks' && (
                    <>
                      <TableCell>{getDriverDisplayLabel(truck, driverNameById)}</TableCell>
                      <TableCell>{truck.plate ?? '—'}</TableCell>
                      <TableCell>{truck.model ?? '—'}</TableCell>
                      <TableCell>
                        <TruckStatusChip truck={truck} />
                      </TableCell>
                      <TableCell sx={{ maxWidth: 220 }}>
                        <TruckObsCell truck={truck} />
                      </TableCell>
                      <RowActions truck={truck} onView={onView} onEdit={onEdit} onDelete={onDelete} />
                    </>
                  )}
                  {viewMode === 'tank' && (
                    <>
                      <TableCell>{getTankName(truck)}</TableCell>
                      <TableCell>{getTankIdentifier(truck)}</TableCell>
                      <TableCell>{getCapacityLabel(truck)}</TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'normal' }}>
                          {getCompartmentsSummary(truck)}
                        </Typography>
                      </TableCell>
                      <RowActions truck={truck} onView={onView} onEdit={onEdit} onDelete={onDelete} />
                    </>
                  )}
                  {viewMode === 'tires' && (
                    (() => {
                      const t = (((truck as any).tires ?? [])[0] ?? {}) as any;
                      const side = t.side === 'left' ? 'Esquerdo' : t.side === 'right' ? 'Direito' : '—';
                      const assembly = t.assemblyType === 'single' ? 'Simples' : t.assemblyType === 'dual' ? 'Duplo' : '—';
                      const details = [t.brand, t.model, t.code || t.serialNumber].filter(Boolean).join(' · ') || '—';
                      return (
                        <>
                          <TableCell>{t.axleNumber ?? '—'}</TableCell>
                          <TableCell>{side}</TableCell>
                          <TableCell>{assembly}</TableCell>
                          <TableCell>
                            <TireStatusChip status={t.status} />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'normal' }}>
                              {details}
                            </Typography>
                          </TableCell>
                          <RowActions truck={truck} onView={onView} onEdit={onEdit} onDelete={onDelete} />
                        </>
                      );
                    })()
                  )}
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
        onPageChange={(_, newPage) => onPageChange(newPage)}
        rowsPerPage={limit}
        onRowsPerPageChange={(e) => onRowsPerPageChange(parseInt(e.target.value, 10))}
        rowsPerPageOptions={[5, 10, 20, 50]}
      />
    </>
  );
}
