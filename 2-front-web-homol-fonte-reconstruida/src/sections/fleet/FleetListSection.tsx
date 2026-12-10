import Card from '@mui/material/Card';

import type { Truck } from 'api/trucks';

import FleetListTableByMode from './FleetListTableByMode';
import type { FleetListViewMode } from './fleetListTypes';

export type { FleetListViewMode } from './fleetListTypes';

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
  onCreate: () => void;
  onQuickCreateTruck?: () => void;
  onQuickCreateTank?: () => void;
  onQuickCreateTire?: () => void;
  onView: (truckId: string) => void;
  onEdit: (truckId: string) => void;
  onDelete: (truck: Truck) => void;
};

/** Card + listagem; abas em `FleetListTabs`; dados em `fleetListRowHelpers` + `FleetListTableByMode`. */
export default function FleetListSection(props: Props) {
  return (
    <Card sx={{ p: 2 }}>
      <FleetListTableByMode {...props} />
    </Card>
  );
}
