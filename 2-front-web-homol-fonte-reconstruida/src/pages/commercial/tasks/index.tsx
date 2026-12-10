import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TablePagination from '@mui/material/TablePagination';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import Autocomplete from '@mui/material/Autocomplete';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useTheme } from '@mui/material/styles';

import AlertOutlined from '@ant-design/icons/AlertOutlined';
import CalendarOutlined from '@ant-design/icons/CalendarOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import ClockCircleOutlined from '@ant-design/icons/ClockCircleOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import EnvironmentOutlined from '@ant-design/icons/EnvironmentOutlined';
import FundProjectionScreenOutlined from '@ant-design/icons/FundProjectionScreenOutlined';
import PhoneOutlined from '@ant-design/icons/PhoneOutlined';
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import ReloadOutlined from '@ant-design/icons/ReloadOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import WarningOutlined from '@ant-design/icons/WarningOutlined';

import {
  cleanTaskDescription,
  createTask,
  createTaskCheckin,
  deleteTask,
  getAlertType,
  listTasks,
  normalizeTaskDisplayText,
  refreshCommercialMetrics,
  runCommercialAlerts,
  taskStatusLabel,
  taskTypeLabel,
  updateTask,
  type CommercialTask,
  type TaskNotificationTime,
  type TaskRecurrenceType,
  type TaskStatus,
  type TaskType
} from 'api/tasks';
import { openSnackbar } from 'api/snackbar';
import { listUsers } from 'api/users';
import { listCustomers, type Customer } from 'api/customers';
import { listNegotiations, type Negotiation } from 'api/negotiations';
import Permission from 'components/Permission';
import { usePermission } from 'hooks/usePermission';
import { useRealtime } from 'hooks/useRealtime';
import type { TasksAlertsFailedEvent, TasksMetricsRefreshFailedEvent } from 'types/realtimeEvents';
import useDebounced from 'utils/useDebounced';
import type { UserRow } from 'types/users';

const TASK_TYPES: Array<{ value: TaskType; label: string }> = [
  { value: 'EMAIL', label: taskTypeLabel.EMAIL },
  { value: 'CALL', label: taskTypeLabel.CALL },
  { value: 'MEETING', label: taskTypeLabel.MEETING },
  { value: 'WHATSAPP', label: taskTypeLabel.WHATSAPP },
  { value: 'FOLLOW_UP', label: taskTypeLabel.FOLLOW_UP },
  { value: 'ONBOARDING', label: taskTypeLabel.ONBOARDING },
  { value: 'IN_PERSON_VISIT', label: taskTypeLabel.IN_PERSON_VISIT },
  { value: 'TASK', label: taskTypeLabel.TASK }
];

const TASK_STATUSES: Array<{ value: TaskStatus; label: string }> = [
  { value: 'PENDING', label: taskStatusLabel.PENDING },
  { value: 'IN_PROGRESS', label: taskStatusLabel.IN_PROGRESS },
  { value: 'COMPLETED', label: taskStatusLabel.COMPLETED },
  { value: 'CANCELED', label: taskStatusLabel.CANCELED },
  { value: 'LATE', label: taskStatusLabel.LATE },
  { value: 'SCHEDULED', label: taskStatusLabel.SCHEDULED }
];

const RECURRENCE_TYPES: Array<{ value: TaskRecurrenceType; label: string }> = [
  { value: 'WEEKLY', label: 'Semanal' },
  { value: 'BIWEEKLY', label: 'Quinzenal' },
  { value: 'MONTHLY', label: 'Mensal' }
];

const WEEK_DAYS = [
  { value: 0, label: 'Dom' },
  { value: 1, label: 'Seg' },
  { value: 2, label: 'Ter' },
  { value: 3, label: 'Qua' },
  { value: 4, label: 'Qui' },
  { value: 5, label: 'Sex' },
  { value: 6, label: 'Sab' }
];

const NOTIFICATION_TIMES: Array<{ value: TaskNotificationTime; label: string }> = [
  { value: 'AT_TIME', label: 'No horario' },
  { value: 'FIVE_MINUTES', label: '5 minutos antes' },
  { value: 'FIFTEEN_MINUTES', label: '15 minutos antes' },
  { value: 'THIRTY_MINUTES', label: '30 minutos antes' },
  { value: 'ONE_HOUR', label: '1 hora antes' },
  { value: 'ONE_DAY', label: '1 dia antes' }
];

const RECURRENCE_LABEL: Record<TaskRecurrenceType, string> = {
  WEEKLY: 'Semanal',
  BIWEEKLY: 'Quinzenal',
  MONTHLY: 'Mensal'
};

function formatDate(value?: string | null, withTime = true) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return withTime ? date.toLocaleString('pt-BR') : date.toLocaleDateString('pt-BR');
}

function getCustomerName(task: CommercialTask) {
  const customer = task.customer ?? task.company;
  return customer?.displayName ?? customer?.name ?? (task as any).customerName ?? (task as any).companyName ?? '-';
}

function getOwnerName(task: CommercialTask) {
  const owner = task.owner ?? task.user;
  return owner?.fullName ?? owner?.name ?? owner?.email ?? (task as any).ownerName ?? '-';
}

function getStatusColor(status?: TaskStatus): 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info' {
  if (status === 'COMPLETED') return 'success';
  if (status === 'IN_PROGRESS' || status === 'SCHEDULED') return 'primary';
  if (status === 'CANCELED') return 'default';
  if (status === 'LATE') return 'error';
  return 'warning';
}

function getStatusIcon(status?: TaskStatus) {
  if (status === 'COMPLETED') return <CheckCircleOutlined />;
  if (status === 'IN_PROGRESS' || status === 'SCHEDULED') return <ClockCircleOutlined />;
  if (status === 'LATE') return <WarningOutlined />;
  return <ClockCircleOutlined />;
}

function toDateTimeLocal(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toApiDateTime(value: string) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function normalizeNumberList(value: unknown, fallback: number[] = []) {
  if (!Array.isArray(value)) return fallback;
  const numbers = value
    .map((item) => Number(item))
    .filter((item) => Number.isInteger(item));
  return Array.from(new Set(numbers)).sort((a, b) => a - b);
}

type TaskFormState = {
  title: string;
  description: string;
  type: TaskType;
  status: TaskStatus;
  scheduledDate: string;
  dueDate: string;
  ownerId: string;
  companyId: string;
  negotiationId: string;
  recurrenceEnabled: boolean;
  recurrenceType: TaskRecurrenceType;
  recurrenceWeekDays: number[];
  recurrenceMonthDays: number[];
  recurrenceHour: string;
  recurrenceMinute: string;
  recurrenceNotificationTime: TaskNotificationTime;
};

const emptyTaskForm = (): TaskFormState => ({
  title: '',
  description: '',
  type: 'FOLLOW_UP',
  status: 'PENDING',
  scheduledDate: '',
  dueDate: '',
  ownerId: '',
  companyId: '',
  negotiationId: '',
  recurrenceEnabled: false,
  recurrenceType: 'WEEKLY',
  recurrenceWeekDays: [1],
  recurrenceMonthDays: [1],
  recurrenceHour: '9',
  recurrenceMinute: '0',
  recurrenceNotificationTime: 'FIFTEEN_MINUTES'
});

function taskToForm(task: CommercialTask): TaskFormState {
  const recurrence = task.recurrence ?? (task as any).recurrence ?? null;
  const weekDays = normalizeNumberList(recurrence?.weekDays ?? recurrence?.week_days, [1]);
  const monthDays = normalizeNumberList(recurrence?.monthDays ?? recurrence?.month_days, [1]);
  return {
    title: normalizeTaskDisplayText(task.title || ''),
    description: cleanTaskDescription(task.description),
    type: task.type ?? 'FOLLOW_UP',
    status: task.status ?? 'PENDING',
    scheduledDate: toDateTimeLocal(task.scheduledDate),
    dueDate: toDateTimeLocal(task.dueDate),
    ownerId: task.ownerId ?? task.owner?.id ?? task.user?.id ?? '',
    companyId: task.companyId ?? task.customerId ?? task.company?.id ?? task.customer?.id ?? '',
    negotiationId: task.negotiationId ?? task.negotiation?.id ?? '',
    recurrenceEnabled: Boolean(recurrence),
    recurrenceType: recurrence?.type ?? 'WEEKLY',
    recurrenceWeekDays: weekDays.length ? weekDays : [1],
    recurrenceMonthDays: monthDays.length ? monthDays : [1],
    recurrenceHour: typeof recurrence?.hour === 'number' ? String(recurrence.hour) : '9',
    recurrenceMinute: typeof recurrence?.minute === 'number' ? String(recurrence.minute) : '0',
    recurrenceNotificationTime: recurrence?.notificationTime ?? recurrence?.notification_time ?? 'FIFTEEN_MINUTES'
  };
}

function formToPayload(form: TaskFormState) {
  const payload: any = {
    title: form.title.trim(),
    description: form.description.trim() || undefined,
    type: form.type,
    status: form.status,
    scheduledDate: toApiDateTime(form.scheduledDate),
    dueDate: toApiDateTime(form.dueDate),
    ownerId: form.ownerId.trim() || undefined,
    companyId: form.companyId.trim() || undefined,
    negotiationId: form.negotiationId.trim() || undefined
  };

  if (form.recurrenceEnabled) {
    const hour = Number(form.recurrenceHour);
    const minute = Number(form.recurrenceMinute);
    const weekDays = normalizeNumberList(form.recurrenceWeekDays).filter((day) => day >= 0 && day <= 6);
    const monthDays = normalizeNumberList(form.recurrenceMonthDays).filter((day) => day >= 1 && day <= 31);
    payload.recurrence = {
      type: form.recurrenceType,
      hour,
      minute,
      notificationTime: form.recurrenceNotificationTime,
      ...(form.recurrenceType === 'MONTHLY'
        ? { monthDays }
        : { weekDays })
    };
  }

  return payload;
}

function uniqueById<T extends { id: string }>(items: Array<T | null | undefined>) {
  const map = new Map<string, T>();
  items.forEach((item) => {
    if (item?.id && !map.has(item.id)) map.set(item.id, item);
  });
  return Array.from(map.values());
}

function getUserLabel(user: UserRow) {
  return user.email ? `${user.name} - ${user.email}` : user.name;
}

function getCustomerLabel(customer: Customer) {
  return customer.displayName ?? customer.name ?? customer.id;
}

function getNegotiationLabel(negotiation: Negotiation) {
  const title =
    negotiation.title ??
    (negotiation as any).name ??
    (negotiation.payload && ((negotiation.payload as any).title ?? (negotiation.payload as any).name)) ??
    `Negociacao ${negotiation.id}`;
  const customer = negotiation.customerName ?? (negotiation as any).companyName ?? (negotiation.payload as any)?.companyName;
  return customer ? `${title} - ${customer}` : title;
}

function toggleNumber(list: number[], value: number) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value].sort((a, b) => a - b);
}

function getRecurrenceLabel(task: CommercialTask) {
  const recurrence = task.recurrence ?? (task as any).recurrence;
  if (!recurrence?.type) return null;
  const label = RECURRENCE_LABEL[recurrence.type as TaskRecurrenceType] ?? 'Recorrente';
  if (recurrence.type === 'MONTHLY') {
    const monthDays = normalizeNumberList(recurrence.monthDays ?? recurrence.month_days);
    return monthDays.length ? `${label}: dias ${monthDays.join(', ')}` : label;
  }
  const weekDays = normalizeNumberList(recurrence.weekDays ?? recurrence.week_days);
  if (!weekDays.length) return label;
  const names = weekDays
    .map((value) => WEEK_DAYS.find((day) => day.value === value)?.label)
    .filter(Boolean)
    .join(', ');
  return names ? `${label}: ${names}` : label;
}

export default function CommercialTasksPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const primary = theme.palette.primary.main;
  const canReadTasks = usePermission('tasks.findAll');
  const canFindTask = usePermission('tasks.findOne');
  const canCreateTask = usePermission('tasks.create');
  const canUpdateTask = usePermission('tasks.update');
  const canDeleteTask = usePermission('tasks.delete');
  const canRunTaskAlerts = usePermission('tasks.alerts.run');
  const canCheckinTask = usePermission('tasks.checkin');

  const [tab, setTab] = useState<'all' | 'alerts'>('all');
  const [items, setItems] = useState<CommercialTask[]>([]);
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const alertsFlowPending = useRef({ metrics: false, alerts: false });

  const finishAlertsFlowIfDone = (successMessage?: string) => {
    const p = alertsFlowPending.current;
    if (!p.metrics && !p.alerts) {
      setActionLoading(false);
      if (successMessage) {
        openSnackbar({ open: true, message: successMessage, variant: 'alert', alert: { color: 'success' } } as any);
      }
      void loadTasks();
    }
  };

  useRealtime('tasks:metrics-refreshed', () => {
    alertsFlowPending.current.metrics = false;
    finishAlertsFlowIfDone();
  });

  useRealtime('tasks:metrics-refresh-failed', (raw) => {
    const data = raw as TasksMetricsRefreshFailedEvent;
    alertsFlowPending.current.metrics = false;
    alertsFlowPending.current.alerts = false;
    setActionLoading(false);
    openSnackbar({
      open: true,
      message: `Falha no refresh de métricas: ${data.error}`,
      variant: 'alert',
      alert: { color: 'error' }
    } as any);
  });

  useRealtime('tasks:alerts-finished', () => {
    alertsFlowPending.current.alerts = false;
    setTab('alerts');
    setStatus('PENDING');
    finishAlertsFlowIfDone('Métricas e alertas comerciais atualizados.');
  });

  useRealtime('tasks:alerts-failed', (raw) => {
    const data = raw as TasksAlertsFailedEvent;
    alertsFlowPending.current.alerts = false;
    alertsFlowPending.current.metrics = false;
    setActionLoading(false);
    openSnackbar({
      open: true,
      message: `Falha nos alertas: ${data.error}`,
      variant: 'alert',
      alert: { color: 'error' }
    } as any);
  });
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TaskStatus | ''>('');
  const [type, setType] = useState<TaskType | ''>('');
  const [customerId, setCustomerId] = useState('');
  const [negotiationId, setNegotiationId] = useState('');
  const debouncedSearch = useDebounced(search, 400);

  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<CommercialTask | null>(null);
  const [taskForm, setTaskForm] = useState<TaskFormState>(emptyTaskForm);
  const [deleteTarget, setDeleteTarget] = useState<CommercialTask | null>(null);
  const [ownerOptions, setOwnerOptions] = useState<UserRow[]>([]);
  const [customerOptions, setCustomerOptions] = useState<Customer[]>([]);
  const [negotiationOptions, setNegotiationOptions] = useState<Negotiation[]>([]);
  const [selectedOwner, setSelectedOwner] = useState<UserRow | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedNegotiation, setSelectedNegotiation] = useState<Negotiation | null>(null);
  const [ownerSearch, setOwnerSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [negotiationSearch, setNegotiationSearch] = useState('');
  const debouncedOwnerSearch = useDebounced(ownerSearch, 350);
  const debouncedCustomerSearch = useDebounced(customerSearch, 350);
  const debouncedNegotiationSearch = useDebounced(negotiationSearch, 350);

  const [rescheduleTarget, setRescheduleTarget] = useState<CommercialTask | null>(null);
  const [scheduledDate, setScheduledDate] = useState('');
  const [dueDate, setDueDate] = useState('');

  const [checkinTarget, setCheckinTarget] = useState<CommercialTask | null>(null);
  const [checkin, setCheckin] = useState({
    latitude: '',
    longitude: '',
    accuracy: '',
    occurrence: new Date().toISOString().slice(0, 10),
    note: ''
  });

  const paperSx = {
    p: 2,
    borderRadius: 2,
    border: `1px solid ${theme.palette.divider}`,
    bgcolor: theme.palette.background.paper,
    boxShadow: theme.palette.mode === 'dark' ? '0 2px 12px rgba(0,0,0,0.35)' : '0 2px 12px rgba(15,23,42,0.06)'
  };

  const activeFilters = useMemo(() => {
    let count = 0;
    if (status) count += 1;
    if (type) count += 1;
    if (customerId.trim()) count += 1;
    if (negotiationId.trim()) count += 1;
    if (debouncedSearch.trim()) count += 1;
    return count;
  }, [customerId, debouncedSearch, negotiationId, status, type]);

  async function loadTasks() {
    try {
      setLoading(true);
      setError('');
      const res = await listTasks({
        page: page + 1,
        limit,
        orderBy: 'desc',
        status,
        type,
        customerId: customerId.trim() || undefined,
        negotiationId: negotiationId.trim() || undefined,
        filter: tab === 'alerts' ? 'alert:' : debouncedSearch.trim() || undefined
      });

      setItems(res.data ?? []);
      setTotal(res.pagination.total);
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Falha ao carregar tarefas comerciais.';
      setError(message);
      openSnackbar({ open: true, message, variant: 'alert', alert: { color: 'error' } } as any);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, status, type, customerId, negotiationId, debouncedSearch, tab]);

  useEffect(() => {
    setPage(0);
  }, [status, type, customerId, negotiationId, debouncedSearch, tab]);

  useEffect(() => {
    if (!taskFormOpen) return;
    let cancelled = false;

    async function loadOwners() {
      try {
        const res = await listUsers({ search: debouncedOwnerSearch.trim() || undefined, page: 1, limit: 20 });
        if (!cancelled) setOwnerOptions(uniqueById([selectedOwner, ...(res.data ?? [])]));
      } catch {
        if (!cancelled) setOwnerOptions(uniqueById([selectedOwner]));
      }
    }

    loadOwners();
    return () => {
      cancelled = true;
    };
  }, [taskFormOpen, debouncedOwnerSearch, selectedOwner]);

  useEffect(() => {
    if (!taskFormOpen) return;
    let cancelled = false;

    async function loadCustomers() {
      try {
        const res = await listCustomers({ search: debouncedCustomerSearch.trim() || undefined, page: 1, limit: 20 });
        if (!cancelled) setCustomerOptions(uniqueById([selectedCustomer, ...(res.data ?? [])]));
      } catch {
        if (!cancelled) setCustomerOptions(uniqueById([selectedCustomer]));
      }
    }

    loadCustomers();
    return () => {
      cancelled = true;
    };
  }, [taskFormOpen, debouncedCustomerSearch, selectedCustomer]);

  useEffect(() => {
    if (!taskFormOpen) return;
    let cancelled = false;

    async function loadNegotiations() {
      try {
        const res = await listNegotiations({ search: debouncedNegotiationSearch.trim() || undefined, page: 1, limit: 20 });
        if (!cancelled) setNegotiationOptions(uniqueById([selectedNegotiation, ...(res.data ?? [])]));
      } catch {
        if (!cancelled) setNegotiationOptions(uniqueById([selectedNegotiation]));
      }
    }

    loadNegotiations();
    return () => {
      cancelled = true;
    };
  }, [taskFormOpen, debouncedNegotiationSearch, selectedNegotiation]);

  const completeTask = async (task: CommercialTask) => {
    if (!canUpdateTask) {
      openSnackbar({ open: true, message: 'Você não tem permissão para atualizar tarefas.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }

    try {
      setActionLoading(true);
      await updateTask(task.id, { status: 'COMPLETED' });
      openSnackbar({ open: true, message: 'Tarefa concluida.', variant: 'alert', alert: { color: 'success' } } as any);
      await loadTasks();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao concluir tarefa.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setActionLoading(false);
    }
  };

  const runAlertsFlow = async () => {
    if (!canRunTaskAlerts) {
      openSnackbar({ open: true, message: 'Você não tem permissão para rodar alertas de tarefas.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }

    try {
      setActionLoading(true);
      alertsFlowPending.current = { metrics: true, alerts: true };
      await refreshCommercialMetrics();
      await runCommercialAlerts();
      openSnackbar({
        open: true,
        message: 'Métricas e alertas em processamento em segundo plano...',
        variant: 'alert',
        alert: { color: 'info' }
      } as any);
    } catch (err: any) {
      alertsFlowPending.current = { metrics: false, alerts: false };
      setActionLoading(false);
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao iniciar processamento de alertas comerciais.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    }
  };

  const openCreateTask = () => {
    if (!canCreateTask) {
      openSnackbar({ open: true, message: 'Você não tem permissão para criar tarefas.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }

    setEditingTask(null);
    setTaskForm(emptyTaskForm());
    setSelectedOwner(null);
    setSelectedCustomer(null);
    setSelectedNegotiation(null);
    setOwnerSearch('');
    setCustomerSearch('');
    setNegotiationSearch('');
    setTaskFormOpen(true);
  };

  const openEditTask = (task: CommercialTask) => {
    if (!canFindTask) {
      openSnackbar({ open: true, message: 'Você não tem permissão para visualizar detalhes da tarefa.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }
    if (!canUpdateTask) {
      openSnackbar({ open: true, message: 'Você não tem permissão para atualizar tarefas.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }

    const form = taskToForm(task);
    const owner = task.owner ?? task.user;
    const customer = task.customer ?? task.company;
    const negotiation = task.negotiation;
    const ownerOption =
      owner?.id || form.ownerId
        ? ({
            id: owner?.id ?? form.ownerId,
            name: owner?.fullName ?? owner?.name ?? owner?.email ?? 'Responsavel',
            email: owner?.email ?? ''
          } as UserRow)
        : null;
    const customerOption =
      customer?.id || form.companyId
        ? ({
            id: customer?.id ?? form.companyId,
            displayName: customer?.displayName ?? customer?.name ?? 'Cliente'
          } as Customer)
        : null;
    const negotiationOption =
      negotiation?.id || form.negotiationId
        ? ({
            id: negotiation?.id ?? form.negotiationId,
            title: (negotiation as any)?.title ?? `Negociacao ${negotiation?.id ?? form.negotiationId}`,
            status: negotiation?.status
          } as Negotiation)
        : null;

    setEditingTask(task);
    setTaskForm(form);
    setSelectedOwner(ownerOption);
    setSelectedCustomer(customerOption);
    setSelectedNegotiation(negotiationOption);
    setOwnerSearch(ownerOption ? getUserLabel(ownerOption) : '');
    setCustomerSearch(customerOption ? getCustomerLabel(customerOption) : '');
    setNegotiationSearch(negotiationOption ? getNegotiationLabel(negotiationOption) : '');
    setTaskFormOpen(true);
  };

  const saveTaskForm = async () => {
    if (editingTask && !canUpdateTask) {
      openSnackbar({ open: true, message: 'Você não tem permissão para atualizar tarefas.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }
    if (!editingTask && !canCreateTask) {
      openSnackbar({ open: true, message: 'Você não tem permissão para criar tarefas.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }

    const payload = formToPayload(taskForm);
    if (!payload.title) {
      openSnackbar({ open: true, message: 'Informe o titulo da tarefa.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }
    if (taskForm.recurrenceEnabled) {
      const hour = Number(taskForm.recurrenceHour);
      const minute = Number(taskForm.recurrenceMinute);
      if (!Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59) {
        openSnackbar({ open: true, message: 'Informe um horario valido para a recorrencia.', variant: 'alert', alert: { color: 'warning' } } as any);
        return;
      }
      if (taskForm.recurrenceType === 'MONTHLY' && taskForm.recurrenceMonthDays.length === 0) {
        openSnackbar({ open: true, message: 'Selecione ao menos um dia do mes.', variant: 'alert', alert: { color: 'warning' } } as any);
        return;
      }
      if (taskForm.recurrenceType !== 'MONTHLY' && taskForm.recurrenceWeekDays.length === 0) {
        openSnackbar({ open: true, message: 'Selecione ao menos um dia da semana.', variant: 'alert', alert: { color: 'warning' } } as any);
        return;
      }
    }

    try {
      setActionLoading(true);
      if (editingTask) {
        await updateTask(editingTask.id, payload);
        openSnackbar({ open: true, message: 'Tarefa atualizada.', variant: 'alert', alert: { color: 'success' } } as any);
      } else {
        await createTask(payload);
        openSnackbar({ open: true, message: 'Tarefa criada.', variant: 'alert', alert: { color: 'success' } } as any);
      }
      setTaskFormOpen(false);
      setEditingTask(null);
      await loadTasks();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || (editingTask ? 'Falha ao atualizar tarefa.' : 'Falha ao criar tarefa.'),
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setActionLoading(false);
    }
  };

  const confirmDeleteTask = async () => {
    if (!deleteTarget) return;
    if (!canDeleteTask) {
      openSnackbar({ open: true, message: 'Você não tem permissão para excluir tarefas.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }

    try {
      setActionLoading(true);
      await deleteTask(deleteTarget.id);
      setDeleteTarget(null);
      openSnackbar({ open: true, message: 'Tarefa excluida.', variant: 'alert', alert: { color: 'success' } } as any);
      await loadTasks();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao excluir tarefa.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setActionLoading(false);
    }
  };

  const openReschedule = (task: CommercialTask) => {
    if (!canUpdateTask) {
      openSnackbar({ open: true, message: 'Você não tem permissão para atualizar tarefas.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }

    setRescheduleTarget(task);
    setScheduledDate(toDateTimeLocal(task.scheduledDate));
    setDueDate(toDateTimeLocal(task.dueDate));
  };

  const saveReschedule = async () => {
    if (!rescheduleTarget) return;
    if (!canUpdateTask) {
      openSnackbar({ open: true, message: 'Você não tem permissão para atualizar tarefas.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }

    try {
      setActionLoading(true);
      await updateTask(rescheduleTarget.id, {
        scheduledDate: toApiDateTime(scheduledDate),
        dueDate: toApiDateTime(dueDate),
        status: 'SCHEDULED'
      });
      setRescheduleTarget(null);
      openSnackbar({ open: true, message: 'Tarefa reagendada.', variant: 'alert', alert: { color: 'success' } } as any);
      await loadTasks();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao reagendar tarefa.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setActionLoading(false);
    }
  };

  const openCheckin = (task: CommercialTask) => {
    if (!canCheckinTask) {
      openSnackbar({ open: true, message: 'Você não tem permissão para registrar check-in.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }

    setCheckinTarget(task);
    setCheckin({
      latitude: '',
      longitude: '',
      accuracy: '',
      occurrence: new Date().toISOString().slice(0, 10),
      note: ''
    });
  };

  const saveCheckin = async () => {
    if (!checkinTarget) return;
    if (!canCheckinTask) {
      openSnackbar({ open: true, message: 'Você não tem permissão para registrar check-in.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }

    const latitude = Number(checkin.latitude);
    const longitude = Number(checkin.longitude);
    const accuracy = checkin.accuracy ? Number(checkin.accuracy) : undefined;

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      openSnackbar({ open: true, message: 'Informe latitude e longitude validas.', variant: 'alert', alert: { color: 'warning' } } as any);
      return;
    }

    try {
      setActionLoading(true);
      await createTaskCheckin(checkinTarget.id, {
        latitude,
        longitude,
        accuracy,
        occurrence: checkin.occurrence,
        note: checkin.note || undefined
      });
      setCheckinTarget(null);
      openSnackbar({ open: true, message: 'Check-in registrado.', variant: 'alert', alert: { color: 'success' } } as any);
      await loadTasks();
    } catch (err: any) {
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao registrar check-in.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    } finally {
      setActionLoading(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setStatus('');
    setType('');
    setCustomerId('');
    setNegotiationId('');
  };

  if (!canReadTasks) {
    return (
      <Box>
        <Alert severity="warning">Você não tem permissão para visualizar tarefas comerciais.</Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h4" fontWeight={600} color="text.primary">
            Tarefas Comerciais
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Acompanhamento de tarefas, alertas comerciais e acoes vinculadas a negociacoes.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Permission rule="tasks.create">
            <Button variant="contained" startIcon={<PlusOutlined />} disabled={actionLoading} onClick={openCreateTask}>
              Nova tarefa
            </Button>
          </Permission>
          <Button variant="outlined" startIcon={<ReloadOutlined />} disabled={actionLoading} onClick={loadTasks}>
            Atualizar
          </Button>
          <Permission rule="tasks.alerts.run">
            <Button variant="outlined" startIcon={<AlertOutlined />} disabled={actionLoading} onClick={runAlertsFlow}>
              Rodar alertas
            </Button>
          </Permission>
        </Stack>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <Paper elevation={0} sx={paperSx}>
            <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 2 }}>
              <Tab value="all" label="Todas" />
              <Tab value="alerts" label="Alertas comerciais" icon={<AlertOutlined />} iconPosition="start" />
            </Tabs>

            <Grid container spacing={1.5} sx={{ alignItems: 'center', mb: 2 }}>
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Buscar"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  disabled={tab === 'alerts'}
                  InputProps={{ startAdornment: <SearchOutlined style={{ marginRight: 8, color: theme.palette.text.secondary }} /> }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField fullWidth select size="small" label="Status" value={status} onChange={(event) => setStatus(event.target.value as TaskStatus | '')}>
                  <MenuItem value="">Todos</MenuItem>
                  {TASK_STATUSES.map((item) => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField fullWidth select size="small" label="Tipo" value={type} onChange={(event) => setType(event.target.value as TaskType | '')}>
                  <MenuItem value="">Todos</MenuItem>
                  {TASK_TYPES.map((item) => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, md: 2 }}>
                <TextField fullWidth size="small" label="Cliente ID" value={customerId} onChange={(event) => setCustomerId(event.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, md: 2 }}>
                <TextField fullWidth size="small" label="Negociacao ID" value={negotiationId} onChange={(event) => setNegotiationId(event.target.value)} />
              </Grid>
              <Grid size={{ xs: 12, md: 1 }}>
                <Button fullWidth variant="text" onClick={clearFilters} disabled={!activeFilters}>
                  Limpar
                </Button>
              </Grid>
            </Grid>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {loading ? (
              <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
                <CircularProgress />
              </Box>
            ) : items.length === 0 ? (
              <Box sx={{ py: 8, textAlign: 'center', color: 'text.secondary' }}>
                <Typography variant="subtitle1" fontWeight={600}>
                  Nenhuma tarefa encontrada
                </Typography>
                <Typography variant="body2">Ajuste os filtros ou rode os alertas comerciais para gerar tarefas.</Typography>
              </Box>
            ) : (
              <Grid container spacing={1.5}>
                {items.map((task) => {
                  const alertType = getAlertType(task.description);
                  const negotiationIdToOpen = task.negotiation?.id ?? task.negotiationId;
                  const description = cleanTaskDescription(task.description);
                  const title = normalizeTaskDisplayText(task.title || 'Tarefa sem titulo');
                  const recurrenceLabel = getRecurrenceLabel(task);

                  return (
                    <Grid key={task.id} size={{ xs: 12, lg: 6 }}>
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 1.5,
                          borderRadius: 1,
                          borderColor: alertType ? theme.palette.warning.light : theme.palette.divider,
                          bgcolor: alertType ? `${theme.palette.warning.main}08` : 'background.paper'
                        }}
                      >
                        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'flex-start' }}>
                          <Box
                            sx={{
                              width: 36,
                              height: 36,
                              borderRadius: 1,
                              display: 'grid',
                              placeItems: 'center',
                              bgcolor: alertType ? `${theme.palette.warning.main}18` : `${primary}14`,
                              color: alertType ? theme.palette.warning.dark : primary,
                              flexShrink: 0
                            }}
                          >
                            {task.type === 'CALL' ? <PhoneOutlined /> : alertType ? <AlertOutlined /> : <CalendarOutlined />}
                          </Box>

                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.75 }}>
                              <Typography variant="subtitle1" fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>
                                {title}
                              </Typography>
                              {alertType && <Chip size="small" color="warning" variant="outlined" label={alertType} />}
                              {recurrenceLabel && <Chip size="small" color="info" variant="outlined" label={recurrenceLabel} />}
                            </Stack>

                            {description && (
                              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, overflowWrap: 'anywhere' }}>
                                {description}
                              </Typography>
                            )}

                            <Grid container spacing={1} sx={{ mt: 1 }}>
                              <Grid size={{ xs: 12, sm: 6 }}>
                                <Typography variant="caption" color="text.secondary">
                                  Cliente
                                </Typography>
                                <Typography variant="body2" fontWeight={600}>
                                  {getCustomerName(task)}
                                </Typography>
                              </Grid>
                              <Grid size={{ xs: 12, sm: 6 }}>
                                <Typography variant="caption" color="text.secondary">
                                  Responsavel
                                </Typography>
                                <Typography variant="body2" fontWeight={600}>
                                  {getOwnerName(task)}
                                </Typography>
                              </Grid>
                              <Grid size={{ xs: 12, sm: 6 }}>
                                <Typography variant="caption" color="text.secondary">
                                  Agendada
                                </Typography>
                                <Typography variant="body2">{formatDate(task.scheduledDate)}</Typography>
                              </Grid>
                              <Grid size={{ xs: 12, sm: 6 }}>
                                <Typography variant="caption" color="text.secondary">
                                  Vencimento
                                </Typography>
                                <Typography variant="body2">{formatDate(task.dueDate)}</Typography>
                              </Grid>
                            </Grid>

                            {negotiationIdToOpen && (
                              <Box sx={{ mt: 1, p: 1, borderRadius: 1, bgcolor: `${primary}0A`, border: `1px solid ${primary}20` }}>
                                <Typography variant="caption" color="text.secondary">
                                  Negociacao
                                </Typography>
                                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                                  <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                                    {negotiationIdToOpen}
                                    {task.negotiation?.status ? ` - ${task.negotiation.status}` : ''}
                                  </Typography>
                                  <Tooltip title="Abrir negociacao">
                                    <IconButton size="small" onClick={() => navigate(`/crm/negociacoes?negotiationId=${negotiationIdToOpen}`)}>
                                      <FundProjectionScreenOutlined />
                                    </IconButton>
                                  </Tooltip>
                                </Stack>
                              </Box>
                            )}

                            <Divider sx={{ my: 1.25 }} />

                            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', rowGap: 1 }}>
                              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 0.75 }}>
                                <Chip
                                  size="small"
                                  icon={getStatusIcon(task.status)}
                                  color={getStatusColor(task.status)}
                                  variant="outlined"
                                  label={task.status ? taskStatusLabel[task.status] : '-'}
                                />
                                <Chip size="small" label={task.type ? taskTypeLabel[task.type] : 'Tarefa'} sx={{ bgcolor: `${primary}14`, color: primary }} />
                              </Stack>

                              <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', rowGap: 0.75 }}>
                                <Permission rule="tasks.findOne">
                                  <Permission rule="tasks.update">
                                    <Button size="small" variant="outlined" startIcon={<EditOutlined />} disabled={actionLoading} onClick={() => openEditTask(task)}>
                                      Editar
                                    </Button>
                                  </Permission>
                                </Permission>
                                {task.status !== 'COMPLETED' && (
                                  <Permission rule="tasks.update">
                                    <Button size="small" variant="contained" startIcon={<CheckCircleOutlined />} disabled={actionLoading} onClick={() => completeTask(task)}>
                                      Concluir
                                    </Button>
                                  </Permission>
                                )}
                                <Permission rule="tasks.update">
                                  <Button size="small" variant="outlined" startIcon={<CalendarOutlined />} disabled={actionLoading} onClick={() => openReschedule(task)}>
                                    Reagendar
                                  </Button>
                                </Permission>
                                {task.type === 'IN_PERSON_VISIT' && (
                                  <Permission rule="tasks.checkin">
                                    <Button size="small" variant="outlined" startIcon={<EnvironmentOutlined />} disabled={actionLoading} onClick={() => openCheckin(task)}>
                                      Check-in
                                    </Button>
                                  </Permission>
                                )}
                                <Permission rule="tasks.delete">
                                  <Button size="small" color="error" variant="outlined" startIcon={<DeleteOutlined />} disabled={actionLoading} onClick={() => setDeleteTarget(task)}>
                                    Excluir
                                  </Button>
                                </Permission>
                              </Stack>
                            </Stack>
                          </Box>
                        </Stack>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            )}

            <TablePagination
              component="div"
              count={total}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={limit}
              onRowsPerPageChange={(event) => {
                setLimit(Number(event.target.value));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 20, 50]}
              labelRowsPerPage="Itens por pagina"
            />
          </Paper>
        </Grid>
      </Grid>

      <Dialog
        open={taskFormOpen}
        onClose={() => {
          setTaskFormOpen(false);
          setEditingTask(null);
        }}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>{editingTask ? 'Editar tarefa' : 'Nova tarefa'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Titulo"
                value={taskForm.title}
                onChange={(event) => setTaskForm((prev) => ({ ...prev, title: event.target.value }))}
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                minRows={3}
                label="Descricao"
                value={taskForm.description}
                onChange={(event) => setTaskForm((prev) => ({ ...prev, description: event.target.value }))}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField fullWidth select label="Tipo" value={taskForm.type} onChange={(event) => setTaskForm((prev) => ({ ...prev, type: event.target.value as TaskType }))}>
                {TASK_TYPES.map((item) => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField fullWidth select label="Status" value={taskForm.status} onChange={(event) => setTaskForm((prev) => ({ ...prev, status: event.target.value as TaskStatus }))}>
                {TASK_STATUSES.map((item) => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                type="datetime-local"
                label="Data agendada"
                value={taskForm.scheduledDate}
                onChange={(event) => setTaskForm((prev) => ({ ...prev, scheduledDate: event.target.value }))}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                type="datetime-local"
                label="Data de vencimento"
                value={taskForm.dueDate}
                onChange={(event) => setTaskForm((prev) => ({ ...prev, dueDate: event.target.value }))}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Autocomplete
                options={ownerOptions}
                value={selectedOwner}
                inputValue={ownerSearch}
                onInputChange={(_, value) => setOwnerSearch(value)}
                onChange={(_, value) => {
                  setSelectedOwner(value);
                  setTaskForm((prev) => ({ ...prev, ownerId: value?.id ?? '' }));
                }}
                getOptionLabel={(option) => getUserLabel(option)}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                renderInput={(params) => (
                  <TextField {...params} label="Responsavel" placeholder="Buscar usuario" />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Autocomplete
                options={customerOptions}
                value={selectedCustomer}
                inputValue={customerSearch}
                onInputChange={(_, value) => setCustomerSearch(value)}
                onChange={(_, value) => {
                  setSelectedCustomer(value);
                  setTaskForm((prev) => ({ ...prev, companyId: value?.id ?? '' }));
                }}
                getOptionLabel={(option) => getCustomerLabel(option)}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                renderInput={(params) => (
                  <TextField {...params} label="Cliente" placeholder="Buscar cliente" />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Autocomplete
                options={negotiationOptions}
                value={selectedNegotiation}
                inputValue={negotiationSearch}
                onInputChange={(_, value) => setNegotiationSearch(value)}
                onChange={(_, value) => {
                  setSelectedNegotiation(value);
                  setTaskForm((prev) => ({ ...prev, negotiationId: value?.id ?? '' }));
                }}
                getOptionLabel={(option) => getNegotiationLabel(option)}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                renderInput={(params) => (
                  <TextField {...params} label="Negociacao" placeholder="Buscar negociacao" />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Divider sx={{ my: 0.5 }} />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={taskForm.recurrenceEnabled}
                    onChange={(event) => setTaskForm((prev) => ({ ...prev, recurrenceEnabled: event.target.checked }))}
                  />
                }
                label="Tarefa recorrente"
              />
            </Grid>

            {taskForm.recurrenceEnabled && (
              <>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <TextField
                    fullWidth
                    select
                    label="Recorrencia"
                    value={taskForm.recurrenceType}
                    onChange={(event) => setTaskForm((prev) => ({ ...prev, recurrenceType: event.target.value as TaskRecurrenceType }))}
                  >
                    {RECURRENCE_TYPES.map((item) => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Hora"
                    value={taskForm.recurrenceHour}
                    onChange={(event) => setTaskForm((prev) => ({ ...prev, recurrenceHour: event.target.value }))}
                    inputProps={{ min: 0, max: 23 }}
                  />
                </Grid>
                <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Minuto"
                    value={taskForm.recurrenceMinute}
                    onChange={(event) => setTaskForm((prev) => ({ ...prev, recurrenceMinute: event.target.value }))}
                    inputProps={{ min: 0, max: 59 }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 5 }}>
                  <TextField
                    fullWidth
                    select
                    label="Notificacao"
                    value={taskForm.recurrenceNotificationTime}
                    onChange={(event) => setTaskForm((prev) => ({ ...prev, recurrenceNotificationTime: event.target.value as TaskNotificationTime }))}
                  >
                    {NOTIFICATION_TIMES.map((item) => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                {taskForm.recurrenceType === 'MONTHLY' ? (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                      Dias do mes
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                      {Array.from({ length: 31 }, (_, index) => index + 1).map((day) => (
                        <Chip
                          key={day}
                          label={day}
                          clickable
                          color={taskForm.recurrenceMonthDays.includes(day) ? 'primary' : 'default'}
                          variant={taskForm.recurrenceMonthDays.includes(day) ? 'filled' : 'outlined'}
                          onClick={() => setTaskForm((prev) => ({ ...prev, recurrenceMonthDays: toggleNumber(prev.recurrenceMonthDays, day) }))}
                        />
                      ))}
                    </Box>
                  </Grid>
                ) : (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                      Dias da semana
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                      {WEEK_DAYS.map((day) => (
                        <Chip
                          key={day.value}
                          label={day.label}
                          clickable
                          color={taskForm.recurrenceWeekDays.includes(day.value) ? 'primary' : 'default'}
                          variant={taskForm.recurrenceWeekDays.includes(day.value) ? 'filled' : 'outlined'}
                          onClick={() => setTaskForm((prev) => ({ ...prev, recurrenceWeekDays: toggleNumber(prev.recurrenceWeekDays, day.value) }))}
                        />
                      ))}
                    </Stack>
                  </Grid>
                )}
              </>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setTaskFormOpen(false);
              setEditingTask(null);
            }}
          >
            Cancelar
          </Button>
          <Permission rule={editingTask ? 'tasks.update' : 'tasks.create'}>
            <Button variant="contained" disabled={actionLoading} onClick={saveTaskForm}>
              {editingTask ? 'Salvar' : 'Criar tarefa'}
            </Button>
          </Permission>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} fullWidth maxWidth="xs">
        <DialogTitle>Excluir tarefa</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary">
            Deseja excluir a tarefa <strong>{deleteTarget ? normalizeTaskDisplayText(deleteTarget.title || 'Tarefa sem titulo') : ''}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Permission rule="tasks.delete">
            <Button color="error" variant="contained" disabled={actionLoading} onClick={confirmDeleteTask}>
              Excluir
            </Button>
          </Permission>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(rescheduleTarget)} onClose={() => setRescheduleTarget(null)} fullWidth maxWidth="xs">
        <DialogTitle>Reagendar tarefa</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 0.5 }}>
            <TextField
              fullWidth
              type="datetime-local"
              label="Data agendada"
              value={scheduledDate}
              onChange={(event) => setScheduledDate(event.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              type="datetime-local"
              label="Data de vencimento"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRescheduleTarget(null)}>Cancelar</Button>
          <Permission rule="tasks.update">
            <Button variant="contained" disabled={actionLoading} onClick={saveReschedule}>
              Salvar
            </Button>
          </Permission>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(checkinTarget)} onClose={() => setCheckinTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Fazer check-in</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 0.5 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Latitude" value={checkin.latitude} onChange={(event) => setCheckin((prev) => ({ ...prev, latitude: event.target.value }))} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Longitude" value={checkin.longitude} onChange={(event) => setCheckin((prev) => ({ ...prev, longitude: event.target.value }))} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Precisao em metros" value={checkin.accuracy} onChange={(event) => setCheckin((prev) => ({ ...prev, accuracy: event.target.value }))} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="date"
                label="Ocorrencia"
                value={checkin.occurrence}
                onChange={(event) => setCheckin((prev) => ({ ...prev, occurrence: event.target.value }))}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth multiline minRows={3} label="Observacao" value={checkin.note} onChange={(event) => setCheckin((prev) => ({ ...prev, note: event.target.value }))} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCheckinTarget(null)}>Cancelar</Button>
          <Permission rule="tasks.checkin">
            <Button variant="contained" disabled={actionLoading} onClick={saveCheckin}>
              Registrar
            </Button>
          </Permission>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
