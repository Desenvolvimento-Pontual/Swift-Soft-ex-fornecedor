import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Skeleton from '@mui/material/Skeleton';
import Box from '@mui/material/Box';

type KpiCardProps = {
  label: string;
  value: string;
  subValue?: string;
  deltaPct?: number | null;
  loading?: boolean;
};

function formatDelta(pct?: number | null): string | null {
  if (pct == null || !Number.isFinite(pct)) return null;
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
}

function deltaColor(pct?: number | null): 'success.main' | 'error.main' | 'text.secondary' {
  if (pct == null || !Number.isFinite(pct) || pct === 0) return 'text.secondary';
  return pct > 0 ? 'success.main' : 'error.main';
}

export default function KpiCard({ label, value, subValue, deltaPct, loading }: KpiCardProps) {
  const delta = formatDelta(deltaPct);

  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
          {label}
        </Typography>
        {loading ? (
          <>
            <Skeleton width="70%" height={32} />
            <Skeleton width="50%" />
          </>
        ) : (
          <>
            <Typography variant="h5" fontWeight={700}>
              {value}
            </Typography>
            {subValue && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {subValue}
              </Typography>
            )}
            {delta && (
              <Box sx={{ mt: 0.5 }}>
                <Typography variant="caption" sx={{ color: deltaColor(deltaPct) }}>
                  {delta} vs período anterior
                </Typography>
              </Box>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
