import BorderOuterOutlined from '@ant-design/icons/BorderOuterOutlined';
import BoxPlotOutlined from '@ant-design/icons/BoxPlotOutlined';
import TruckOutlined from '@ant-design/icons/TruckOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import type { FleetListViewMode } from './fleetListTypes';

type Props = {
  value: FleetListViewMode;
  onChange: (mode: FleetListViewMode) => void;
};

/** Mesmo padrão do `pages/dashboard/index.tsx` (Card + Tabs com px/pt). */
export default function FleetListTabs({ value, onChange }: Props) {
  return (
    <Card sx={{ mb: 2 }}>
      <Tabs
        value={value}
        onChange={(_, v: FleetListViewMode) => onChange(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ px: 2, pt: 1 }}
      >
        <Tab value="fleets" label="Frotas" />
        <Tab
          value="trucks"
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TruckOutlined /> <span>Caminhões</span>
            </Box>
          }
        />
        <Tab
          value="tank"
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <BoxPlotOutlined /> <span>Tanques</span>
            </Box>
          }
        />
        <Tab
          value="tires"
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <BorderOuterOutlined /> <span>Pneus</span>
            </Box>
          }
        />
      </Tabs>
    </Card>
  );
}
