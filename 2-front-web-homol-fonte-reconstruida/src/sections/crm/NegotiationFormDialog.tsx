import React, { useEffect, useMemo, useRef, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import InputAdornment from '@mui/material/InputAdornment';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Paper from '@mui/material/Paper';
import { useTheme } from '@mui/material/styles';
import Autocomplete from '@mui/material/Autocomplete';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import type { Dayjs } from 'dayjs';

import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import CloseOutlined from '@ant-design/icons/CloseOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';
import TeamOutlined from '@ant-design/icons/TeamOutlined';
import FundProjectionScreenOutlined from '@ant-design/icons/FundProjectionScreenOutlined';
import SolutionOutlined from '@ant-design/icons/SolutionOutlined';
import FileTextOutlined from '@ant-design/icons/FileTextOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';

import { createNegotiation, updateNegotiation, type Negotiation } from 'api/negotiations';
import { listProducts, type Product } from 'api/products';
import { listCustomersAdvanced, type Customer as ApiCustomer } from 'api/customers';
import { listFunnels, type Funnel } from 'api/funnels';
import { listStages, type Stage } from 'api/stages';
import { listUsers } from 'api/users';
import type { UserRow } from 'types/users';
import { openSnackbar } from 'api/snackbar';
import { bindMask, formatMoneyBR } from 'utils/mask';
import {
  buildNegotiationCommercialPayload,
  formatQuantityBR,
  parseMoneyInput,
  parseQuantityInput,
  resolveNegotiationQuantity,
  resolveNegotiationStageFromSources,
  resolveNegotiationUnitPrice
} from 'utils/negotiationMetrics';
import useAuth from 'hooks/useAuth';
import { parseDateOnlyDayjs, todayDateOnlyLocal, toDateOnly } from 'utils/date';
import { NEGOTIATION_STAGES } from 'constants/negotiationStages';
import { captureMarketSnapshot, NEGOTIATION_SNAPSHOT_ASSET_CODES, type MarketSnapshot } from 'utils/marketSnapshot';
import CustomerForm from 'sections/customers/CustomerForm';
import MarginSimulatorPanel from 'sections/crm/MarginSimulatorPanel';
import NegotiationFormTour from 'components/crm/NegotiationFormTour';
import { NegotiationFormTourGateContext } from 'components/crm/negotiationFormTourGate';
import {
  NEGOTIATION_TOUR_CUSTOMER_STEP_INDEX,
  NEGOTIATION_TOUR_FUNNEL_STEP_INDEX,
  NEGOTIATION_TOUR_OWNER_STEP_INDEX
} from 'constants/negotiationFormOnboardingSteps';
import type { Customer } from 'types/customers';

type CustomerLike = ApiCustomer | Customer;

/** Rótulo exibível — `types/customers.Customer` não tem `name`; `api/customers` pode ter. */
function resolveCustomerUf(customer: CustomerLike | null): string | undefined {
  if (!customer) return undefined;
  const c = customer as ApiCustomer &
    Customer & {
      addresses?: Array<{ state?: string; uf?: string; isPrimary?: boolean }>;
      company?: { addresses?: Array<{ state?: string; uf?: string; isPrimary?: boolean }> };
      state?: string;
      uf?: string;
    };
  const addresses = c.addresses ?? c.company?.addresses ?? [];
  const primary = addresses.find((a) => a.isPrimary) ?? addresses[0];
  const raw = primary?.state ?? primary?.uf ?? c.state ?? c.uf;
  if (typeof raw !== 'string') return undefined;
  const norm = raw.trim().toUpperCase().slice(0, 2);
  return norm || undefined;
}

function getCustomerDisplayLabel(customer: CustomerLike): string {
  const c = customer as ApiCustomer & Customer & {
    company?: { tradeName?: string; legalName?: string };
  };
  return (
    c.displayName?.trim() ||
    c.name?.trim() ||
    c.company?.tradeName?.trim() ||
    c.company?.legalName?.trim() ||
    c.id
  );
}

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: (data?: Negotiation) => void;
  onUpdated?: (data?: Negotiation) => void;
  mode?: 'create' | 'edit';
  negotiation?: Negotiation;
  /** Pré-seleciona cliente na criação (ex.: visão 360). */
  presetCustomerId?: string;
};

type StepKey = 0 | 1 | 2 | 3;

const STEPS: Array<{ key: StepKey; label: string; icon: React.ReactNode }> = [
  { key: 0, label: 'Cliente', icon: <UserOutlined /> },
  { key: 1, label: 'Funil & Etapa', icon: <FundProjectionScreenOutlined /> },
  { key: 2, label: 'Responsável', icon: <SolutionOutlined /> },
  { key: 3, label: 'Detalhes', icon: <FileTextOutlined /> }
];

/** Paper opaco para o popup do calendário (evita transparência do tema). */
const OpaquePickerPaper = React.forwardRef<HTMLDivElement, React.ComponentProps<typeof Paper>>(
  (props, ref) => {
    const theme = useTheme();
    const { sx, ...rest } = props;
    return (
      <Paper
        ref={ref}
        {...rest}
        sx={{
          backgroundColor: `${theme.palette.background.paper} !important`,
          backgroundImage: 'none !important',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          boxShadow: theme.shadows[8],
          ...(typeof sx === 'object' && sx !== null && !Array.isArray(sx) ? sx : {})
        }}
      />
    );
  }
);
OpaquePickerPaper.displayName = 'OpaquePickerPaper';

export default function NegotiationFormDialog({
  open,
  onClose,
  onCreated,
  onUpdated,
  mode = 'create',
  negotiation,
  presetCustomerId
}: Props) {
  const theme = useTheme();
  const primary = theme.palette.primary.main;
  const { user: currentUser } = useAuth();

  const [step, setStep] = useState<StepKey>(0);
  const [saving, setSaving] = useState(false);
  const [marketSnapshotOnStart, setMarketSnapshotOnStart] = useState<MarketSnapshot | null>(null);
  const [marketSnapshotLoading, setMarketSnapshotLoading] = useState(false);

  const [contactName, setContactName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [pipeline, setPipeline] = useState('');
  const [stage, setStage] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [title, setTitle] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [negotiationDate, setNegotiationDate] = useState('');
  const [expectedCloseDate, setExpectedCloseDate] = useState('');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [customers, setCustomers] = useState<ApiCustomer[]>([]);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [funnels, setFunnels] = useState<Funnel[]>([]);
  const [funnelsLoading, setFunnelsLoading] = useState(false);
  const [sellers, setSellers] = useState<UserRow[]>([]);
  const [sellersLoading, setSellersLoading] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<ApiCustomer | null>(null);
  const [clientMode, setClientMode] = useState<'select' | 'create'>('select');
  const [createClientOpen, setCreateClientOpen] = useState(false);
  const [funnelStages, setFunnelStages] = useState<Stage[]>([]);
  const [funnelStagesLoading, setFunnelStagesLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const unitPriceRef = useRef<HTMLInputElement | null>(null);

  const parsedQuantity = useMemo(() => parseQuantityInput(quantity), [quantity]);
  const parsedUnitPrice = useMemo(() => parseMoneyInput(unitPrice), [unitPrice]);

  const resolvedStageName = useMemo(() => {
    const trimmed = stage.trim();
    if (trimmed) return trimmed;
    if (pipeline.trim() && funnelStages.length > 0) {
      const first = funnelStages[0]?.name?.trim();
      return first ?? '';
    }
    return '';
  }, [stage, pipeline, funnelStages]);

  const hasFunnelAndStage = useMemo(
    () => Boolean(pipeline.trim()) && Boolean(resolvedStageName),
    [pipeline, resolvedStageName]
  );

  const hasOwner = useMemo(() => Boolean(ownerName.trim()), [ownerName]);

  const tourGate = useMemo(
    () => ({
      hasCustomer: Boolean(selectedCustomer),
      hasFunnelAndStage,
      hasOwner,
      createClientOpen,
      customerStepIndex: NEGOTIATION_TOUR_CUSTOMER_STEP_INDEX,
      funnelStepIndex: NEGOTIATION_TOUR_FUNNEL_STEP_INDEX,
      ownerStepIndex: NEGOTIATION_TOUR_OWNER_STEP_INDEX
    }),
    [selectedCustomer, hasFunnelAndStage, hasOwner, createClientOpen]
  );

  const calculatedTotalValue = useMemo(() => {
    const qty = parseQuantityInput(quantity);
    const unit = parseMoneyInput(unitPrice);
    if (qty == null || unit == null) return null;
    return qty * unit;
  }, [quantity, unitPrice]);

  const totalValueLabel = useMemo(() => {
    if (calculatedTotalValue == null) return '';
    return calculatedTotalValue.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }, [calculatedTotalValue]);

  /** Regra para filtrar vendedores/colaboradores (se o backend suportar ?rule= no GET /users). */
  const SELLERS_RULE = 'negotiations.read';

  const applyNegotiationToForm = (n?: Negotiation) => {
    const p = n && n.payload && typeof n.payload === 'object' ? (n.payload as any) : {};

    setContactName(
      ((n as any)?.contactName as string | undefined) ??
        (p.contactName as string | undefined) ??
        (p.clientName as string | undefined) ??
        ''
    );
    setCompanyName(
      ((n as any)?.companyName as string | undefined) ??
        (p.companyName as string | undefined) ??
        (n?.customerName as string | undefined) ??
        ''
    );
    const pipelineVal =
      ((n as any)?.funnelId as string | undefined) ??
      (p.funnelId as string | undefined) ??
      ((n as any)?.pipeline as string | undefined) ??
      (p.pipeline as string | undefined) ??
      '';
    setPipeline(pipelineVal);
    const stageResolved = resolveNegotiationStageFromSources(
      n?.stage,
      (n as any)?.etapa,
      (n as any)?.stageId,
      p.stage,
      p.etapa,
      (p as any)?.stageId
    );
    setStage(stageResolved.label || '');
    setOwnerName(
      (n?.sellerName as string | undefined) ??
        ((n as any)?.ownerName as string | undefined) ??
        (p.ownerName as string | undefined) ??
        ''
    );
    setTitle((n?.title as string | undefined) ?? (p.title as string | undefined) ?? '');

    const qty = resolveNegotiationQuantity(n);
    setQuantity(qty != null ? formatQuantityBR(qty) : '');

    const unit = resolveNegotiationUnitPrice(n, qty);
    if (unit != null) {
      setUnitPrice(
        unit.toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })
      );
    } else {
      setUnitPrice('');
    }

    const negotiationDt =
      (n as any)?.negotiationDate as string | undefined ?? (p.negotiationDate as string | undefined);
    if (negotiationDt) {
      setNegotiationDate(toDateOnly(negotiationDt) ?? '');
    } else if (!n) {
      setNegotiationDate(todayDateOnlyLocal());
    } else {
      setNegotiationDate('');
    }

    const expected =
      (n?.expectedCloseDate as string | undefined) ??
      ((n as any)?.closeDate as string | undefined) ??
      (p.expectedCloseDate as string | undefined) ??
      (p.closeDate as string | undefined);
    setExpectedCloseDate(toDateOnly(expected) ?? '');

    setNotes(((n as any)?.notes as string | undefined) ?? (p.notes as string | undefined) ?? '');

    const productId =
      ((n as any)?.productId as string | undefined) ??
      (p.productId as string | undefined) ??
      (p.product?.id as string | undefined);
    if (productId && products.length > 0) {
      const match = products.find((pr) => pr.id === productId);
      setSelectedProduct(match ?? null);
    } else {
      setSelectedProduct(null);
    }
  };

  const resetState = () => {
    setStep(0);
    setSaving(false);
    setErrors({});
    setCustomers([]);
    setCustomersLoading(false);
    setSelectedCustomer(null);
    setClientMode('select');
    setCreateClientOpen(false);
    setSelectedProduct(null);
    applyNegotiationToForm(undefined);
  };

  const applySelectedCustomer = (customer: CustomerLike) => {
    const nome = getCustomerDisplayLabel(customer);
    setSelectedCustomer(customer as ApiCustomer);
    setCompanyName(nome);
    setContactName(nome);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.customer;
      return next;
    });
  };

  const normalizeCustomerOption = (customer: CustomerLike): ApiCustomer => {
    const c = customer as ApiCustomer & Customer & { company?: { tradeName?: string; legalName?: string } };
    const displayName = getCustomerDisplayLabel(customer);
    return {
      ...c,
      id: c.id,
      displayName,
      name: c.name ?? displayName,
      kind: c.kind
    };
  };

  const handleCustomerCreated = (customer: Customer) => {
    if (!customer?.id) return;

    const option = normalizeCustomerOption(customer);

    setCreateClientOpen(false);
    setClientMode('select');
    setCustomers((prev) => {
      const exists = prev.some((c) => c.id === option.id);
      if (exists) {
        return prev.map((c) => (c.id === option.id ? option : c));
      }
      return [option, ...prev];
    });
    applySelectedCustomer(option);

    openSnackbar({
      open: true,
      message: 'Cliente cadastrado e selecionado para a negociação.',
      variant: 'alert',
      alert: { color: 'success' }
    } as any);
  };

  const handleClose = () => {
    if (saving) return;
    resetState();
    onClose();
  };

  const loadCustomers = async () => {
    try {
      setCustomersLoading(true);
      const res = await listCustomersAdvanced({ page: 1, limit: 500 });
      setCustomers(res.data ?? []);
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao carregar clientes',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setCustomersLoading(false);
    }
  };

  // Quando clientes carregarem, vincula pelo id (preset/edição) ou pelo nome exibido no formulário.
  useEffect(() => {
    if (!open || !customers.length) return;

    const customerIdFromNegotiation =
      mode === 'edit' && negotiation
        ? (((negotiation as Negotiation & { customerId?: string }).customerId as string | undefined) ??
          ((negotiation.payload as Record<string, unknown> | undefined)?.customerId as string | undefined))
        : undefined;

    const targetId = presetCustomerId ?? customerIdFromNegotiation;
    if (targetId) {
      const byId = customers.find((c) => c.id === targetId);
      if (byId) {
        setSelectedCustomer(byId);
        return;
      }
    }

    if (!companyName.trim()) return;

    const name = companyName.trim().toLowerCase();
    const match =
      customers.find((c) => getCustomerDisplayLabel(c).trim().toLowerCase() === name) ??
      customers.find((c) => getCustomerDisplayLabel(c).trim().toLowerCase().includes(name));

    if (match) {
      setSelectedCustomer(match);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, customers, companyName, mode, negotiation, presetCustomerId]);

  useEffect(() => {
    if (!open) return;
    loadCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Carregar funis quando o diálogo abrir
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setFunnelsLoading(true);
    listFunnels()
      .then((res) => {
        if (!cancelled && res?.data) setFunnels(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (!cancelled) setFunnels([]);
      })
      .finally(() => {
        if (!cancelled) setFunnelsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setProductsLoading(true);
    listProducts({ page: 1, limit: 500, active: true })
      .then((res) => {
        if (!cancelled) setProducts(res.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setProductsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  // Reaplica produto salvo quando a lista carregar (edição).
  useEffect(() => {
    if (!open || mode !== 'edit' || !negotiation || products.length === 0) return;
    const p =
      negotiation.payload && typeof negotiation.payload === 'object'
        ? (negotiation.payload as Record<string, unknown>)
        : {};
    const productId =
      ((negotiation as Record<string, unknown>).productId as string | undefined) ??
      (p.productId as string | undefined);
    if (!productId) return;
    const match = products.find((pr) => pr.id === productId);
    if (match) setSelectedProduct(match);
  }, [open, mode, negotiation, products]);

  // Snapshot dos indicadores de mercado no momento em que a negociação é iniciada/visualizada no formulário.
  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setMarketSnapshotOnStart(null);
    setMarketSnapshotLoading(false);

    async function loadSnapshot() {
      const snapshotFromNegotiation =
        mode === 'edit' ? ((negotiation as any)?.marketSnapshotOnStart as MarketSnapshot | undefined) : undefined;

      if (snapshotFromNegotiation?.capturedAt) {
        setMarketSnapshotOnStart(snapshotFromNegotiation);
        setMarketSnapshotLoading(false);
        return;
      }

      setMarketSnapshotLoading(true);
      try {
        const snap = await captureMarketSnapshot();
        if (!cancelled) setMarketSnapshotOnStart(snap);
      } finally {
        if (!cancelled) setMarketSnapshotLoading(false);
      }
    }

    loadSnapshot();

    return () => {
      cancelled = true;
    };
  }, [open, mode, (negotiation as any)?.id]);

  // Carregar etapas do funil selecionado para popular o select de Etapa
  useEffect(() => {
    if (!open) return;
    if (!pipeline) {
      setFunnelStages([]);
      return;
    }
    let cancelled = false;
    setFunnelStagesLoading(true);
    listStages({ funnelId: pipeline, limit: 200, page: 1 })
      .then((res) => {
        if (cancelled) return;
        const list = (res.data ?? []) as Stage[];
        list.sort((a, b) => {
          const ao = typeof a.order === 'number' ? a.order : 9999;
          const bo = typeof b.order === 'number' ? b.order : 9999;
          return ao - bo;
        });
        setFunnelStages(list);
        if (list.length > 0) {
          const names = list.map((s) => (s.name ?? '').trim()).filter(Boolean);
          const current = stage.trim();
          if (!current || (names.length > 0 && !names.includes(current))) {
            setStage(names[0] ?? '');
          }
        }
      })
      .catch(() => {
        if (!cancelled) setFunnelStages([]);
      })
      .finally(() => {
        if (!cancelled) setFunnelStagesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, pipeline, stage]);

  // Carregar vendedores/colaboradores (usuários com permissão; fallback: todos se backend não filtrar por rule)
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setSellersLoading(true);
    const baseParams = { limit: 200, sortBy: 'name' as const, sortOrder: 'asc' as const };
    listUsers({ ...baseParams, rule: SELLERS_RULE })
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : [];
        if (!cancelled) setSellers(list);
        if (list.length === 0) return listUsers(baseParams);
        return null;
      })
      .then((fallbackRes) => {
        if (cancelled || !fallbackRes) return;
        const list = Array.isArray(fallbackRes?.data) ? fallbackRes.data : [];
        if (!cancelled && list.length > 0) setSellers(list);
      })
      .catch(() => {
        listUsers(baseParams).then((res) => {
          if (!cancelled && res?.data) setSellers(Array.isArray(res.data) ? res.data : []);
        });
      })
      .finally(() => {
        if (!cancelled) setSellersLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  // Quando abrir, inicializar os campos conforme o modo (criação x edição)
  useEffect(() => {
    if (!open) return;
    setStep(0);
    setSaving(false);
    setErrors({});

    if (mode === 'edit' && negotiation) {
      applyNegotiationToForm(negotiation);
    } else {
      applyNegotiationToForm(undefined);
    }
  }, [open, mode, negotiation]);

  // Normalizar pipeline: se veio nome da API, resolver para id quando funis carregarem
  useEffect(() => {
    if (!pipeline || funnels.length === 0) return;
    const byId = funnels.find((f) => f.id === pipeline);
    if (byId) return;
    const byName = funnels.find((f) => (f.name || '').trim() === pipeline.trim());
    if (byName) setPipeline(byName.id);
  }, [funnels, pipeline]);

  const validateStep = (current: StepKey): boolean => {
    const nextErrors: Record<string, string> = {};

    if (current === 0) {
      if (!selectedCustomer) nextErrors.customer = 'Selecione ou cadastre um cliente.';
    }
    if (current === 1) {
      if (!pipeline.trim()) nextErrors.pipeline = 'Selecione o funil.';
      if (!resolvedStageName) nextErrors.stage = 'Selecione a etapa.';
    }
    if (current === 2) {
      if (!ownerName.trim()) nextErrors.owner = 'Selecione o vendedor ou responsável.';
    }
    if (current === 3) {
      if (!selectedCustomer?.id) {
        nextErrors.customer = 'Selecione ou cadastre um cliente.';
      }
      if (!title.trim()) nextErrors.title = 'Informe um título para a negociação.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = async () => {
    if (!validateStep(step)) {
      if (step === 3 && !selectedCustomer?.id) setStep(0);
      return;
    }
    if (step < 3) {
      setStep((s) => ((s + 1) as StepKey));
      return;
    }

    try {
      setSaving(true);
      const stageValue =
        stage.trim() ||
        (funnelStages.length > 0 ? funnelStages[0].name : NEGOTIATION_STAGES[0].label);
      const selectedFunnel = pipeline ? funnels.find((f) => f.id === pipeline) : undefined;
      const payload: Record<string, any> = {
        title: title.trim(),
        contactName: contactName.trim(),
        companyName: companyName.trim() || undefined,
        pipeline: selectedFunnel?.name ?? (pipeline.trim() || undefined),
        funnelId: pipeline.trim() || undefined,
        stage: stageValue,
        ownerName: ownerName.trim() || undefined,
        notes: notes.trim() || undefined
      };

      if (selectedCustomer?.id) {
        payload.customerId = selectedCustomer.id;
        payload.customerName = getCustomerDisplayLabel(selectedCustomer);
      }

      Object.assign(payload, buildNegotiationCommercialPayload({ quantity, unitPrice }));
      if (selectedProduct?.id) {
        payload.productId = selectedProduct.id;
        payload.productName = selectedProduct.name;
      }
      if (negotiationDate) {
        payload.negotiationDate = negotiationDate;
      }
      if (expectedCloseDate) {
        payload.expectedCloseDate = expectedCloseDate;
      }

      if (mode === 'edit' && negotiation) {
        if (currentUser?.id) payload.updatedByUserId = currentUser.id;
        if (currentUser?.name) payload.updatedByUserName = currentUser.name;
        if (currentUser?.email) payload.updatedByUserEmail = currentUser.email;

        const res = await updateNegotiation(negotiation.id, payload);

        let baseMessage = res?.message || 'Negociação atualizada com sucesso.';
        if (res?.lastChange?.at) {
          const d = new Date(res.lastChange.at);
          const when = Number.isNaN(d.getTime()) ? res.lastChange.at : d.toLocaleString('pt-BR');
          const who =
            res.lastChange.userName ||
            res.lastChange.userEmail ||
            res.lastChange.userId ||
            currentUser?.name ||
            currentUser?.email;
          baseMessage = `${baseMessage}\nÚltima alteração em ${when}${who ? ` por ${who}` : ''}.`;
        }

        openSnackbar({
          open: true,
          message: baseMessage,
          variant: 'alert',
          alert: { color: 'success' }
        } as any);
        if (onUpdated) onUpdated(res?.data);
      } else {
        if (currentUser?.id) payload.createdByUserId = currentUser.id;
        if (currentUser?.name) payload.createdByUserName = currentUser.name;
        if (currentUser?.email) payload.createdByUserEmail = currentUser.email;

        // Snapshot do mercado no momento em que a negociação é iniciada (criada).
        const startSnapshot = marketSnapshotOnStart ?? (await captureMarketSnapshot());
        if (startSnapshot) payload.marketSnapshotOnStart = startSnapshot;

        const created = await createNegotiation(payload);
        openSnackbar({
          open: true,
          message: 'Negociação criada com sucesso!',
          variant: 'alert',
          alert: { color: 'success' }
        } as any);
        if (onCreated) onCreated(created);
      }
      handleClose();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err.message ||
        (mode === 'edit' ? 'Falha ao atualizar negociação' : 'Falha ao criar negociação');
      openSnackbar({
        open: true,
        message: msg,
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    if (saving) return;
    if (step === 0) {
      handleClose();
    } else {
      setStep((s) => ((s - 1) as StepKey));
    }
  };

  const renderStepFields = (currentStep: StepKey) => {
    switch (currentStep) {
      case 0:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Cliente
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <ToggleButtonGroup
                  exclusive
                  fullWidth
                  size="small"
                  value={clientMode}
                  onChange={(_, value: 'select' | 'create' | null) => {
                    if (!value) return;
                    setClientMode(value);
                    if (value === 'create') {
                      setCreateClientOpen(true);
                    } else {
                      setCreateClientOpen(false);
                    }
                  }}
                  sx={{ mb: 2 }}
                >
                  <ToggleButton value="select">Selecionar existente</ToggleButton>
                  <ToggleButton value="create">Cadastrar novo</ToggleButton>
                </ToggleButtonGroup>
              </Grid>

              {clientMode === 'select' ? (
                <Grid size={{ xs: 12 }}>
                  <Autocomplete
                    fullWidth
                    options={customers}
                    getOptionLabel={(option) => getCustomerDisplayLabel(option)}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    loading={customersLoading}
                    value={selectedCustomer}
                    onChange={(_, value) => {
                      if (value) {
                        applySelectedCustomer(value);
                      } else {
                        setSelectedCustomer(null);
                        setCompanyName('');
                        setContactName('');
                      }
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Cliente"
                        placeholder="Selecione um cliente ou empresa"
                        error={Boolean(errors.customer)}
                        helperText={errors.customer}
                      />
                    )}
                  />
                </Grid>
              ) : (
                <Grid size={{ xs: 12 }}>
                  <Stack spacing={1.5}>
                    <Typography variant="body2" color="text.secondary">
                      Cadastre um novo cliente com o mesmo formulário de{' '}
                      <strong>/clients/new</strong>. Ao salvar, ele será selecionado automaticamente.
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<PlusOutlined />}
                      onClick={() => setCreateClientOpen(true)}
                    >
                      Abrir formulário de cadastro
                    </Button>
                    {selectedCustomer && (
                      <Alert severity="success" variant="outlined">
                        Cliente selecionado: <strong>{getCustomerDisplayLabel(selectedCustomer)}</strong>
                      </Alert>
                    )}
                    {errors.customer && !selectedCustomer && (
                      <Typography variant="caption" color="error">
                        {errors.customer}
                      </Typography>
                    )}
                  </Stack>
                </Grid>
              )}
            </Grid>
          </Box>
        );
      case 1:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Funil & etapa
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  label="Funil"
                  value={pipeline}
                  onChange={(e) => {
                    setPipeline(e.target.value);
                    setStage('');
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.pipeline;
                      delete next.stage;
                      return next;
                    });
                  }}
                  disabled={funnelsLoading}
                  error={Boolean(errors.pipeline)}
                  helperText={errors.pipeline}
                  SelectProps={{ native: true }}
                >
                  <option value="">Selecione um funil</option>
                  {funnels.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name || f.id}
                    </option>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  label="Etapa"
                  value={resolvedStageName}
                  onChange={(e) => {
                    setStage(e.target.value);
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.stage;
                      return next;
                    });
                  }}
                  disabled={!pipeline.trim() || funnelStagesLoading}
                  error={Boolean(errors.stage)}
                  helperText={errors.stage}
                  SelectProps={{ native: true }}
                >
                  {pipeline.trim() && funnelStages.length > 0 && (
                    <option value="">Selecione uma etapa</option>
                  )}
                  {funnelStages.length > 0
                    ? funnelStages.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))
                    : pipeline.trim()
                      ? null
                      : NEGOTIATION_STAGES.map((s) => (
                          <option key={s.key} value={s.label}>
                            {s.label}
                          </option>
                        ))}
                </TextField>
              </Grid>
            </Grid>
          </Box>
        );
      case 2:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Responsável pela negociação
            </Typography>
            <Autocomplete
              freeSolo
              options={sellers}
              getOptionLabel={(opt) => (typeof opt === 'string' ? opt : opt?.name ?? '')}
              value={ownerName}
              onInputChange={(_, v) => {
                setOwnerName(v);
                if (v.trim()) {
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.owner;
                    return next;
                  });
                }
              }}
              onChange={(_, v) => {
                const name = typeof v === 'string' ? v : (v as UserRow)?.name ?? '';
                setOwnerName(name);
                if (name.trim()) {
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.owner;
                    return next;
                  });
                }
              }}
              loading={sellersLoading}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Vendedor / responsável"
                  placeholder="Selecione ou digite o nome"
                  error={Boolean(errors.owner)}
                  helperText={errors.owner}
                />
              )}
            />
          </Box>
        );
      case 3:
      default:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Detalhes da negociação
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Título da negociação"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  error={Boolean(errors.title)}
                  helperText={errors.title}
                />
              </Grid>
              <Grid id="negotiation-tour-commercial" size={{ xs: 12 }}>
                <Autocomplete
                  options={products}
                  value={selectedProduct}
                  onChange={(_, v) => setSelectedProduct(v)}
                  loading={productsLoading}
                  getOptionLabel={(opt) => opt?.name ?? ''}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  renderInput={(params) => (
                    <TextField {...params} label="Produto (opcional)" placeholder="Selecione o produto negociado" />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  label="Quantidade (litros)"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Ex.: 100"
                  helperText="Volume negociado"
                  InputProps={{
                    endAdornment: <InputAdornment position="end">L</InputAdornment>
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  label="Preço por litro (R$)"
                  value={unitPrice}
                  inputRef={unitPriceRef}
                  onChange={bindMask('unitPrice', (_field, v) => setUnitPrice(v), formatMoneyBR, unitPriceRef)}
                  helperText="Valor unitário do produto"
                  InputProps={{
                    startAdornment: <InputAdornment position="start">R$</InputAdornment>
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  label="Valor total (R$)"
                  value={totalValueLabel}
                  disabled
                  helperText={
                    calculatedTotalValue != null
                      ? 'Calculado automaticamente (quantidade × preço/litro)'
                      : 'Informe quantidade e preço por litro'
                  }
                  InputProps={{
                    startAdornment: <InputAdornment position="start">R$</InputAdornment>,
                    readOnly: true
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <DatePicker
                  label="Data da negociação"
                  format="DD/MM/YYYY"
                  openTo="day"
                  value={parseDateOnlyDayjs(negotiationDate)}
                  onChange={(newValue: Dayjs | null) => {
                    if (!newValue || !newValue.isValid()) {
                      setNegotiationDate('');
                      return;
                    }
                    setNegotiationDate(newValue.format('YYYY-MM-DD'));
                  }}
                  slots={{ desktopPaper: OpaquePickerPaper }}
                  slotProps={{
                    popper: { sx: { zIndex: theme.zIndex.modal + 2 } },
                    textField: {
                      fullWidth: true,
                      InputLabelProps: { shrink: true }
                    }
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <DatePicker
                  label="Fechamento esperado"
                  format="DD/MM/YYYY"
                  openTo="day"
                  value={parseDateOnlyDayjs(expectedCloseDate)}
                  onChange={(newValue: Dayjs | null) => {
                    if (!newValue || !newValue.isValid()) {
                      setExpectedCloseDate('');
                      return;
                    }
                    setExpectedCloseDate(newValue.format('YYYY-MM-DD'));
                  }}
                  slots={{ desktopPaper: OpaquePickerPaper }}
                  slotProps={{
                    popper: { sx: { zIndex: theme.zIndex.modal + 2 } },
                    textField: {
                      fullWidth: true,
                      InputLabelProps: { shrink: true }
                    }
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Observações"
                  multiline
                  minRows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <MarginSimulatorPanel
                  active={step === 3}
                  salePricePerUnit={parsedUnitPrice}
                  quantity={parsedQuantity}
                  product={selectedProduct}
                  customerUf={resolveCustomerUf(selectedCustomer)}
                />
              </Grid>
            </Grid>
          </Box>
        );
    }
  };

  return (
    <NegotiationFormTourGateContext.Provider value={tourGate}>
      <NegotiationFormTour dialogOpen={open} mode={mode} onFormStepChange={setStep} />
      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: 2
          }
        }}
      >
      <DialogTitle
        sx={{
          pb: 1.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Stack id="negotiation-tour-welcome" direction="row" alignItems="center" spacing={1.5}>
          <Chip
            icon={<CheckCircleOutlined />}
            label={mode === 'edit' ? 'Editar Negociação' : 'Nova Negociação'}
            color="success"
            sx={{ fontWeight: 600 }}
          />
        </Stack>
        <IconButton onClick={handleClose} disabled={saving}>
          <CloseOutlined />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ pt: 1.5 }}>
        <Box id="negotiation-tour-stepper" sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, overflowX: 'auto', pb: 1 }}>
          {STEPS.map((s, index) => {
            const active = s.key === step;
            const completed = s.key < step;
            return (
              <Stack
                key={s.key}
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ minWidth: 120, opacity: completed || active ? 1 : 0.6 }}
              >
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: completed || active ? primary : 'transparent',
                    border: `2px solid ${completed || active ? primary : theme.palette.divider}`,
                    color: completed || active ? '#fff' : theme.palette.text.secondary,
                    fontSize: 16
                  }}
                >
                  {s.key + 1}
                </Box>
                <Typography variant="body2" sx={{ fontWeight: active ? 700 : 500 }}>
                  {s.label}
                </Typography>
                {index < STEPS.length - 1 && (
                  <Box
                    sx={{
                      flex: 1,
                      height: 2,
                      bgcolor: completed ? primary : theme.palette.divider
                    }}
                  />
                )}
              </Stack>
            );
          })}
        </Box>

        <Box
          id="negotiation-tour-market-snapshot"
          sx={{ mb: 2, border: `1px solid ${theme.palette.divider}`, borderRadius: 2, p: 2 }}
        >
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.75 }}>
            Snapshot dos indicadores de mercado (início)
          </Typography>
          {marketSnapshotLoading && (
            <Typography variant="body2" color="text.secondary">
              Carregando snapshot do mercado...
            </Typography>
          )}
          {!marketSnapshotLoading && marketSnapshotOnStart && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="caption" color="text.secondary">
                Capturado em:{' '}
                {(() => {
                  const iso = marketSnapshotOnStart?.capturedAt;
                  if (!iso) return '—';
                  const d = new Date(iso);
                  if (Number.isNaN(d.getTime())) return '—';
                  return d.toLocaleString('pt-BR');
                })()}
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
                  gap: 0.5
                }}
              >
                {NEGOTIATION_SNAPSHOT_ASSET_CODES.map((code) => {
                  const v = marketSnapshotOnStart.values?.[code];
                  const text =
                    typeof v === 'number'
                      ? v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 6 })
                      : '—';
                  return (
                    <Typography variant="body2" key={`snap-${code}`}>
                      <strong>{code === 'usd_brl' ? 'usd_brl' : code}:</strong> {text}
                    </Typography>
                  );
                })}
              </Box>
            </Box>
          )}
          {!marketSnapshotLoading && !marketSnapshotOnStart && (
            <Typography variant="body2" color="text.secondary">
              Snapshot do mercado não disponível.
            </Typography>
          )}
        </Box>

        <Stack spacing={2}>
          {STEPS.map((s) => {
            const active = s.key === step;
            const completed = s.key < step;
            return (
              <Box key={`card-${s.key}`} id={`negotiation-tour-card-${s.key}`}>
                <Card
                  variant={active ? 'outlined' : 'elevation'}
                  sx={{
                    borderColor: active ? primary : undefined,
                    opacity: completed || active ? 1 : 0.85
                  }}
                >
                  <CardContent>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                      {s.icon}
                      <Typography variant="subtitle1" fontWeight={600}>
                        {s.key + 1}. {s.label}
                      </Typography>
                      {completed && (
                        <Chip
                          size="small"
                          color="success"
                          icon={<CheckCircleOutlined />}
                          label="Concluído"
                          sx={{ ml: 1 }}
                        />
                      )}
                    </Stack>
                    {active && renderStepFields(s.key)}
                    {!active && !completed && (
                      <Typography variant="body2" color="text.secondary">
                        Clique em <strong>Próximo</strong> para preencher esta etapa.
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Box>
            );
          })}
        </Stack>
        {/* Auditoria básica, se houver dados */}
        {negotiation && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="caption" color="text.secondary">
              {(() => {
                const createdAt =
                  negotiation.createdAt ||
                  (negotiation as any).created_at ||
                  (negotiation as any).createdDate;
                const updatedAt =
                  negotiation.updatedAt ||
                  (negotiation as any).updated_at ||
                  (negotiation as any).updatedDate;
                const createdByName =
                  negotiation.createdByUserName ||
                  (negotiation as any).createdBy ||
                  (negotiation as any).createdByName;
                const updatedByName =
                  negotiation.updatedByUserName ||
                  (negotiation as any).updatedBy ||
                  (negotiation as any).updatedByName;

                const formatDate = (value?: string) => {
                  if (!value) return '';
                  const d = new Date(value);
                  if (Number.isNaN(d.getTime())) return value;
                  return d.toLocaleString('pt-BR');
                };

                if (updatedAt) {
                  return `Última alteração em ${formatDate(updatedAt)}${updatedByName ? ` por ${updatedByName}` : ''}`;
                }
                if (createdAt) {
                  return `Criado em ${formatDate(createdAt)}${createdByName ? ` por ${createdByName}` : ''}`;
                }
                return '';
              })()}
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleBack} disabled={saving}>
          {step === 0 ? 'Cancelar' : 'Voltar'}
        </Button>
        <Button onClick={handleNext} variant="contained" disabled={saving}>
          {step === 3 ? (mode === 'edit' ? 'Salvar alterações' : 'Concluir') : 'Próximo'}
        </Button>
      </DialogActions>

      <Dialog
        open={createClientOpen}
        onClose={() => {
          setCreateClientOpen(false);
          setClientMode('select');
        }}
        fullWidth
        maxWidth="lg"
        scroll="paper"
        slotProps={{
          root: {
            sx: { zIndex: theme.zIndex.modal + 25 }
          }
        }}
        PaperProps={{
          id: 'negotiation-tour-create-client',
          sx: { maxHeight: '92vh' }
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Novo cliente
          <IconButton
            onClick={() => {
              setCreateClientOpen(false);
              setClientMode('select');
            }}
            size="small"
          >
            <CloseOutlined />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: { xs: 1, sm: 2 } }}>
          <CustomerForm
            embedded
            onCreated={handleCustomerCreated}
            onCancel={() => {
              setCreateClientOpen(false);
              setClientMode('select');
            }}
          />
        </DialogContent>
      </Dialog>
      </Dialog>
    </NegotiationFormTourGateContext.Provider>
  );
}

