'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';

export type StaffRole =
  | 'waiter'
  | 'kasir'
  | 'chef'
  | 'inventory'
  | 'manajer'
  | 'finance'
  | 'self'
  | 'owner'
  | 'hrd'
  | 'marketing';

export interface StaffSession {
  sub: string;
  role: StaffRole;
  outletCode: string;
  outletName: string;
  staffLabel?: string;
}

interface StaffState {
  staff: StaffSession | null;
  setStaff: (staff: StaffSession) => void;
  signOut: () => void;
}

export const useStaff = create<StaffState>()(
  persist(
    (set) => ({
      staff: null,
      setStaff: (staff) => set({ staff }),
      signOut: () => {
        void api('/auth/logout', { method: 'POST' }).catch(() => undefined);
        set({ staff: null });
      }
    }),
    { name: 'kk-staff', version: 1 }
  )
);

export const ROLE_LABEL: Record<StaffRole, string> = {
  waiter: 'Waiter',
  kasir: 'Kasir',
  chef: 'Chef / Cook',
  inventory: 'Inventory / Purchasing',
  manajer: 'Manajer / Supervisor',
  finance: 'Finance',
  self: 'Karyawan',
  owner: 'Owner',
  hrd: 'HRD',
  marketing: 'Marketing'
};
