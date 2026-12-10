import { lazy, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

// project imports
import Loadable from 'components/Loadable';
import Permission from 'components/Permission';
import {
  COMMERCIAL_TASKS_READ_RULES,
  CRM_CUSTOMERS_READ_RULES,
  CRM_FUNNELS_READ_RULES,
  CRM_ORDERS_READ_RULES,
  UNIFIED_DASHBOARD_RULES
} from 'constants/crmPermissions';
import DashboardLayout from 'layout/Dashboard';
import PagesLayout from 'layout/Pages';
import CrmOnboardingBoundary from 'components/crm/CrmOnboardingBoundary';

// pages routing
const MaintenanceError = Loadable(lazy(() => import('pages/maintenance/404')));
const MaintenanceError500 = Loadable(lazy(() => import('pages/maintenance/500')));
const MaintenanceUnderConstruction = Loadable(lazy(() => import('pages/maintenance/under-construction')));
const MaintenanceComingSoon = Loadable(lazy(() => import('pages/maintenance/coming-soon')));

// Dashboard Gerencial
// CRM - Cliente 360°
const Cliente360Page = Loadable(lazy(() => import('pages/crm/clientes')));
const CustomerProfile360Page = Loadable(lazy(() => import('pages/crm/clientes/[id]/360')));
// CRM - Vendedores
const VendedoresPage = Loadable(lazy(() => import('pages/crm/vendedores')));
const CrmGoalsPage = Loadable(lazy(() => import('pages/crm/metas')));
// CRM - Negociações
const NegotiationsPage = Loadable(lazy(() => import('pages/crm/negociacoes')));
const FunisPage = Loadable(lazy(() => import('pages/crm/funis')));

// Comercial
const CommercialIntelligenceHubPage = Loadable(lazy(() => import('pages/commercial/intelligence-hub')));
const CommercialDashboardPage = Loadable(lazy(() => import('pages/commercial/dashboard')));
const MarginRealizedPage = Loadable(lazy(() => import('pages/commercial/margin-realized')));
const ChurnTrendsPage = Loadable(lazy(() => import('pages/commercial/churn-trends')));
const FollowUpsPage = Loadable(lazy(() => import('pages/commercial/follow-ups')));
const OpportunitiesPage = Loadable(lazy(() => import('pages/commercial/opportunities')));
const CommercialTasksPage = Loadable(lazy(() => import('pages/commercial/tasks')));
const CommercialIndicatorsPage = Loadable(lazy(() => import('pages/commercial/indicadores')));
const LogisticsDashboardPage = Loadable(lazy(() => import('pages/logistica/dashboard')));
const LogisticsMaintenancePage = Loadable(lazy(() => import('pages/logistica/manutencao')));
const LogisticsFleetPage = Loadable(lazy(() => import('pages/logistica/fleet')));
const LogisticsOrdersPage = Loadable(lazy(() => import('pages/logistica/pedidos')));
const LogisticsRoutePlannerPage = Loadable(lazy(() => import('pages/logistica/planejador')));
const LogisticsPlannedRoutesPage = Loadable(lazy(() => import('pages/logistica/rotas-planejadas')));
const LogisticsClientWindowPage = Loadable(lazy(() => import('pages/logistica/janela-cliente')));
const LogisticsOrdersHistoryPage = Loadable(lazy(() => import('pages/logistica/historico-pedidos')));

// NOVO: Central de Dispositivos
const DevicesCenter = Loadable(lazy(() => import('pages/security/devices-center')));

// NOVO: Configurações da Conta
const AccountSettings = Loadable(lazy(() => import('pages/account')));

// NOVO: Colaboradores
const UsersPage = Loadable(lazy(() => import('pages/users')));
const SensitiveFieldsPage = Loadable(lazy(() => import('pages/sensitive-fields')));
// NOVO: Funções (roles)
const RolesPage = Loadable(lazy(() => import('pages/roles')));
// NOVO: Teste de Gravação
const RecorderTestPage = Loadable(lazy(() => import('pages/recorder-test')));
// NOVO: Departamentos
const DepartmentsPage = Loadable(lazy(() => import('pages/departments')));

// NOVO: Empresa
const CompanyPage = Loadable(lazy(() => import('pages/company')));

// Administração (abas: Funções, Clientes, Uso da IA)
const AdministrationPage = Loadable(lazy(() => import('pages/administration')));

// Produtos e Serviços (Administração) – página unificada com abas
const ProductsAndServicesPage = Loadable(lazy(() => import('pages/products-and-services')));

// NOVO: Clientes
const ClientsPage = Loadable(lazy(() => import('pages/clients')));
const NewClientPage = Loadable(lazy(() => import('pages/clients/new')));
const ClientDetailsPage = Loadable(lazy(() => import('pages/clients/[id]')));
const EditClientPage = Loadable(lazy(() => import('pages/clients/[id]/edit')));


// NOVO: Bloqueios de Conta
const AccountBlocksPage = Loadable(lazy(() => import('pages/security/account-blocks')));

// NOVO: Uso da IA
const AiUsagePage = Loadable(lazy(() => import('pages/ai-usage')));

// NOVO: Contratos
const ContractTemplatesPage = Loadable(lazy(() => import('pages/contracts/templates')));
const ContractsPage = Loadable(lazy(() => import('pages/contracts')));
const NewContractPage = Loadable(lazy(() => import('pages/contracts/new')));
const ContractViewPage = Loadable(lazy(() => import('pages/contracts/[id]')));
const EditContractPage = Loadable(lazy(() => import('pages/contracts/[id]/edit')));


// NOVO: Financeiro

// Dashboard unificado
const UnifiedDashboardPage = Loadable(lazy(() => import('pages/dashboard')));

// Home (página inicial após login)
const HomePage = Loadable(lazy(() => import('pages/home')));

function RequirePermission({ rule, children }: { rule: string | string[]; children: ReactNode }) {
  return (
    <Permission rule={rule} fallback={<Navigate to="/home" replace />}>
      {children}
    </Permission>
  );
}

// ==============================|| MAIN ROUTING ||============================== //

const MainRoutes = {
  path: '/',
  children: [
    {
      path: '/',
      element: <DashboardLayout />,
      children: [
        {
          index: true,
          element: <Navigate to="/home" replace />
        },
        {
          path: 'home',
          element: <HomePage />
        },
        {
          path: 'dashboard',
          element: (
            <RequirePermission rule={[...UNIFIED_DASHBOARD_RULES]}>
              <UnifiedDashboardPage />
            </RequirePermission>
          )
        },
        {
          path: 'commercial',
          element: (
            <RequirePermission rule={[...CRM_CUSTOMERS_READ_RULES]}>
              <CommercialIntelligenceHubPage />
            </RequirePermission>
          )
        },
        {
          path: 'commercial/analytics',
          element: (
            <RequirePermission rule={[...CRM_ORDERS_READ_RULES]}>
              <CommercialDashboardPage />
            </RequirePermission>
          )
        },
        {
          path: 'commercial/margin-realized',
          element: (
            <RequirePermission rule={[...CRM_ORDERS_READ_RULES]}>
              <MarginRealizedPage />
            </RequirePermission>
          )
        },
        {
          path: 'commercial/churn-trends',
          element: (
            <RequirePermission rule={[...CRM_CUSTOMERS_READ_RULES]}>
              <ChurnTrendsPage />
            </RequirePermission>
          )
        },
        {
          path: 'commercial/follow-ups',
          element: (
            <RequirePermission rule={[...CRM_CUSTOMERS_READ_RULES]}>
              <FollowUpsPage />
            </RequirePermission>
          )
        },
        {
          path: 'commercial/opportunities',
          element: (
            <RequirePermission rule={[...CRM_CUSTOMERS_READ_RULES]}>
              <OpportunitiesPage />
            </RequirePermission>
          )
        },
        {
          path: 'commercial/indicadores',
          element: (
            <RequirePermission rule={[...CRM_ORDERS_READ_RULES]}>
              <CommercialIndicatorsPage />
            </RequirePermission>
          )
        },
        {
          path: 'commercial/tasks',
          element: (
            <RequirePermission rule={[...COMMERCIAL_TASKS_READ_RULES]}>
              <CommercialTasksPage />
            </RequirePermission>
          )
        },
        {
          path: 'logistica/dashboard',
          element: <LogisticsDashboardPage />
        },
        {
          path: 'logistica',
          element: <Navigate to="/logistica/dashboard" replace />
        },
        {
          path: 'logistica/manutencao',
          element: <LogisticsMaintenancePage />
        },
        {
          path: 'logistica/frota',
          element: <LogisticsFleetPage />
        },
        {
          path: 'logistica/pedidos',
          element: <LogisticsOrdersPage />
        },
        {
          path: 'logistica/planejador',
          element: <LogisticsRoutePlannerPage />
        },
        {
          path: 'logistica/rotas-planejadas',
          element: <LogisticsPlannedRoutesPage />
        },
        {
          path: 'logistica/janela-cliente',
          element: <LogisticsClientWindowPage />
        },
        {
          path: 'logistica/historico-pedidos',
          element: <LogisticsOrdersHistoryPage />
        },
        {
          path: 'logistica/armazenagem',
          element: <Navigate to="/logistica/dashboard" replace />
        },
        {
          path: 'crm',
          element: <Navigate to="/commercial" replace />
        },
        {
          path: 'crm/metas',
          element: (
            <RequirePermission rule={[...CRM_ORDERS_READ_RULES]}>
              <CrmOnboardingBoundary page="metas">
                <CrmGoalsPage />
              </CrmOnboardingBoundary>
            </RequirePermission>
          )
        },
        {
          path: 'crm/clientes',
          element: (
            <RequirePermission rule={[...CRM_CUSTOMERS_READ_RULES]}>
              <CrmOnboardingBoundary page="clientes">
                <Cliente360Page />
              </CrmOnboardingBoundary>
            </RequirePermission>
          )
        },
        {
          path: 'crm/clientes/:id/360',
          element: (
            <RequirePermission rule={[...CRM_CUSTOMERS_READ_RULES]}>
              <CustomerProfile360Page />
            </RequirePermission>
          )
        },
        {
          path: 'crm/negociacoes',
          element: (
            <RequirePermission rule={[...CRM_ORDERS_READ_RULES]}>
              <CrmOnboardingBoundary page="negociacoes">
                <NegotiationsPage />
              </CrmOnboardingBoundary>
            </RequirePermission>
          )
        },
        {
          path: 'crm/funis',
          element: (
            <RequirePermission rule={[...CRM_FUNNELS_READ_RULES]}>
              <CrmOnboardingBoundary page="funis">
                <FunisPage />
              </CrmOnboardingBoundary>
            </RequirePermission>
          )
        },
        {
          path: 'crm/vendedores',
          element: (
            <RequirePermission rule={[...CRM_ORDERS_READ_RULES]}>
              <VendedoresPage />
            </RequirePermission>
          )
        },
        {
          path: 'devices',
          element: <DevicesCenter />
        },
        // NOVO: Bloqueios de Conta
        {
          path: 'blocks',
          element: <AccountBlocksPage />
        },
        {
          path: 'account',
          element: <AccountSettings />
        },
        {
          path: 'users',
          element: <UsersPage />
        },
        {
          path: 'roles',
          element: <RolesPage />
        },
        {
          path: 'recorder-test',
          element: <RecorderTestPage />
        },
        {
          path: 'departments',
          element: <DepartmentsPage />
        },
        {
          path: 'company',
          element: <CompanyPage />
        },
        {
          path: 'administration',
          element: <AdministrationPage />
        },
        {
          path: 'produtos-servicos',
          element: <ProductsAndServicesPage />
        },
        {
          path: 'clients',
          element: <ClientsPage />
        },
        {
          path: 'clients/new',
          element: <NewClientPage />
        },
        {
          path: 'clients/:id',
          element: <ClientDetailsPage />
        },
        {
          path: 'clients/:id/edit',
          element: <EditClientPage />
        },
        {
          path: 'sensitive-fields',
          element: <SensitiveFieldsPage />
        },
        {
          path: 'ai-usage',
          element: <AiUsagePage />
        },
        // NOVO: Contratos
        {
          path: 'contracts/templates',
          element: <ContractTemplatesPage />
        },
        {
          path: 'contracts/new',
          element: <NewContractPage />
        },
        {
          path: 'contracts/:id',
          element: <ContractViewPage />
        },
        {
          path: 'contracts/:id/edit',
          element: <EditContractPage />
        },
        {
          path: 'contracts',
          element: <ContractsPage />
        },

      ]
    },
    {
      path: '/maintenance',
      element: <PagesLayout />,
      children: [
        {
          path: '404',
          element: <MaintenanceError />
        },
        {
          path: '500',
          element: <MaintenanceError500 />
        },
        {
          path: 'under-construction',
          element: <MaintenanceUnderConstruction />
        },
        {
          path: 'coming-soon',
          element: <MaintenanceComingSoon />
        }
      ]
    }
  ]
};

export default MainRoutes;
