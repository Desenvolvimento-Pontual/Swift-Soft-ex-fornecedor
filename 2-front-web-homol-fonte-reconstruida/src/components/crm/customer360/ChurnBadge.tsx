import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

import { churnChipColor, churnLevelLabel, resolveChurnVisualLevel } from './churnStyles';

type ChurnBadgeProps = {
  status?: string | null;
  statusLabel?: string;
  score?: number | null;
  size?: 'small' | 'medium';
  showScore?: boolean;
};

export default function ChurnBadge({ status, statusLabel, score, size = 'small', showScore = true }: ChurnBadgeProps) {
  const level = resolveChurnVisualLevel(status);
  const label = churnLevelLabel(level, statusLabel);

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
      <Chip size={size} label={label} color={churnChipColor(level)} variant={level === 'unknown' ? 'outlined' : 'filled'} />
      {showScore && score != null && (
        <Typography variant="caption" color="text.secondary">
          Score {Math.round(score)}/100
        </Typography>
      )}
    </Box>
  );
}
