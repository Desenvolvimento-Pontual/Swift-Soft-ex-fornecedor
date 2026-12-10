// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - TOOLTIP ||============================== //

export default function Tooltip(theme: Theme) {
  const bgBlue = theme.palette.primary.main;
  const textWhite = '#ffffff';

  return {
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: `${bgBlue} !important`,
          backgroundImage: 'none !important',
          color: textWhite,
          borderRadius: theme.shape.borderRadius,
          fontSize: '0.75rem',
          padding: '8px 12px',
          boxShadow: theme.shadows[8],
          border: '1px solid rgba(255,255,255,0.12)'
        },
        arrow: { color: bgBlue }
      }
    }
  };
}
