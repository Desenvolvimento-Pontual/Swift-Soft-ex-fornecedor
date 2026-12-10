// assets
import DashboardOutlined from '@ant-design/icons/DashboardOutlined';
import FundProjectionScreenOutlined from '@ant-design/icons/FundProjectionScreenOutlined';
import TeamOutlined from '@ant-design/icons/TeamOutlined';
import SafetyOutlined from '@ant-design/icons/SafetyOutlined';
import AppstoreOutlined from '@ant-design/icons/AppstoreOutlined';
import SettingOutlined from '@ant-design/icons/SettingOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';
import BankOutlined from '@ant-design/icons/BankOutlined';
import HomeOutlined from '@ant-design/icons/HomeOutlined';
import CarryOutOutlined from '@ant-design/icons/CarryOutOutlined';
import FilterOutlined from '@ant-design/icons/FilterOutlined';
import DeploymentUnitOutlined from '@ant-design/icons/DeploymentUnitOutlined';
import PartitionOutlined from '@ant-design/icons/PartitionOutlined';
import FileDoneOutlined from '@ant-design/icons/FileDoneOutlined';
import HistoryOutlined from '@ant-design/icons/HistoryOutlined';
import TrophyOutlined from '@ant-design/icons/TrophyOutlined';
import RiseOutlined from '@ant-design/icons/RiseOutlined';
import BarChartOutlined from '@ant-design/icons/BarChartOutlined';
import LineChartOutlined from '@ant-design/icons/LineChartOutlined';
import StarOutlined from '@ant-design/icons/StarOutlined';
import BellOutlined from '@ant-design/icons/BellOutlined';
import AIIcon from 'components/icons/AIIcon';

// type
import { NavItemType } from 'types/menu';

import {
  COMMERCIAL_MENU_COLLAPSE_RULES,
  COMMERCIAL_TASKS_READ_RULES,
  CRM_CUSTOMERS_READ_RULES,
  CRM_FUNNELS_READ_RULES,
  CRM_MENU_COLLAPSE_RULES,
  CRM_ORDERS_READ_RULES,
  UNIFIED_DASHBOARD_RULES
} from 'constants/crmPermissions';

// icons
const icons = {
  DashboardOutlined,
  FundProjectionScreenOutlined,
  TeamOutlined,
  SafetyOutlined,
  AppstoreOutlined,
  SettingOutlined,
  UserOutlined,
  BankOutlined,
  HomeOutlined,
  FilterOutlined,
  DeploymentUnitOutlined,
  PartitionOutlined,
  FileDoneOutlined,
  HistoryOutlined,
  TrophyOutlined,
  RiseOutlined,
  BarChartOutlined,
  LineChartOutlined,
  StarOutlined,
  BellOutlined,
  AIIcon,
  CarryOutOutlined
};

// ==============================|| MENU ITEMS - PAGES ||============================== //

const pages: NavItemType = {
  id: 'group-pages',
  title: 'pages',
  type: 'group',
  children: [

    // 👇 Menu "Administração" (acima do CRM)
    {
      id: 'administration',
      title: 'administration',
      type: 'collapse',
      icon: icons.SettingOutlined,
      children: [
        {
          id: 'company',
          title: 'company',
          type: 'item',
          icon: icons.BankOutlined,
          url: '/company',
          rule: 'company.read'
        },
        {
          id: 'departments',
          title: 'departments',
          type: 'item',
          icon: icons.AppstoreOutlined,
          url: '/departments',
          rule: 'departments.read'
        },
        {
          id: 'roles',
          title: 'roles',
          type: 'item',
          icon: icons.SafetyOutlined,
          url: '/roles',
          rule: 'roles.read'
        },
        {
          id: 'collaborators',
          title: 'users',
          type: 'item',
          icon: icons.TeamOutlined,
          url: '/users',
          rule: 'users.read'
        },
        {
          id: 'clients',
          title: 'customer',
          type: 'item',
          icon: icons.UserOutlined,
          url: '/clients',
          rule: 'customers.read'
        },
        {
          id: 'ai-usage',
          title: 'ai-usage',
          type: 'item',
          icon: icons.AIIcon,
          url: '/ai-usage',
          rule: 'ai.usage.read'
        },
        {
          id: 'products-and-services',
          title: 'products-and-services',
          type: 'item',
          icon: icons.AppstoreOutlined,
          url: '/produtos-servicos',
          rule: 'products.read'
        }
      ]
    },
    // 👇 Menu "Comercial" (CRM + tarefas/rotinas)
    {
      id: 'commercial',
      title: 'commercial',
      type: 'collapse',
      icon: icons.FundProjectionScreenOutlined,
      rule: [...COMMERCIAL_MENU_COLLAPSE_RULES],
      children: [
        {
          id: 'unified-dashboard',
          title: 'Painel de Controle',
          type: 'item',
          icon: icons.DashboardOutlined,
          url: '/dashboard',
          rule: [...UNIFIED_DASHBOARD_RULES]
        },
        {
          id: 'commercial-intelligence-hub',
          title: 'Inteligência Comercial',
          type: 'item',
          icon: icons.RiseOutlined,
          url: '/commercial',
          rule: [...CRM_CUSTOMERS_READ_RULES]
        },
        {
          id: 'commercial-analytics',
          title: 'Painel Analítico',
          type: 'item',
          icon: icons.BarChartOutlined,
          url: '/commercial/analytics',
          rule: [...CRM_ORDERS_READ_RULES]
        },
        {
          id: 'commercial-margin-realized',
          title: 'Margem realizada',
          type: 'item',
          icon: icons.RiseOutlined,
          url: '/commercial/margin-realized',
          rule: [...CRM_ORDERS_READ_RULES]
        },
        {
          id: 'commercial-churn-trends',
          title: 'Tendências de churn',
          type: 'item',
          icon: icons.LineChartOutlined,
          url: '/commercial/churn-trends',
          rule: [...CRM_CUSTOMERS_READ_RULES]
        },
        {
          id: 'commercial-follow-ups',
          title: 'Follow-ups',
          type: 'item',
          icon: icons.BellOutlined,
          url: '/commercial/follow-ups',
          rule: [...CRM_CUSTOMERS_READ_RULES]
        },
        {
          id: 'commercial-opportunities',
          title: 'Top oportunidades',
          type: 'item',
          icon: icons.StarOutlined,
          url: '/commercial/opportunities',
          rule: [...CRM_CUSTOMERS_READ_RULES]
        },
        {
          id: 'crm',
          title: 'crm',
          type: 'collapse',
          icon: icons.FundProjectionScreenOutlined,
          rule: [...CRM_MENU_COLLAPSE_RULES],
          children: [
            {
              id: 'crm-goals',
              title: 'Metas CRM',
              type: 'item',
              icon: icons.TrophyOutlined,
              url: '/crm/metas',
              rule: [...CRM_ORDERS_READ_RULES]
            },
            {
              id: 'negotiations',
              title: 'negotiations',
              type: 'item',
              icon: icons.FundProjectionScreenOutlined,
              url: '/crm/negociacoes',
              rule: [...CRM_ORDERS_READ_RULES]
            },
            {
              id: 'funis',
              title: 'funis',
              type: 'item',
              icon: icons.FilterOutlined,
              url: '/crm/funis',
              rule: [...CRM_FUNNELS_READ_RULES]
            },
            {
              id: 'crm-clientes',
              title: 'customer',
              type: 'item',
              icon: icons.UserOutlined,
              url: '/crm/clientes',
              rule: [...CRM_CUSTOMERS_READ_RULES]
            }
          ]
        },
        {
          id: 'commercial-tasks',
          title: 'Tarefas e Rotinas',
          type: 'item',
          icon: icons.AppstoreOutlined,
          url: '/commercial/tasks',
          rule: [...COMMERCIAL_TASKS_READ_RULES]
        }
      ]
    },
    {
      id: 'logistica',
      title: 'Logística',
      type: 'collapse',
      icon: icons.HomeOutlined,
      children: [
        {
          id: 'logistica-dashboard',
          title: 'Painel de Controle',
          type: 'item',
          icon: icons.DashboardOutlined,
          url: '/logistica/dashboard',
          rule: 'fleet.logistics.read'
        },
        {
          id: 'logistica-pedidos',
          title: 'Pedidos',
          type: 'item',
          icon: icons.FileDoneOutlined,
          url: '/logistica/pedidos',
          rule: ['orders.read', 'fleet.logistics.read']
        },
        {
          id: 'logistica-planejador',
          title: 'Planejador de Rotas',
          type: 'item',
          icon: icons.PartitionOutlined,
          url: '/logistica/planejador',
          rule: ['orders.read', 'fleet.logistics.read']
        },
        {
          id: 'logistica-rotas-planejadas',
          title: 'Rotas Planejadas',
          type: 'item',
          icon: icons.DeploymentUnitOutlined,
          url: '/logistica/rotas-planejadas',
          rule: ['orders.read', 'fleet.logistics.read']
        },
        {
          id: 'logistica-frota',
          title: 'Frota',
          type: 'item',
          icon: icons.TeamOutlined,
          url: '/logistica/frota',
          rule: [
            'fleet.logistics.read',
            'fleet.trucks.read',
            'fleet.tanks.read',
            'fleet.compartments.read',
            'fleet.tires.read',
            'fleet.truck_documents.read'
          ]
        },
        {
          id: 'logistica-manutencao',
          title: 'Manutenção',
          type: 'item',
          icon: icons.SettingOutlined,
          url: '/logistica/manutencao',
          rule: 'fleet.logistics.read'
        },
        {
          id: 'logistica-historico-pedidos',
          title: 'Histórico de Pedidos',
          type: 'item',
          icon: icons.HistoryOutlined,
          url: '/logistica/historico-pedidos',
          rule: ['orders.read', 'fleet.logistics.read']
        },
        {
          id: 'logistica-janela-cliente',
          title: 'Janela do Cliente',
          type: 'item',
          icon: icons.UserOutlined,
          url: '/logistica/janela-cliente',
          rule: ['orders.read', 'fleet.logistics.read']
        }
      ]
    },
    // 👇 Menu "Indicadores" (fora de Comercial)
    {
      id: 'commercial-indicators',
      title: 'Indicadores de Mercado',
      type: 'item',
      icon: icons.DashboardOutlined,
      url: '/commercial/indicadores',
      rule: [...CRM_ORDERS_READ_RULES]
    }
  ]
};

export default pages;
