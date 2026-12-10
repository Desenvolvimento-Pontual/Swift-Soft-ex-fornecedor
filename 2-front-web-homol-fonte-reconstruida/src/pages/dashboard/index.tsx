import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Chip from '@mui/material/Chip';
import { useTheme } from '@mui/material/styles';

import DashboardOutlined from '@ant-design/icons/DashboardOutlined';
import TeamOutlined from '@ant-design/icons/TeamOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';

import Permission from 'components/Permission';
import {
  CRM_CUSTOMERS_READ_RULES,
  CRM_ORDERS_READ_RULES
} from 'constants/crmPermissions';

type DashboardCategory = 'all' | 'sellers' | 'customers';

export default function UnifiedDashboardPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const [category, setCategory] = useState<DashboardCategory>('all');

  const showSellers = category === 'all' || category === 'sellers';
  const showCustomers = category === 'all' || category === 'customers';

  const cardSx = {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    borderRadius: 2,
    border: `1px solid ${theme.palette.divider}`
  } as const;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={600} color="text.primary">
          Dashboard Comercial 
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Visao unificada com atalhos para comercial, CRM, vendedores e clientes.
        </Typography>
      </Box>

      <Card sx={{ mb: 3 }}>
        <Tabs
          value={category}
          onChange={(_, value: DashboardCategory) => setCategory(value)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ px: 2, pt: 1 }}
        >
          <Tab value="all" label="Todos" />
          <Tab
            value="sellers"
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TeamOutlined /> <span>Vendedores</span>
              </Box>
            }
          />
          <Tab
            value="customers"
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <UserOutlined /> <span>Clientes</span>
              </Box>
            }
          />
        </Tabs>
      </Card>

      <Grid container spacing={2}>
        {category === 'all' && (
          <Grid size={{ xs: 12 }}>
            <Card sx={cardSx}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                  <DashboardOutlined />
                  <Typography variant="h6">Dashboard Comercial & CRM</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Hub consolidado: receita, churn, pipeline, follow-ups e mercado em uma única visão.
                </Typography>
                <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip size="small" label="Comercial" color="primary" variant="outlined" />
                  <Chip size="small" label="CRM" color="secondary" variant="outlined" />
                  <Chip size="small" label="Churn" variant="outlined" />
                </Box>
              </CardContent>
              <CardActions sx={{ mt: 'auto', px: 2, pb: 2, gap: 1, flexWrap: 'wrap' }}>
                <Permission rule={[...CRM_ORDERS_READ_RULES]}>
                  <Button size="small" variant="contained" color="primary" onClick={() => navigate('/commercial')}>
                    Abrir inteligência comercial
                  </Button>
                </Permission>
              </CardActions>
            </Card>
          </Grid>
        )}

        {showSellers && (
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={cardSx}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                  <TeamOutlined />
                  <Typography variant="h6">Vendedores</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Acesse o painel de vendedores para acompanhar metas, performance e carteira.
                </Typography>
                <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip size="small" label="Equipe comercial" variant="outlined" />
                  <Chip size="small" label="Metas & performance" variant="outlined" />
                </Box>
              </CardContent>
              <CardActions sx={{ mt: 'auto', px: 2, pb: 2 }}>
                <Permission rule={[...CRM_ORDERS_READ_RULES]}>
                  <Button size="small" variant="contained" color="primary" onClick={() => navigate('/crm/vendedores')}>
                    Abrir vendedores
                  </Button>
                </Permission>
              </CardActions>
            </Card>
          </Grid>
        )}

        {showCustomers && (
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={cardSx}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                  <UserOutlined />
                  <Typography variant="h6">Clientes</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Acesse a carteira de clientes, cliente 360 e contatos em um so lugar.
                </Typography>
                <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip size="small" label="Clientes" variant="outlined" />
                  <Chip size="small" label="Cliente 360" variant="outlined" />
                </Box>
              </CardContent>
              <CardActions sx={{ mt: 'auto', px: 2, pb: 2, gap: 1, flexWrap: 'wrap' }}>
                <Permission rule="customers.read">
                  <Button size="small" variant="contained" color="primary" onClick={() => navigate('/clients')}>
                    Clientes
                  </Button>
                </Permission>
                <Permission rule={[...CRM_CUSTOMERS_READ_RULES]}>
                  <Button size="small" variant="contained" color="primary" onClick={() => navigate('/crm/clientes')}>
                    Clientes 360
                  </Button>
                </Permission>
              </CardActions>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
