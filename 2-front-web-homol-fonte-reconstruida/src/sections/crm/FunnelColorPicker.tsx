import { useRef } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import CheckOutlined from '@ant-design/icons/CheckOutlined';
import BgColorsOutlined from '@ant-design/icons/BgColorsOutlined';

/** Cores sugeridas para funis (legíveis no Kanban e nos cards). */
export const FUNNEL_COLOR_PRESETS = [
  '#3861FB',
  '#52C41A',
  '#13C2C2',
  '#722ED1',
  '#EB2F96',
  '#FA8C16',
  '#FAAD14',
  '#FF4D4F',
  '#2F54EB',
  '#595959',
  '#08979C',
  '#237804'
] as const;

const DEFAULT_FUNNEL_COLOR = FUNNEL_COLOR_PRESETS[1];

function expandShortHex(hex: string): string {
  if (/^#[0-9a-fA-F]{3}$/.test(hex)) {
    const h = hex.slice(1);
    return `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`.toUpperCase();
  }
  return hex.toUpperCase();
}

function hslToHex(h: number, s = 80, l = 50): string {
  const sat = s / 100;
  const lig = l / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

/** Converte cor salva (hex ou hsl legado do slider) para #RRGGBB. */
export function parseFunnelColor(color?: string): string {
  if (!color || typeof color !== 'string') return DEFAULT_FUNNEL_COLOR;
  const t = color.trim();
  if (/^#[0-9a-fA-F]{6}$/i.test(t)) return expandShortHex(t);
  if (/^#[0-9a-fA-F]{3}$/i.test(t)) return expandShortHex(t);
  const hslMatch = t.match(/hsla?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%/i);
  if (hslMatch) {
    return hslToHex(
      Math.max(0, Math.min(360, parseFloat(hslMatch[1]))),
      parseFloat(hslMatch[2]),
      parseFloat(hslMatch[3])
    );
  }
  return DEFAULT_FUNNEL_COLOR;
}

export function normalizeHexInput(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;
  const withHash = raw.startsWith('#') ? raw : `#${raw}`;
  if (/^#[0-9a-fA-F]{6}$/i.test(withHash)) return withHash.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/i.test(withHash)) return expandShortHex(withHash);
  return null;
}

type Props = {
  value: string;
  onChange: (color: string) => void;
};

export default function FunnelColorPicker({ value, onChange }: Props) {
  const theme = useTheme();
  const nativeInputRef = useRef<HTMLInputElement>(null);
  const hex = parseFunnelColor(value);

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'
      }}
    >
      <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>
        Cor do funil
      </Typography>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ mb: 2 }}>
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: 2,
            bgcolor: hex,
            border: `2px solid ${theme.palette.divider}`,
            boxShadow: theme.shadows[2],
            flexShrink: 0
          }}
        />
        <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
          <TextField
            size="small"
            label="Código hex"
            value={hex}
            onChange={(e) => {
              const next = normalizeHexInput(e.target.value);
              if (next) onChange(next);
            }}
            placeholder="#52C41A"
            slotProps={{
              htmlInput: { maxLength: 7, style: { fontFamily: 'monospace' } }
            }}
          />
          <Button
            size="small"
            variant="outlined"
            startIcon={<BgColorsOutlined />}
            onClick={() => nativeInputRef.current?.click()}
          >
            Abrir seletor de cores
          </Button>
          <input
            ref={nativeInputRef}
            type="color"
            value={hex}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            style={{ position: 'absolute', width: 0, height: 0, opacity: 0, pointerEvents: 'none' }}
            aria-hidden
          />
        </Stack>
      </Stack>

      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
        Cores sugeridas
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, alignItems: 'center' }}>
        {FUNNEL_COLOR_PRESETS.map((preset) => {
          const selected = preset.toUpperCase() === hex.toUpperCase();
          const swatchSize = 36;
          return (
            <Tooltip key={preset} title={preset}>
              <Box
                component="button"
                type="button"
                onClick={() => onChange(preset)}
                aria-label={`Cor ${preset}`}
                aria-pressed={selected}
                sx={{
                  width: swatchSize,
                  height: swatchSize,
                  minWidth: swatchSize,
                  minHeight: swatchSize,
                  p: 0,
                  m: 0,
                  flexShrink: 0,
                  border: 'none',
                  borderRadius: '50%',
                  bgcolor: preset,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: selected
                    ? `0 0 0 2px ${theme.palette.background.paper}, 0 0 0 4px ${theme.palette.primary.main}`
                    : `inset 0 0 0 1px ${theme.palette.divider}`,
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  '&:hover': {
                    transform: 'scale(1.08)'
                  }
                }}
              >
                {selected && (
                  <CheckOutlined
                    style={{
                      fontSize: 16,
                      color: theme.palette.getContrastText(preset)
                    }}
                  />
                )}
              </Box>
            </Tooltip>
          );
        })}
      </Box>
    </Box>
  );
}
