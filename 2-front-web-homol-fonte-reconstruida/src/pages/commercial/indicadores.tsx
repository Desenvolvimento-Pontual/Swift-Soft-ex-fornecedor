import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { useTheme } from '@mui/material/styles';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';

import FundProjectionScreenOutlined from '@ant-design/icons/FundProjectionScreenOutlined';

import {
  fetchInvestingSummary,
  normalizeInvestingAsset,
  normalizeInvestingNewsItem,
  type InvestingNewsItem,
  type InvestingAsset
} from 'api/indicators';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { openSnackbar } from 'api/snackbar';

export default function CommercialIndicatorsPage() {
  const theme = useTheme();
  const primary = theme.palette.primary.main;

  const [news, setNews] = useState<InvestingNewsItem[]>([]);
  const [assets, setAssets] = useState<InvestingAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMoreNews, setHasMoreNews] = useState(false);
  const [chartPeriod, setChartPeriod] = useState<'day' | 'week' | 'month'>('day');
  const [selectedAssetCodes, setSelectedAssetCodes] = useState<string[]>([]);
  const [flashingAssetKeys, setFlashingAssetKeys] = useState<string[]>([]);
  const [lastAppliedSnapshotAt, setLastAppliedSnapshotAt] = useState<string>('');
  const [lastPollAt, setLastPollAt] = useState<string>('');
  const [lastSocketAt, setLastSocketAt] = useState<string>('');
  const [lastIgnoredSnapshotAt, setLastIgnoredSnapshotAt] = useState<string>('');
  const prevAssetsRef = useRef<InvestingAsset[]>([]);
  const lastSnapshotTsRef = useRef<number>(0);

  const formatChangeAbs = (value: any): string | null => {
    if (value == null) return null;
    if (typeof value === 'number') {
      const sign = value > 0 ? '+' : '';
      return `${sign}${value.toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`;
    }
    const s = String(value).trim();
    return s ? s : null;
  };

  const formatChangePct = (value: any): string | null => {
    if (value == null) return null;

    if (typeof value === 'string') {
      const s = value.trim();
      if (!s) return null;
      // Se já vier com '%' (ex.: "(+3,20%)"), padroniza para "(+3,20%)"
      if (s.includes('%')) {
        const inner = s.replace(/\s+/g, '').replace(/^[()]+|[()]+$/g, '');
        return `(${inner})`;
      }
    }

    let n: number | undefined;
    if (typeof value === 'number') {
      n = Number.isFinite(value) ? value : undefined;
    } else if (typeof value === 'string') {
      const cleaned = value
        .trim()
        .replace(/[()]/g, '')
        .replace(/%/g, '')
        .replace(/\s+/g, '')
        .replace(/\./g, '')
        .replace(',', '.');
      const parsed = Number(cleaned);
      n = Number.isFinite(parsed) ? parsed : undefined;
    }
    if (n == null) return null;

    const abs = Math.abs(n);
    // fração -> percentual
    if (abs > 0 && abs < 1) n = n * 100;
    // percent * 100 -> percent (ex.: 546 => 5,46)
    if (abs >= 100 && abs <= 10000) n = n / 100;

    const sign = n > 0 ? '+' : '';
    const txt = n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `(${sign}${txt}%)`;
  };

  const getSnapshotTs = (list: InvestingAsset[]): number => {
    let max = 0;
    for (const a of list || []) {
      const raw = (a.time as string | undefined) || (a.updatedAt as string | undefined);
      if (!raw) continue;
      const ts = new Date(raw).getTime();
      if (!Number.isNaN(ts)) max = Math.max(max, ts);
    }
    return max || Date.now();
  };

  const applyAssetsUpdate = (nextAssets: InvestingAsset[], snapshotTs?: number) => {
    const incomingTs = snapshotTs ?? getSnapshotTs(nextAssets);
    // Protege contra "corrida": não deixa um snapshot mais velho sobrescrever o mais novo
    if (incomingTs < lastSnapshotTsRef.current) {
      setLastIgnoredSnapshotAt(new Date().toLocaleTimeString('pt-BR'));
      return;
    }
    lastSnapshotTsRef.current = incomingTs;
    setLastAppliedSnapshotAt(new Date(incomingTs).toLocaleTimeString('pt-BR'));

    const prevAssets = prevAssetsRef.current || [];
    const changedKeys: string[] = [];

    nextAssets.forEach((asset, index) => {
      const key =
        (asset.code || asset.symbol || asset.id || asset.name || String(index)) as string;
      const prev = prevAssets.find((a, i) => {
        const prevKey =
          (a.code || a.symbol || a.id || a.name || String(i)) as string;
        return prevKey === key;
      });
      if (!prev) return;

      const fieldsToCheck: (keyof InvestingAsset)[] = [
        'last',
        'open',
        'high',
        'low',
        'change',
        'changePct',
        'volume'
      ];

      const changed = fieldsToCheck.some((field) => prev[field] !== asset[field]);
      if (changed) {
        changedKeys.push(key);
      }
    });

    setAssets(nextAssets);
    prevAssetsRef.current = nextAssets;

    if (changedKeys.length) {
      setFlashingAssetKeys((current) => {
        const merged = new Set([...current, ...changedKeys]);
        return Array.from(merged);
      });

      window.setTimeout(() => {
        setFlashingAssetKeys((current) =>
          current.filter((key) => !changedKeys.includes(key))
        );
      }, 3500);
    }
  };

  useEffect(() => {
    let intervalId: number | undefined;

    const load = async () => {
      try {
        setLastPollAt(new Date().toLocaleTimeString('pt-BR'));
        setLoading(true);
        const summary = await fetchInvestingSummary();
        const allNews = summary.news || [];
        const newsWithImage = allNews.filter((n: any) => {
          return (
            n?.image ||
            n?.imageUrl ||
            n?.thumbnail ||
            n?.thumb ||
            n?.urlToImage ||
            n?.img ||
            n?.photo
          );
        });
        setHasMoreNews(newsWithImage.length > 10);
        // Mantém sempre apenas as 10 notícias mais recentes com imagem
        setNews(newsWithImage.slice(0, 10));

        // Usa exatamente os ativos retornados pelo backend (dados históricos/base)
        const baseAssets = summary.assets || [];

        // Se o backend trouxer snapshot de "dados atuais" em summary.current.assets,
        // mescla esses valores nos ativos base, exatamente como fazemos para o WebSocket.
        const currentAssets = summary.current?.assets || [];
        let mergedAssets: InvestingAsset[] = baseAssets;
        if (Array.isArray(currentAssets) && currentAssets.length) {
          const getKey = (a: InvestingAsset): string =>
            (a.id || a.symbol || a.code || a.name || '')?.toString().toLowerCase();

          const currentMap = new Map<string, InvestingAsset>();
          currentAssets.forEach((a) => {
            currentMap.set(getKey(a), a);
          });

          mergedAssets = (baseAssets || []).map((asset) => {
            const key = getKey(asset);
            const current = currentMap.get(key);
            if (!current) return asset;
            return {
              ...asset,
              last: current.last ?? asset.last,
              open: current.open ?? asset.open,
              high: current.high ?? asset.high,
              low: current.low ?? asset.low,
              change: current.change ?? asset.change,
              changePct: current.changePct ?? asset.changePct,
              volume: current.volume ?? asset.volume,
              time: current.time ?? current.updatedAt ?? asset.time ?? asset.updatedAt
            };
          });
        }

        applyAssetsUpdate(mergedAssets, getSnapshotTs(mergedAssets));
      } catch (err: any) {
        openSnackbar({
          open: true,
          message:
            err?.response?.data?.message ||
            'Falha ao carregar dados do /webscraping/investing',
          variant: 'alert',
          alert: { color: 'error' }
        } as any);
      } finally {
        setLoading(false);
      }
    };

    load();
    // Atualiza automaticamente a cada 1 minuto usando o mesmo endpoint
    intervalId = window.setInterval(load, 60_000);

    return () => {
      if (intervalId) {
        window.clearInterval(intervalId);
      }
    };
  }, []);

  // Atualizações em tempo real via WebSocket (1x conexão por página)
  useEffect(() => {
    const apiUrl = import.meta.env.VITE_APP_API_URL || window.location.origin;
    const wsUrl = apiUrl.replace(/^http/, 'ws').replace(/\/+$/, '') + '/ws';

    let ws: WebSocket | null = null;

    const getKey = (a: InvestingAsset): string => {
      return (
        (a.id ||
          a.symbol ||
          a.code ||
          a.name ||
          '') as string
      )
        .toString()
        .toLowerCase();
    };

    try {
      ws = new WebSocket(wsUrl);
      ws.onmessage = (event) => {
        try {
          const outer = JSON.parse(event.data);
          const evt = outer?.event;
          const data = outer?.data;

          // Job de dados atuais: investing:current:update
          if (evt === 'investing:current:update' && data?.type === 'investing-current-update') {
            setLastSocketAt(new Date().toLocaleTimeString('pt-BR'));
            const snapshot = data.payload || {};
            const rawAssets = Array.isArray(snapshot.assets) ? snapshot.assets : [];
            const currentAssets = rawAssets.map(normalizeInvestingAsset);
            const snapshotTs = getSnapshotTs(currentAssets);

            // Mescla "dados atuais" nos ativos já carregados da tabela
            const currentMap = new Map<string, InvestingAsset>();
            currentAssets.forEach((a: InvestingAsset) => {
              currentMap.set(getKey(a), a);
            });

            const baseList = prevAssetsRef.current.length ? prevAssetsRef.current : assets;
            const merged: InvestingAsset[] = (baseList || []).map((asset) => {
              const key = getKey(asset);
              const current = currentMap.get(key);
              if (!current) return asset;
              return {
                ...asset,
                last: current.last ?? asset.last,
                open: current.open ?? asset.open,
                high: current.high ?? asset.high,
                low: current.low ?? asset.low,
                change: current.change ?? asset.change,
                changePct: current.changePct ?? asset.changePct,
                volume: current.volume ?? asset.volume,
                time: current.time ?? current.updatedAt ?? asset.time ?? asset.updatedAt
              };
            });

            applyAssetsUpdate(merged, snapshotTs);
          }
        } catch {
          // mensagem inválida, ignora
        }
      };
    } catch {
      // falha ao abrir websocket, apenas ignora (tela continua funcionando com HTTP)
    }

    return () => {
      try {
        ws?.close();
      } catch {
        // ignore
      }
    };
  }, [assets]);

  const assetsForChart = assets
    .filter((a) => a.high != null && a.low != null)
    .filter((a) => {
      if (!selectedAssetCodes.length) return true;
      const label = (a.code || a.symbol || a.id || a.name || '') as string;
      return selectedAssetCodes.includes(label);
    })
    .slice(
      0,
      chartPeriod === 'day' ? 8 : chartPeriod === 'week' ? 15 : 30
    );

  const assetsForTable = [...assets].sort((a, b) => {
    const normalize = (x: any) =>
      String(x || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const aName = normalize(a.name || a.symbol || a.code || a.id);
    const bName = normalize(b.name || b.symbol || b.code || b.id);

    const aIsDollar =
      /dolar|dólar/.test(aName) || /usd/.test(normalize(a.symbol || a.code));
    const bIsDollar =
      /dolar|dólar/.test(bName) || /usd/.test(normalize(b.symbol || b.code));

    if (aIsDollar === bIsDollar) return 0;
    return aIsDollar ? 1 : -1;
  });

  const paperSx = {
    p: 2,
    borderRadius: 2,
    background:
      theme.palette.mode === 'dark'
        ? 'rgba(50, 50, 55, 0.85)'
        : 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(12px)',
    border: `1px solid ${theme.palette.divider}`,
    boxShadow:
      theme.palette.mode === 'dark'
        ? '0 2px 12px rgba(0,0,0,0.4)'
        : '0 2px 12px rgba(0,0,0,0.08)'
  };

  return (
    <Box>
      <Box
        sx={{
          mb: 3,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          flexWrap: 'wrap'
        }}
      >
        <FundProjectionScreenOutlined style={{ color: primary, fontSize: 26 }} />
        <Box>
          <Typography variant="h4" fontWeight={600} color="text.primary">
            Indicadores de Mercado
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {lastAppliedSnapshotAt ? `Última atualização (Redis): ${lastAppliedSnapshotAt}` : ''}
            {lastPollAt ? ` • Último poll: ${lastPollAt}` : ''}
            {lastSocketAt ? ` • Último socket: ${lastSocketAt}` : ''}
            {lastIgnoredSnapshotAt ? ` • Ignorado (snapshot antigo): ${lastIgnoredSnapshotAt}` : ''}
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <Paper elevation={0} sx={paperSx}>
            {loading && (
              <Box
                sx={{
                  py: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2
                }}
              >
                <CircularProgress size={28} />
                <Typography variant="body2" color="text.secondary">
                  Carregando notícias e ativos...
                </Typography>
              </Box>
            )}

            {!loading && news.length === 0 && assets.length === 0 && (
              <Box
                sx={{
                  py: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Nenhum dado retornado pelo endpoint /webscraping/investing.
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Verifique se o backend está respondendo corretamente com notícias e ativos.
                </Typography>
              </Box>
            )}

            {!loading && (news.length > 0 || assets.length > 0) && (
              <Grid container spacing={3}>
                {/* Ativos em tabela, estilo índices/preço (lado esquerdo e maior) */}
                <Grid size={{ xs: 12, md: 7 }}>
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    color="text.primary"
                    sx={{ mb: 1.5 }}
                  >
                    Ativos
                  </Typography>
                  {assets.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      Nenhum ativo retornado.
                    </Typography>
                  )}
                  {assets.length > 0 && (
                    <>
                      <TableContainer
                        sx={{
                          borderRadius: 2,
                          border: `1px solid ${theme.palette.divider}`
                        }}
                      >
                        <Table size="small" stickyHeader>
                          <TableHead>
                            <TableRow>
                              <TableCell>Nome</TableCell>
                              <TableCell>Códigos</TableCell>
                              <TableCell align="right">Último</TableCell>
                              <TableCell align="right">Abertura</TableCell>
                              <TableCell align="right">Máxima</TableCell>
                              <TableCell align="right">Mínima</TableCell>
                              <TableCell align="center">Dados atuais</TableCell>
                              <TableCell align="right">Vol.</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                          {assetsForTable.map((asset, idx) => {
                            const isUp =
                              typeof asset.changePct === 'number'
                                ? asset.changePct >= 0
                                : typeof asset.change === 'number'
                                  ? asset.change >= 0
                                  : false;

                            const codeLabel = asset.symbol || asset.code || asset.id;
                            const rowKey =
                              (asset.symbol || asset.code || asset.id || asset.name || String(idx)) as string;
                            const isFlashing = flashingAssetKeys.includes(rowKey);

                            const formattedChange =
                              typeof asset.change === 'number'
                                ? `${asset.change > 0 ? '+' : asset.change < 0 ? '' : ''}${asset.change}`
                                : asset.change ?? '-';
                            const formattedChangePct =
                              typeof asset.changePct === 'number'
                                ? `${asset.changePct > 0 ? '+' : asset.changePct < 0 ? '' : ''}${asset.changePct}%`
                                : asset.changePct != null
                                  ? `${asset.changePct}%`
                                  : '-';
                            const assetLink =
                              asset.link ||
                              (asset as any).url ||
                              (asset as any).href ||
                              (asset as any).assetUrl ||
                              (asset as any).sourceUrl;

                            let isRealtime = false;
                            const rawTime =
                              (asset.time as string | undefined) ||
                              (asset.updatedAt as string | undefined);
                            let timeLabel: string | null = null;

                            if (rawTime) {
                              const ts = new Date(rawTime).getTime();
                              if (!Number.isNaN(ts)) {
                                const diffMs = Date.now() - ts;
                                isRealtime = diffMs >= 0 && diffMs <= 2 * 60 * 1000; // até 2 minutos
                                const d = new Date(ts);
                                timeLabel = d.toLocaleTimeString('pt-BR', {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                });
                              }
                            }

                            return (
                              <TableRow
                                key={asset.id || asset.symbol || asset.name || idx}
                                hover
                              >
                                <TableCell>
                                  {assetLink ? (
                                    <Link
                                      href={assetLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      underline="none"
                                      sx={{
                                        fontSize: '0.875rem',
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        '&:hover': { textDecoration: 'underline' }
                                      }}
                                    >
                                      {asset.name || asset.id || asset.symbol || 'Ativo'}
                                    </Link>
                                  ) : (
                                    <Typography variant="body2" fontWeight={600}>
                                      {asset.name || asset.id || asset.symbol || 'Ativo'}
                                    </Typography>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {codeLabel && (
                                    <Chip
                                      size="small"
                                      label={codeLabel}
                                      component={assetLink ? 'a' : 'div'}
                                      {...(assetLink && {
                                        href: assetLink,
                                        target: '_blank',
                                        rel: 'noopener noreferrer'
                                      })}
                                      clickable={Boolean(assetLink)}
                                      sx={{
                                        bgcolor: `${primary}15`,
                                        color: primary,
                                        fontWeight: 600,
                                        textDecoration: 'none'
                                      }}
                                    />
                                  )}
                                </TableCell>
                                <TableCell align="right">
                                  {asset.last ?? '-'}
                                </TableCell>
                                <TableCell align="right">
                                  {asset.open ?? '-'}
                                </TableCell>
                                <TableCell align="right">
                                  {asset.high ?? '-'}
                                </TableCell>
                                <TableCell align="right">
                                  {asset.low ?? '-'}
                                </TableCell>
                                <TableCell align="center">
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      alignItems: 'center',
                                      gap: 0.25
                                    }}
                                  >
                                    {asset.last != null && (
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          fontWeight: 700,
                                          fontVariantNumeric: 'tabular-nums',
                                          color: 'text.primary'
                                        }}
                                      >
                                        {typeof asset.last === 'number'
                                          ? asset.last.toLocaleString('pt-BR', {
                                              minimumFractionDigits: 4,
                                              maximumFractionDigits: 4
                                            })
                                          : asset.last}
                                      </Typography>
                                    )}

                                    {(asset.change != null || asset.changePct != null) && (
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          fontVariantNumeric: 'tabular-nums',
                                          color: isUp ? 'success.main' : 'error.main',
                                          fontWeight: 600
                                        }}
                                      >
                                        {(formatChangeAbs(asset.change) ?? '-')}
                                        {formatChangePct(asset.changePct) ? ` ${formatChangePct(asset.changePct)}` : ''}
                                      </Typography>
                                    )}

                                    {(timeLabel || rawTime) && (
                                      <Typography variant="caption" color="text.secondary">
                                        {timeLabel || rawTime}
                                      </Typography>
                                    )}
                                  </Box>
                                </TableCell>
                                <TableCell align="right">
                                  {typeof asset.volume === 'number'
                                    ? asset.volume.toLocaleString('pt-BR', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                      })
                                    : asset.volume ?? '-'}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                          </TableBody>
                        </Table>
                      </TableContainer>

                      <Box sx={{ mt: 3 }}>
                        <Box
                          sx={{
                            mb: 2,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1.5
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 2,
                              flexWrap: 'wrap'
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5,
                                flexWrap: 'wrap'
                              }}
                            >
                              <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                                Gráfico de Máxima x Mínima
                              </Typography>
                            </Box>
                            <ToggleButtonGroup
                              size="small"
                              exclusive
                              value={chartPeriod}
                              onChange={(_, value) => {
                                if (value) setChartPeriod(value);
                              }}
                            >
                              <ToggleButton value="day">Dia</ToggleButton>
                              <ToggleButton value="week">Semana</ToggleButton>
                              <ToggleButton value="month">Mês</ToggleButton>
                            </ToggleButtonGroup>
                          </Box>
                          <Autocomplete
                            multiple
                            size="small"
                            value={selectedAssetCodes}
                            onChange={(_, newValue) => setSelectedAssetCodes(newValue)}
                            options={Array.from(
                              new Set(
                                assets.map(
                                  (a) =>
                                    (a.code || a.symbol || a.id || a.name || '') as string
                                )
                              )
                            ).filter(Boolean)}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="Filtrar empresas para o gráfico"
                                placeholder="Selecione uma ou mais"
                              />
                            )}
                          />
                        </Box>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'stretch',
                            gap: 1.5,
                            minHeight: 260
                          }}
                        >
                          <Box
                            sx={{
                              display: { xs: 'none', sm: 'flex' },
                              alignItems: 'center',
                              justifyContent: 'center',
                              px: 1
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                writingMode: 'vertical-rl',
                                transform: 'rotate(180deg)',
                                letterSpacing: 1,
                                fontWeight: 700,
                                color: 'text.secondary'
                              }}
                            >
                              $ PREÇO
                            </Typography>
                          </Box>
                          <Box sx={{ flex: 1, height: 260 }}>
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart
                                data={assetsForChart.map((asset) => ({
                                  name: (asset.code || asset.symbol || asset.id || asset.name || '') as string,
                                  high: Number(asset.high),
                                  low: Number(asset.low)
                                }))}
                                margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line
                                  type="monotone"
                                  dataKey="high"
                                  name="Máxima"
                                  stroke={theme.palette.success.main}
                                  dot={false}
                                  strokeWidth={2}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="low"
                                  name="Mínima"
                                  stroke={theme.palette.error.main}
                                  dot={false}
                                  strokeWidth={2}
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </Box>
                        </Box>
                        {!!assetsForChart.length && (
                          <Box sx={{ mt: 2 }}>
                            <Typography
                              variant="subtitle2"
                              fontWeight={600}
                              color="text.primary"
                              sx={{ textTransform: 'none' }}
                            >
                              Relatório do dia anterior
                            </Typography>
                          </Box>
                        )}
                        {!!assetsForChart.length && (
                          <Box
                            sx={{
                              mt: 1.5,
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: 1.5
                            }}
                          >
                            {assetsForChart.map((asset, idx) => {
                              const isUp =
                                typeof asset.changePct === 'number'
                                  ? asset.changePct >= 0
                                  : typeof asset.change === 'number'
                                    ? asset.change >= 0
                                    : false;
                              const label = (asset.code || asset.symbol || asset.id || asset.name || '') as string;
                              return (
                                <Box
                                  key={asset.id || asset.symbol || asset.name || idx}
                                  sx={{
                                    flex: { xs: '1 1 100%', sm: '1 1 45%' },
                                    borderRadius: 1.5,
                                    border: `1px solid ${theme.palette.divider}`,
                                    p: 1.5,
                                    bgcolor: theme.palette.mode === 'dark' ? 'background.default' : 'background.paper'
                                  }}
                                >
                                  <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 0.5 }}>
                                    {asset.name || label}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                    Resumo diário
                                  </Typography>
                                  <Box
                                    sx={{
                                      display: 'grid',
                                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                                      rowGap: 0.5,
                                      columnGap: 1
                                    }}
                                  >
                                    <Typography variant="caption" color="text.secondary">
                                      Último:{' '}
                                      <Typography component="span" variant="caption" color="text.primary">
                                        {asset.last ?? '-'}
                                      </Typography>
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      Abertura:{' '}
                                      <Typography component="span" variant="caption" color="text.primary">
                                        {asset.open ?? '-'}
                                      </Typography>
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      Vol.{' '}
                                      <Typography component="span" variant="caption" color="text.primary">
                                        {typeof asset.volume === 'number'
                                          ? asset.volume.toLocaleString('pt-BR', {
                                              minimumFractionDigits: 2,
                                              maximumFractionDigits: 2
                                            })
                                          : asset.volume ?? '-'}
                                      </Typography>
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      Máx.:{' '}
                                      <Typography component="span" variant="caption" color="text.primary">
                                        {asset.high ?? '-'}
                                      </Typography>
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      Mín.:{' '}
                                      <Typography component="span" variant="caption" color="text.primary">
                                        {asset.low ?? '-'}
                                      </Typography>
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                      Var.:{' '}
                                      <Typography
                                        component="span"
                                        variant="caption"
                                        sx={{ color: isUp ? 'success.main' : 'error.main' }}
                                      >
                                        {formatChangeAbs(asset.change) ?? '-'}{' '}
                                        {formatChangePct(asset.changePct) ?? ''}
                                      </Typography>
                                    </Typography>
                                  </Box>
                                </Box>
                              );
                            })}
                          </Box>
                        )}
                      </Box>
                    </>
                  )}
                </Grid>

                {/* Notícias em lista, no estilo Investing (thumb + linhas de detalhe) */}
                <Grid size={{ xs: 12, md: 5 }}>
                  <Box
                      sx={{
                        mb: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        flexWrap: 'wrap'
                      }}
                    >
                      <Link
                        href="https://br.investing.com/news/latest-news"
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="none"
                        sx={{
                          fontSize: '0.875rem',
                          fontWeight: 700,
                          color: 'text.primary',
                          '&:hover': { textDecoration: 'underline' }
                        }}
                      >
                        Notícias
                      </Link>
                      <Link
                        href="https://br.investing.com/news/stock-market-news"
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="none"
                        sx={{
                          fontSize: '0.875rem',
                          fontWeight: 700,
                          color: 'text.primary',
                          '&:hover': { textDecoration: 'underline' }
                        }}
                      >
                        Recomendações de analistas
                      </Link>
                      <Link
                        href="https://br.investing.com/news/company-news"
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="none"
                        sx={{
                          fontSize: '0.875rem',
                          fontWeight: 700,
                          color: 'text.primary',
                          '&:hover': { textDecoration: 'underline' }
                        }}
                      >
                        Notícias de empresas
                      </Link>
                      <Link
                        href="https://br.investing.com/news/investing-ideas"
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="none"
                        sx={{
                          fontSize: '0.875rem',
                          fontWeight: 700,
                          color: 'text.primary',
                          '&:hover': { textDecoration: 'underline' }
                        }}
                      >
                        Ideias para investir
                      </Link>
                    </Box>
                  {news.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      Nenhuma notícia retornada.
                    </Typography>
                  )}
                  {news.length > 0 && (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        maxHeight: 420,
                        overflowY: 'auto',
                        pr: 0.5,
                        '&::-webkit-scrollbar': { width: 6 },
                        '&::-webkit-scrollbar-thumb': {
                          borderRadius: 3,
                          bgcolor: theme.palette.divider
                        }
                      }}
                    >
                      {news.map((n, idx) => {
                        const articleLink =
                          n.link ??
                          (n as any).url ??
                          (n as any).href ??
                          (n as any).articleUrl ??
                          '';
                        const imageUrl =
                          (n as any).image ||
                          (n as any).imageUrl ||
                          (n as any).thumbnail ||
                          (n as any).thumb ||
                          (n as any).urlToImage ||
                          (n as any).img ||
                          (n as any).photo;

                        let timeLabel = '';
                        if (n.publishedAt) {
                          const d = new Date(n.publishedAt);
                          if (!Number.isNaN(d.getTime())) {
                            const diffMs = Date.now() - d.getTime();
                            const diffMin = Math.floor(diffMs / 60000);
                            if (diffMin < 60) {
                              timeLabel = `${diffMin || 1} minutos atrás`;
                            } else {
                              const diffH = Math.floor(diffMin / 60);
                              if (diffH < 24) {
                                timeLabel = `${diffH} hora${diffH > 1 ? 's' : ''} atrás`;
                              } else {
                                const diffD = Math.floor(diffH / 24);
                                timeLabel = `${diffD} dia${diffD > 1 ? 's' : ''} atrás`;
                              }
                            }
                          }
                        }

                        const byline =
                          (n as any).author ||
                          (n as any).byline ||
                          (n as any).writer ||
                          n.source ||
                          '';

                        const cardContent = (
                          <>
                            <Box
                              sx={{
                                flex: '0 0 120px',
                                borderRadius: 1.5,
                                overflow: 'hidden',
                                bgcolor: theme.palette.action.hover,
                                height: 68,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              {imageUrl ? (
                                <img
                                  src={imageUrl}
                                  alt={n.title || ''}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    display: 'block'
                                  }}
                                />
                              ) : null}
                            </Box>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                variant="subtitle2"
                                fontWeight={700}
                                color="text.primary"
                                sx={{
                                  mb: 0.5,
                                  ...(articleLink && {
                                    cursor: 'pointer',
                                    '&:hover': { textDecoration: 'underline' }
                                  })
                                }}
                              >
                                {articleLink ? (
                                  <Link
                                    href={articleLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    color="inherit"
                                    underline="none"
                                    sx={{ fontWeight: 700, '&:hover': { textDecoration: 'underline' } }}
                                  >
                                    {n.title || 'Notícia sem título'}
                                  </Link>
                                ) : (
                                  n.title || 'Notícia sem título'
                                )}
                              </Typography>
                              {(byline || timeLabel) && (
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  sx={{ display: 'block', mb: 0.25 }}
                                >
                                  {byline && `Por ${byline}`}
                                  {byline && timeLabel && ' • '}
                                  {timeLabel}
                                </Typography>
                              )}
                              {n.description && (
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden'
                                  }}
                                >
                                  {n.description}
                                </Typography>
                              )}
                            </Box>
                          </>
                        );

                        return (
                          <Box
                            key={n.id || n.title || idx}
                            sx={{
                              display: 'flex',
                              flexDirection: 'row',
                              gap: 1.5,
                              py: 1.5,
                              borderBottom: `1px solid ${theme.palette.divider}`
                            }}
                          >
                            {cardContent}
                          </Box>
                        );
                      })}
                      {hasMoreNews && (
                        <Box sx={{ mt: 1.5 }}>
                          <Link
                            href="https://br.investing.com/news/latest-news"
                            target="_blank"
                            rel="noopener noreferrer"
                            underline="none"
                            sx={{
                              fontSize: '0.875rem',
                              fontWeight: 600,
                              color: primary,
                              '&:hover': { textDecoration: 'underline' }
                            }}
                          >
                            Mostrar mais notícias
                          </Link>
                        </Box>
                      )}
                    </Box>
                  )}
                </Grid>
              </Grid>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

