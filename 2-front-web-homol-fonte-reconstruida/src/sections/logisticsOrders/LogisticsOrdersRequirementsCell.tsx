import type { ReactNode } from 'react';

import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme, alpha } from '@mui/material/styles';
import LockOutlined from '@ant-design/icons/LockOutlined';
import DropboxOutlined from '@ant-design/icons/DropboxOutlined';

import type { LogisticsOrderNegotiation } from 'types/logisticsOrders';

function RequirementItem({ value, icon, label }: { value: string | undefined; icon: ReactNode; label: string }) {
  const theme = useTheme();
  if (!value) return null;
  return (
    <Tooltip title={label} arrow placement="top">
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 32,
          height: 32,
          borderRadius: 1,
          bgcolor: alpha(theme.palette.primary.main, 0.1),
          color: theme.palette.primary.main,
          cursor: 'default',
          transition: 'all 0.2s',
          '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.2) }
        }}
      >
        {icon}
      </Box>
    </Tooltip>
  );
}

const RulerIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
    <path d="M2 3L14 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M3.5 4.5L4.5 5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M5.5 6L6.5 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M7.5 7.5L8.5 8.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M9.5 9L10.5 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M11.5 10.5L12.5 11.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const AdditiveIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
    <path
      d="M12 21.35C12 21.35 6 15.11 6 10.5C6 7.19 8.69 4.5 12 4.5C15.31 4.5 18 7.19 18 10.5C18 15.11 12 21.35 12 21.35Z"
      fill="currentColor"
    />
    <path
      d="M8.5 11.5C8.5 11.5 5 8.5 5 5.5C5 3.57 6.57 2 8.5 2C10.43 2 12 3.57 12 5.5C12 8.5 8.5 11.5 8.5 11.5Z"
      fill="currentColor"
      opacity={0.9}
    />
  </svg>
);

type Props = {
  negotiation?: LogisticsOrderNegotiation | null;
};

export default function LogisticsOrdersRequirementsCell({ negotiation }: Props) {
  const theme = useTheme();
  if (!negotiation) return <Typography variant="body2">—</Typography>;

  const requirements: ReactNode[] = [];

  const flushSelectorMap: Record<string, { icon: ReactNode; label: string }> = {
    'BOCA SELADA': { icon: <LockOutlined style={{ fontSize: 16 }} />, label: 'Boca selada' },
    BOMBINHA: { icon: <DropboxOutlined style={{ fontSize: 16 }} />, label: 'Bombinha' }
  };

  const flush = negotiation.flushSelector as string | undefined;
  if (flush && flushSelectorMap[flush]) {
    const info = flushSelectorMap[flush];
    requirements.push(<RequirementItem key="flush" value={flush} icon={info.icon} label={info.label} />);
  }

  const hose = negotiation.hoseRequirement as string | undefined;
  if (hose && hose === 'EXTENDIDO (30m +)') {
    requirements.push(<RequirementItem key="hose" value={hose} icon={RulerIcon} label="Mangueira estendida (30m+)" />);
  }

  const additiveMap: Record<string, { icon: ReactNode; label: string }> = {
    ADTIVADA: { icon: AdditiveIcon, label: 'Aditivada' },
    'ADITIVAÇÃO NO CAMINHÃO': { icon: AdditiveIcon, label: 'Aditivação no caminhão' },
    'FRASCO DE ADITIVO': { icon: AdditiveIcon, label: 'Frasco de aditivo' }
  };

  const additive = negotiation.additive as string | undefined;
  if (additive && additiveMap[additive]) {
    const info = additiveMap[additive];
    requirements.push(<RequirementItem key="additive" value={additive} icon={info.icon} label={info.label} />);
  }

  if (requirements.length === 0) {
    return (
      <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
        —
      </Typography>
    );
  }

  return (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
      {requirements}
    </Box>
  );
}
