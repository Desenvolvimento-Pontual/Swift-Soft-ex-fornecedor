import axios from 'utils/axios';
import type { Driver } from 'types/fleet';
import { listUsers } from 'api/users';

function normalizeDriver(raw: any): Driver {
  return {
    id: String(raw?.id ?? ''),
    name: String(raw?.name ?? raw?.nome ?? ''),
    email: raw?.email ? String(raw.email) : undefined,
    rules: Array.isArray(raw?.rules) ? raw.rules : undefined
  };
}

export async function getAvailableDrivers(): Promise<Driver[]> {
  try {
    const { data } = await axios.get<any>('/trucks/drivers/available');
    const rows = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
    const drivers = rows
      .map(normalizeDriver)
      .filter((d: Driver) => d.id && d.name)
      .filter((d: Driver) => !d.rules || d.rules.includes('fleet.drivers.driver'));
    if (drivers.length > 0) return drivers;
  } catch {
    // fallback abaixo
  }

  const usersRes = await listUsers({ page: 1, limit: 1000, sortBy: 'name', sortOrder: 'asc' });
  const users = usersRes.data ?? [];
  return users
    .filter((u: any) => {
      const roleName = String(u?.role?.name ?? '').toLowerCase();
      return roleName.includes('motorista');
    })
    .map((u: any) =>
      normalizeDriver({
        id: u.id,
        name: u.name,
        email: u.email
      })
    )
    .filter((d) => d.id && d.name);
}

