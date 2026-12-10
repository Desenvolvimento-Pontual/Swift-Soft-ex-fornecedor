import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import type { ReactNode } from 'react';

type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  ctaLabel?: string;
  onCta?: () => void;
};

export default function EmptyState({ icon, title, description, ctaLabel, onCta }: EmptyStateProps) {
  return (
    <Box sx={{ py: 4, px: 2, textAlign: 'center' }}>
      {icon && (
        <Box sx={{ mb: 1.5, color: 'text.disabled', fontSize: 40, display: 'flex', justifyContent: 'center' }}>
          {icon}
        </Box>
      )}
      <Typography variant="subtitle1" color="text.secondary">
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 420, mx: 'auto' }}>
          {description}
        </Typography>
      )}
      {ctaLabel && onCta && (
        <Button variant="outlined" size="small" sx={{ mt: 2 }} onClick={onCta}>
          {ctaLabel}
        </Button>
      )}
    </Box>
  );
}
