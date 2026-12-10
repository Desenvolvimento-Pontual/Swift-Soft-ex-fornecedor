import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR from 'swr';

import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import ArrowLeftOutlined from '@ant-design/icons/ArrowLeftOutlined';

import {
  getCustomerProfile360,
  periodPresetToSince,
  type Profile360ChurnRisk,
  type Profile360NegotiationItem,
  type Profile360PeriodPreset,
  type Profile360Response
} from 'api/customerProfile360';
import type { Negotiation } from 'api/negotiations';
import Permission from 'components/Permission';
import { CRM_ORDERS_WRITE_RULES } from 'constants/crmPermissions';
import ChurnRiskCard from 'components/crm/customer360/ChurnRiskCard';
import KpiCard from 'components/crm/customer360/KpiCard';
import NextBestActionCard from 'components/crm/customer360/NextBestActionCard';
import PeriodPresetPicker from 'components/crm/customer360/PeriodPresetPicker';
import ProactiveAlertsList from 'components/crm/customer360/ProactiveAlertsList';
import TimelineFeed from 'components/crm/customer360/TimelineFeed';
import EmptyState from 'components/crm/customer360/EmptyState';
import { formatProfileCurrency, formatProfileVolume, customerDisplayName, customerDocumentLine, customerSinceLabel } from 'sections/crm/customer360/profile360Format';
import ChurnDetailsDialog from 'sections/crm/customer360/ChurnDetailsDialog';
import QuickCommunicationDialog from 'sections/crm/customer360/QuickCommunicationDialog';
import Profile360OverviewTab from 'sections/crm/customer360/Profile360OverviewTab';
import Profile360NegotiationsTab from 'sections/crm/customer360/Profile360NegotiationsTab';
import Profile360CommunicationsTab from 'sections/crm/customer360/Profile360CommunicationsTab';
import Profile360GoalsTab from 'sections/crm/customer360/Profile360GoalsTab';
import NegotiationFormDialog from 'sections/crm/NegotiationFormDialog';
import CustomerProfile360Tour from 'components/crm/customer360/CustomerProfile360Tour';

function profileItemToNegotiation(item: Profile360NegotiationItem, customerId: string, customerName: string): Negotiation {
  return {
    id: item.id,
    title: item.title,
    status: item.status,
    stage: item.stageName,
    totalValue: item.revenueBrl ?? item.estimatedRevenueBrl ?? undefined,
    quantity: item.volumeLiters ?? undefined,
    payload: item.payload,
    customerId,
    customerName,
    updatedAt: item.updatedAt,
    createdAt: item.createdAt
  } as Negotiation;
}

function hasActivity(profile: Profile360Response | undefined): boolean {
  if (!profile) return false;
  const t = profile.negotiations.totals;
  return (
    (t.concluded.count ?? 0) > 0 ||
    (t.open.count ?? 0) > 0 ||
    profile.communications.length > 0 ||
    profile.timeline.length > 0
  );
}

export default function CustomerProfile360Page() {
  const { id: customerId = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [period, setPeriod] = useState<Profile360PeriodPreset>('3m');
  const [tab, setTab] = useState(0);
  const [churnOpen, setChurnOpen] = useState(false);
  const [commOpen, setCommOpen] = useState(false);
  const [negOpen, setNegOpen] = useState(false);
  const [negMode, setNegMode] = useState<'create' | 'edit'>('create');
  const [editingNeg, setEditingNeg] = useState<Negotiation | null>(null);
  const [churnRisk, setChurnRisk] = useState<Profile360ChurnRisk | null>(null);

  useEffect(() => {
    setChurnRisk(null);
  }, [customerId, period]);

  const swrKey = useMemo(
    () => ['customer-profile-360', customerId, period] as const,
    [customerId, period]
  );

  const { data, error, isLoading, isValidating, mutate } = useSWR(
    customerId ? swrKey : null,
    () =>
      getCustomerProfile360(customerId, {
        since: periodPresetToSince(period),
        compareWith: 'previous'
      }),
    { keepPreviousData: true }
  );

  const customer = data?.customer;
  const name = customerDisplayName(customer);
  const effectiveChurnRisk = churnRisk ?? data?.churnRisk ?? null;
  const totals = data?.negotiations.totals;
  const concluded = totals?.concluded;
  const open = totals?.open;
  const ticketMedio =
    concluded && concluded.count > 0 && concluded.revenueBrl != null
      ? concluded.revenueBrl / concluded.count
      : null;

  const handleNegotiationClick = (item: Profile360NegotiationItem) => {
    if (!customerId) return;
    setNegMode('edit');
    setEditingNeg(profileItemToNegotiation(item, customerId, name));
    setNegOpen(true);
  };

  const handleNewNegotiation = () => {
    setNegMode('create');
    setEditingNeg(null);
    setNegOpen(true);
  };

  if (!customerId) {
    return <Alert severity="warning">Cliente não informado.</Alert>;
  }

  return (
    <Box>
      <Stack id="profile360-tour-header" direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
        <IconButton onClick={() => navigate('/crm/clientes')} aria-label="Voltar">
          <ArrowLeftOutlined />
        </IconButton>
        <Typography variant="h5" fontWeight={600}>
          Visão 360º
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Box id="profile360-tour-period">
          <PeriodPresetPicker value={period} onChange={setPeriod} disabled={isLoading && !data} />
        </Box>
      </Stack>

      {(isLoading || isValidating) && <LinearProgress sx={{ mb: 2 }} />}

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => mutate()}>
              Tentar novamente
            </Button>
          }
        >
          Erro ao carregar o perfil do cliente.
        </Alert>
      )}

      {data && (
        <>
          <NextBestActionCard
            action={data.nextBestAction}
            onOpenNegotiation={(negId) => {
              const item = data.negotiations.open.find((o) => o.id === negId);
              if (item) handleNegotiationClick(item);
            }}
            onRegisterCommunication={() => setCommOpen(true)}
          />

          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'flex-start' }}>
                <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main', fontSize: 24 }}>
                  {name.charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
                    <Typography variant="h5" fontWeight={700}>
                      {name}
                    </Typography>
                    <Chip
                      size="small"
                      label={customer?.isActive !== false ? 'Ativo' : 'Inativo'}
                      color={customer?.isActive !== false ? 'success' : 'default'}
                    />
                    <Chip
                      size="small"
                      variant="outlined"
                      label={customer?.kind === 'COMPANY' ? 'Empresa' : 'Pessoa'}
                    />
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {[customerDocumentLine(customer), customer?.segment && `Segmento: ${customer.segment}`]
                      .filter(Boolean)
                      .join(' · ')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {[
                      customer?.owner?.name || customer?.owner?.fullName
                        ? `Vendedor: ${customer.owner?.name || customer.owner?.fullName}`
                        : null,
                      customerSinceLabel(customer?.createdAt) ? `Cliente desde: ${customerSinceLabel(customer?.createdAt)}` : null
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Typography>
                  <Stack id="profile360-tour-actions" direction="row" flexWrap="wrap" gap={1} sx={{ mt: 2 }}>
                    <Permission rule="customers.update">
                      <Button size="small" variant="outlined" onClick={() => navigate(`/clients/${customerId}/edit`)}>
                        Editar cadastro
                      </Button>
                    </Permission>
                    <Permission rule={[...CRM_ORDERS_WRITE_RULES]}>
                      <Button size="small" variant="contained" onClick={handleNewNegotiation}>
                        Nova negociação
                      </Button>
                    </Permission>
                    <Permission rule="customers.update">
                      <Button size="small" variant="outlined" onClick={() => setCommOpen(true)}>
                        Registrar comunicação
                      </Button>
                    </Permission>
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <ChurnRiskCard
                customerId={customerId}
                initialRisk={data.churnRisk}
                onRiskChange={(next) => {
                  setChurnRisk(next);
                  void mutate();
                }}
                onViewDetails={() => setChurnOpen(true)}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 8 }}>
              <ProactiveAlertsList alerts={data.alerts ?? []} />
            </Grid>
          </Grid>

          <Grid id="profile360-tour-kpis" container spacing={2} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard
                label="Receita"
                value={formatProfileCurrency(concluded?.revenueBrl)}
                deltaPct={data.deltas?.revenueBrlPct}
                loading={isLoading && !data}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard
                label="Volume"
                value={formatProfileVolume(concluded?.volumeLiters)}
                deltaPct={data.deltas?.volumeLitersPct}
                loading={isLoading && !data}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard
                label="Compras"
                value={String(concluded?.count ?? 0)}
                subValue={ticketMedio != null ? `Ticket médio ${formatProfileCurrency(ticketMedio)}` : undefined}
                deltaPct={data.deltas?.concludedCountPct}
                loading={isLoading && !data}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard
                label="Em aberto"
                value={formatProfileCurrency(open?.estimatedRevenueBrl ?? open?.revenueBrl)}
                subValue={`${open?.count ?? 0} negociação(ões)`}
                deltaPct={data.deltas?.openRevenueBrlPct}
                loading={isLoading && !data}
              />
            </Grid>
          </Grid>

          {!hasActivity(data) && !isLoading && (
            <Card sx={{ mb: 2 }}>
              <EmptyState
                title="Sem atividade no período"
                description="Comece registrando uma negociação ou comunicação com este cliente."
                ctaLabel="Criar primeira negociação"
                onCta={handleNewNegotiation}
              />
            </Card>
          )}

          <Tabs id="profile360-tour-tabs" value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
            <Tab label="Visão geral" />
            <Tab label="Negociações" />
            <Tab label="Comunicação" />
            <Tab label="Metas" />
            <Tab label="Timeline" />
          </Tabs>

          {tab === 0 && (
            <Profile360OverviewTab
              openItems={data.negotiations.open}
              recentConcluded={data.negotiations.recentConcluded}
              onNegotiationClick={handleNegotiationClick}
              onCreateNegotiation={handleNewNegotiation}
            />
          )}
          {tab === 1 && (
            <Profile360NegotiationsTab
              openItems={data.negotiations.open}
              recentConcluded={data.negotiations.recentConcluded}
              cancelled={data.negotiations.cancelled}
              onNegotiationClick={handleNegotiationClick}
            />
          )}
          {tab === 2 && (
            <Profile360CommunicationsTab items={data.communications} onNewCommunication={() => setCommOpen(true)} />
          )}
          {tab === 3 && <Profile360GoalsTab goals={data.goals} customer={data.customer} />}
          {tab === 4 && <TimelineFeed events={data.timeline} />}
        </>
      )}

      <ChurnDetailsDialog
        open={churnOpen}
        onClose={() => setChurnOpen(false)}
        churn={effectiveChurnRisk}
        customerId={customerId}
      />

      <QuickCommunicationDialog
        open={commOpen}
        customerId={customerId}
        onClose={() => setCommOpen(false)}
        onSuccess={() => mutate()}
      />

      <NegotiationFormDialog
        open={negOpen}
        mode={negMode}
        negotiation={editingNeg || undefined}
        presetCustomerId={negMode === 'create' ? customerId : undefined}
        onClose={() => {
          setNegOpen(false);
          setEditingNeg(null);
        }}
        onCreated={() => mutate()}
        onUpdated={() => mutate()}
      />

      <CustomerProfile360Tour pageReady={Boolean(data)} onTabChange={setTab} />
    </Box>
  );
}
