import { useCallback, useState } from 'react';
import { getAvailableDrivers } from 'api/drivers';
import type { Driver } from 'types/fleet';

export function useAvailableDrivers() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDrivers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAvailableDrivers();
      setDrivers(data);
      return data;
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Falha ao carregar motoristas disponíveis';
      setError(message);
      setDrivers([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    drivers,
    loading,
    error,
    loadDrivers
  };
}

