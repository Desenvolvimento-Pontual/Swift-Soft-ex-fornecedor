import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Grid from '@mui/material/Grid';
import Autocomplete from '@mui/material/Autocomplete';
import InputAdornment from '@mui/material/InputAdornment';
import { useTheme } from '@mui/material/styles';

import {
  lookupMarginTaxes,
  resolveProductTaxCategory,
  simulateMargin,
  type MarginSimulateResult,
  type MarginTaxLookupResult
} from 'api/marginSimulator';
import type { Product } from 'api/products';
import { BR_UF_OPTIONS } from 'constants/brazilianStates';
import { parseMoneyInput } from 'utils/negotiationMetrics';
import { formatMoneyBR } from 'utils/mask';

type Props = {
  active?: boolean;
  salePricePerUnit?: number;
  quantity?: number;
  product?: Product | null;
  /** UF do cliente (endereço principal), quando disponível. */
  customerUf?: string | null;
};

function parsePercentInput(value: string): number | undefined {
  const normalized = value.trim().replace(/\./g, '').replace(',', '.');
  if (!normalized) return undefined;
  const n = Number(normalized);
  if (!Number.isFinite(n)) return undefined;
  return n / 100;
}

function formatPercentRate(rate?: number): string {
  if (rate == null || !Number.isFinite(rate)) return '';
  return (rate * 100).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
}

function formatMoney(value?: number | null): string {
  if (value == null || !Number.isFinite(value)) return '—';
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatPercent(value?: number | null): string {
  if (value == null || !Number.isFinite(value)) return '—';
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
}

function viabilityColor(viability?: string): 'error' | 'warning' | 'success' | 'default' {
  if (viability === 'negativo') return 'error';
  if (viability === 'baixo') return 'warning';
  if (viability === 'bom') return 'success';
  return 'default';
}

function normalizeUf(value?: string | null): string {
  return (value ?? '').trim().toUpperCase().slice(0, 2);
}

function toMoneyBRFromNumber(value: number): string {
  const cents = Math.round(value * 100);
  return formatMoneyBR(String(cents));
}

function bindMoneyMask(
  setter: (value: string) => void,
  ref?: RefObject<HTMLInputElement | null>
) {
  return (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatMoneyBR(e.target.value);
    setter(formatted);
    if (!ref?.current) return;
    requestAnimationFrame(() => {
      const el = ref.current!;
      const pos = el.selectionStart ?? el.value.length;
      el.setSelectionRange(pos, pos);
    });
  };
}

export default function MarginSimulatorPanel({
  active = true,
  salePricePerUnit,
  quantity,
  product,
  customerUf
}: Props) {
  const theme = useTheme();

  const [uf, setUf] = useState('PR');
  const [taxLookup, setTaxLookup] = useState<MarginTaxLookupResult | null>(null);
  const [taxLookupLoading, setTaxLookupLoading] = useState(false);
  const [taxLookupError, setTaxLookupError] = useState<string | null>(null);

  const [replacementCost, setReplacementCost] = useState('');
  const [operationalCost, setOperationalCost] = useState(() => toMoneyBRFromNumber(0.15));
  const [targetMargin, setTargetMargin] = useState('12');
  const [manualTaxOverride, setManualTaxOverride] = useState(false);
  const [icmsRate, setIcmsRate] = useState('');
  const [pisRate, setPisRate] = useState('');
  const [cofinsRate, setCofinsRate] = useState('');
  const [useMarketPrice, setUseMarketPrice] = useState(true);

  const [result, setResult] = useState<MarginSimulateResult | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const replacementCostRef = useRef<HTMLInputElement | null>(null);
  const operationalCostRef = useRef<HTMLInputElement | null>(null);
  const taxCategory = useMemo(() => resolveProductTaxCategory(product), [product]);

  useEffect(() => {
    const fromCustomer = normalizeUf(customerUf);
    if (fromCustomer && BR_UF_OPTIONS.includes(fromCustomer as (typeof BR_UF_OPTIONS)[number])) {
      setUf(fromCustomer);
    }
  }, [customerUf]);

  useEffect(() => {
    if (product?.costPrice != null && Number.isFinite(product.costPrice)) {
      setReplacementCost(toMoneyBRFromNumber(product.costPrice));
    }
  }, [product?.id, product?.costPrice]);

  const applyTaxLookupToFields = useCallback((lookup: MarginTaxLookupResult) => {
    if (lookup.icms?.rate != null && Number.isFinite(lookup.icms.rate)) {
      setIcmsRate(formatPercentRate(lookup.icms.rate));
    }
    if (lookup.pisCofins?.mode === 'percent') {
      if (lookup.pisCofins.pis != null) setPisRate(formatPercentRate(lookup.pisCofins.pis));
      if (lookup.pisCofins.cofins != null) setCofinsRate(formatPercentRate(lookup.pisCofins.cofins));
    } else {
      setPisRate('');
      setCofinsRate('');
    }
  }, []);

  useEffect(() => {
    if (!active) return;
    const ufNorm = normalizeUf(uf);
    if (!ufNorm || !taxCategory) {
      setTaxLookup(null);
      setTaxLookupError(null);
      return;
    }

    let cancelled = false;
    setTaxLookupLoading(true);
    setTaxLookupError(null);

    lookupMarginTaxes({ uf: ufNorm, category: taxCategory })
      .then((lookup) => {
        if (cancelled) return;
        setTaxLookup(lookup);
        applyTaxLookupToFields(lookup);
      })
      .catch((err: any) => {
        if (cancelled) return;
        setTaxLookup(null);
        setTaxLookupError(err?.response?.data?.message || 'Não foi possível buscar alíquotas para UF/categoria.');
      })
      .finally(() => {
        if (!cancelled) setTaxLookupLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [active, uf, taxCategory, applyTaxLookupToFields]);

  const canSimulate = useMemo(() => {
    return (
      active &&
      salePricePerUnit != null &&
      salePricePerUnit > 0 &&
      quantity != null &&
      quantity > 0 &&
      normalizeUf(uf).length === 2
    );
  }, [active, salePricePerUnit, quantity, uf]);

  const runSimulate = useCallback(async () => {
    if (!canSimulate || salePricePerUnit == null || quantity == null) {
      setResult(null);
      return;
    }

    const replacementPerUnit = parseMoneyInput(replacementCost);
    const operationalPerUnit = parseMoneyInput(operationalCost);

    const body: Parameters<typeof simulateMargin>[0] = {
      productId: product?.id,
      salePricePerUnit,
      quantity,
      uf: normalizeUf(uf),
      replacementCostPerUnit: replacementPerUnit,
      operationalCostPerUnit: operationalPerUnit,
      targetMarginPercent: parsePercentInput(targetMargin),
      useMarketPrice
    };

    if (manualTaxOverride) {
      const icms = parsePercentInput(icmsRate);
      if (icms != null) body.icmsRate = icms;
      if (taxLookup?.pisCofins?.mode === 'percent') {
        const pis = parsePercentInput(pisRate);
        const cofins = parsePercentInput(cofinsRate);
        if (pis != null) body.pisRate = pis;
        if (cofins != null) body.cofinsRate = cofins;
      }
    }

    setSimulating(true);
    setError(null);
    try {
      const res = await simulateMargin(body);
      setResult(res);
    } catch (err: any) {
      setResult(null);
      setError(err?.response?.data?.message || 'Falha ao simular margem');
    } finally {
      setSimulating(false);
    }
  }, [
    canSimulate,
    salePricePerUnit,
    quantity,
    product?.id,
    uf,
    replacementCost,
    operationalCost,
    targetMargin,
    useMarketPrice,
    manualTaxOverride,
    icmsRate,
    pisRate,
    cofinsRate,
    taxLookup?.pisCofins?.mode
  ]);

  useEffect(() => {
    if (!active) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!canSimulate) {
      setResult(null);
      return;
    }
    debounceRef.current = setTimeout(() => {
      void runSimulate();
    }, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [active, canSimulate, runSimulate]);

  const perUnit = result?.perUnit;
  const suggestions = result?.suggestions;
  const scenarios = suggestions?.scenarios ?? [];
  const taxSources = result?.input?.taxSources;
  const pisCofinsMode = taxLookup?.pisCofins?.mode;
  const highlightPrice =
    salePricePerUnit != null && Number.isFinite(salePricePerUnit) ? salePricePerUnit : null;

  return (
    <Box
      id="negotiation-tour-margin"
      sx={{
        mt: 2,
        p: 2,
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        bgcolor: theme.palette.mode === 'dark' ? 'background.default' : 'grey.50'
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
        <Typography variant="subtitle2" fontWeight={700}>
          Motor de margem dinâmica
        </Typography>
        {simulating && <CircularProgress size={18} />}
        {!simulating && perUnit && (
          <Chip
            size="small"
            label={perUnit.isViable ? 'Viável' : 'Abaixo do alvo'}
            color={perUnit.isViable ? 'success' : 'warning'}
          />
        )}
      </Stack>

      <Alert severity="warning" sx={{ mb: 1.5, py: 0.5 }}>
        Alíquotas para referência e simulação. Para operações reais, confirme com o contador — ICMS sobre combustíveis
        muda com frequência por decreto estadual.
      </Alert>

      <Grid id="negotiation-tour-margin-taxes" container spacing={1.5} sx={{ mb: 1.5 }}>
        <Grid size={{ xs: 12, sm: 3 }}>
          <Autocomplete
            options={[...BR_UF_OPTIONS]}
            value={uf || undefined}
            onChange={(_, v) => setUf(v ?? 'PR')}
            disableClearable
            renderInput={(params) => (
              <TextField {...params} size="small" label="UF da operação" placeholder="PR" />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 9 }}>
          {taxCategory ? (
            <Typography variant="body2" color="text.secondary" sx={{ pt: 1 }}>
              Categoria fiscal: <strong>{taxCategory}</strong>
              {taxLookupLoading && ' — consultando tabela…'}
            </Typography>
          ) : (
            <Typography variant="body2" color="warning.main" sx={{ pt: 1 }}>
              Selecione um produto com categoria fiscal (ex.: DIESEL_S10, DIESEL_S500) para buscar ICMS e PIS/COFINS automaticamente.
            </Typography>
          )}
        </Grid>

        {taxLookup && !manualTaxOverride && (
          <Grid size={{ xs: 12 }}>
            <Alert severity="info" sx={{ py: 0.75 }}>
              <Typography variant="body2" fontWeight={600} gutterBottom>
                Impostos aplicados ({taxLookup.uf} × {taxLookup.category})
              </Typography>
              <Typography variant="body2">
                ICMS: {taxLookup.icms.ratePercent || formatPercentRate(taxLookup.icms.rate)}
                {taxLookup.icms.note ? ` — ${taxLookup.icms.note}` : ''}
              </Typography>
              <Typography variant="body2">
                PIS/COFINS:{' '}
                {pisCofinsMode === 'per_liter'
                  ? `${taxLookup.pisCofins.pisLabel ?? '—'} + ${taxLookup.pisCofins.cofinsLabel ?? '—'} (monofásico)`
                  : `${formatPercentRate(taxLookup.pisCofins.pis)} + ${formatPercentRate(taxLookup.pisCofins.cofins)}`}
                {taxLookup.pisCofins.note ? ` — ${taxLookup.pisCofins.note}` : ''}
              </Typography>
            </Alert>
          </Grid>
        )}

        {taxLookupError && (
          <Grid size={{ xs: 12 }}>
            <Alert severity="warning">{taxLookupError}</Alert>
          </Grid>
        )}

        <Grid id="negotiation-tour-margin-costs" size={{ xs: 12 }} container spacing={1.5}>
          <Grid size={{ xs: 6, sm: 4 }}>
          <TextField
            fullWidth
            size="small"
            label="Custo reposição (R$/L)"
            value={replacementCost}
            inputRef={replacementCostRef}
            onChange={bindMoneyMask(setReplacementCost, replacementCostRef)}
            placeholder="0,00"
            inputMode="decimal"
            InputProps={{
              startAdornment: <InputAdornment position="start">R$</InputAdornment>
            }}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField
            fullWidth
            size="small"
            label="Custo operacional (R$/L)"
            value={operationalCost}
            inputRef={operationalCostRef}
            onChange={bindMoneyMask(setOperationalCost, operationalCostRef)}
            placeholder="0,00"
            inputMode="decimal"
            InputProps={{
              startAdornment: <InputAdornment position="start">R$</InputAdornment>
            }}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField
            fullWidth
            size="small"
            label="Margem alvo (%)"
            value={targetMargin}
            onChange={(e) => setTargetMargin(e.target.value)}
          />
        </Grid>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <FormControlLabel
            control={
              <Switch
                checked={manualTaxOverride}
                onChange={(e) => {
                  const on = e.target.checked;
                  setManualTaxOverride(on);
                  if (!on && taxLookup) applyTaxLookupToFields(taxLookup);
                }}
              />
            }
            label="Editar impostos manualmente (sobrescreve tabela)"
          />
        </Grid>

        {manualTaxOverride && (
          <>
            <Grid size={{ xs: 4, sm: 2 }}>
              <TextField
                fullWidth
                size="small"
                label="ICMS %"
                value={icmsRate}
                onChange={(e) => setIcmsRate(e.target.value)}
                helperText={taxLookup?.icms.ratePercent}
              />
            </Grid>
            {pisCofinsMode === 'percent' ? (
              <>
                <Grid size={{ xs: 4, sm: 2 }}>
                  <TextField fullWidth size="small" label="PIS %" value={pisRate} onChange={(e) => setPisRate(e.target.value)} />
                </Grid>
                <Grid size={{ xs: 4, sm: 2 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="COFINS %"
                    value={cofinsRate}
                    onChange={(e) => setCofinsRate(e.target.value)}
                  />
                </Grid>
              </>
            ) : (
              <Grid size={{ xs: 8, sm: 6 }}>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ pt: 1 }}>
                  PIS/COFINS monofásico (R$/L): {taxLookup?.pisCofins.pisLabel} + {taxLookup?.pisCofins.cofinsLabel} —
                  calculado automaticamente com base no preço de venda.
                </Typography>
              </Grid>
            )}
          </>
        )}

        <Grid size={{ xs: 12, sm: 6 }}>
          <FormControlLabel
            control={<Switch checked={useMarketPrice} onChange={(e) => setUseMarketPrice(e.target.checked)} />}
            label="Usar preços de mercado (Brent / câmbio)"
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Box id="negotiation-tour-margin-brent">
            <Typography variant="caption" color="text.secondary" display="block">
              {result?.marketDerivedCost?.crudeOilCostBrlPerLiter != null ? (
                <>
                  Custo Brent derivado: {formatMoney(result.marketDerivedCost.crudeOilCostBrlPerLiter)}/L
                  {result.marketDerivedCost.note ? ` — ${result.marketDerivedCost.note}` : ''}
                </>
              ) : (
                <>
                  Com preços de mercado ativos, o sistema calcula (Brent USD/barril ÷ 159 L) × USD/BRL — referência do
                  petróleo bruto, não o custo da NF.
                </>
              )}
            </Typography>
          </Box>
        </Grid>
      </Grid>

      {!canSimulate && (
        <Alert severity="info" sx={{ mb: 1 }}>
          Informe UF, quantidade e preço por litro para simular a margem.
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 1 }}>
          {error}
        </Alert>
      )}

      {taxSources && Object.keys(taxSources).length > 0 && (
        <Box sx={{ mb: 1.5 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={600} display="block" gutterBottom>
            Fontes das alíquotas (simulação)
          </Typography>
          {Object.entries(taxSources).map(([key, text]) =>
            text ? (
              <Typography key={key} variant="caption" color="text.secondary" display="block">
                <strong>{key.toUpperCase()}:</strong> {text}
              </Typography>
            ) : null
          )}
        </Box>
      )}

      <Box id="negotiation-tour-margin-results" sx={{ mb: 1.5 }}>
        {perUnit && (
          <Grid container spacing={1} sx={{ mb: scenarios.length > 0 ? 1 : 0 }}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Typography variant="caption" color="text.secondary">
                Margem contrib. / L
              </Typography>
              <Typography variant="body2" fontWeight={700}>
                {formatMoney(perUnit.contributionMargin)}
              </Typography>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Typography variant="caption" color="text.secondary">
                Margem %
              </Typography>
              <Typography variant="body2" fontWeight={700} color={perUnit.isViable ? 'success.main' : 'warning.main'}>
                {formatPercent(perUnit.contributionMarginPercent)}
              </Typography>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Typography variant="caption" color="text.secondary">
                Preço breakeven
              </Typography>
              <Typography variant="body2">{formatMoney(suggestions?.minPriceBreakeven)}</Typography>
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Typography variant="caption" color="text.secondary">
                Preço p/ meta
              </Typography>
              <Typography variant="body2">{formatMoney(suggestions?.minPriceForTargetMargin)}</Typography>
            </Grid>
          </Grid>
        )}

        {!perUnit && canSimulate && (
          <Typography variant="caption" color="text.secondary">
            Preencha quantidade e preço para ver margem, breakeven e cenários de viabilidade.
          </Typography>
        )}

      {scenarios.length > 0 && (
        <TableContainer sx={{ maxHeight: 200 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Preço (R$/L)</TableCell>
                <TableCell align="right">Margem %</TableCell>
                <TableCell align="right">Viabilidade</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {scenarios.map((row) => {
                const isCurrent =
                  highlightPrice != null && Math.abs(row.salePricePerUnit - highlightPrice) < 0.005;
                return (
                  <TableRow
                    key={`${row.salePricePerUnit}-${row.contributionMarginPercent}`}
                    hover
                    selected={isCurrent}
                    sx={isCurrent ? { bgcolor: `${theme.palette.primary.main}14` } : undefined}
                  >
                    <TableCell>{formatMoney(row.salePricePerUnit)}</TableCell>
                    <TableCell align="right">{formatPercent(row.contributionMarginPercent)}</TableCell>
                    <TableCell align="right">
                      <Chip size="small" label={row.viability} color={viabilityColor(row.viability)} variant="outlined" />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      </Box>
    </Box>
  );
}
