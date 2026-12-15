'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { useStaff } from '@/stores/staff';
import type { CentralBoard, OutletBoard } from './types';

interface OutletOpsValue {
  board: OutletBoard | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  act: (action: string, payload?: Record<string, unknown>) => Promise<string | null>;
}

export const OutletOpsContext = createContext<OutletOpsValue | null>(null);

export function OutletOpsProvider({ children }: { children: ReactNode }) {
  const staff = useStaff((state) => state.staff);
  const [board, setBoard] = useState<OutletBoard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!staff?.outletCode) {
      setLoading(false);
      return;
    }
    try {
      const data = await api<OutletBoard>(`/ops/outlet/${encodeURIComponent(staff.outletCode)}/board`);
      setBoard(data);
      setError(null);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : 'Gagal memuat data outlet.');
    } finally {
      setLoading(false);
    }
  }, [staff?.outletCode]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const act = useCallback(
    async (action: string, payload: Record<string, unknown> = {}) => {
      if (!staff?.outletCode) return null;
      try {
        const result = await api<{ message: string }>(`/ops/outlet/${encodeURIComponent(staff.outletCode)}/action`, {
          method: 'POST',
          body: { action, ...payload }
        });
        toast.success(result.message);
        await reload();
        return result.message;
      } catch (reason) {
        toast.error(reason instanceof ApiError ? reason.message : 'Aksi gagal dijalankan.');
        return null;
      }
    },
    [staff?.outletCode, reload]
  );

  return <OutletOpsContext.Provider value={{ board, loading, error, reload, act }}>{children}</OutletOpsContext.Provider>;
}

export function useOutletOps() {
  const value = useContext(OutletOpsContext);
  if (!value) throw new Error('useOutletOps harus di dalam OutletOpsProvider');
  return value;
}

interface HqValue {
  board: CentralBoard | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  act: (action: string, payload?: Record<string, unknown>) => Promise<string | null>;
}

export const HqContext = createContext<HqValue | null>(null);

export function HqProvider({ children }: { children: ReactNode }) {
  const [board, setBoard] = useState<CentralBoard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const data = await api<CentralBoard>('/ops/hq/board');
      setBoard(data);
      setError(null);
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : 'Gagal memuat data pusat.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const act = useCallback(
    async (action: string, payload: Record<string, unknown> = {}) => {
      try {
        const result = await api<{ message: string }>('/ops/hq/action', { method: 'POST', body: { action, ...payload } });
        toast.success(result.message);
        await reload();
        return result.message;
      } catch (reason) {
        toast.error(reason instanceof ApiError ? reason.message : 'Aksi gagal dijalankan.');
        return null;
      }
    },
    [reload]
  );

  return <HqContext.Provider value={{ board, loading, error, reload, act }}>{children}</HqContext.Provider>;
}

export function useHq() {
  const value = useContext(HqContext);
  if (!value) throw new Error('useHq harus di dalam HqProvider');
  return value;
}
