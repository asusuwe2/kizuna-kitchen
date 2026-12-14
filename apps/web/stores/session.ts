'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';

export type SpiceLevel = 'mild' | 'medium' | 'hot';

export interface AccountProfile {
  name: string;
  username: string;
  email: string;
  phone: string;
  birthday: string;
  city: string;
  address: string;
  allergies: string;
  spice: SpiceLevel;
}

export interface Member extends AccountProfile {
  points: number;
  stamps: number;
  code: string;
  joinedAt: string;
}

interface SessionState {
  member: Member | null;
  /** Caches the member returned by the API after login/registration. */
  setMember: (member: Member) => void;
  signOut: () => void;
  updateProfile: (patch: Partial<Member>) => void;
  addPoints: (points: number) => void;
  redeemPoints: (points: number) => void;
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      member: null,

      setMember: (member) => set({ member }),

      signOut: () => {
        void api('/auth/customer/logout', { method: 'POST' }).catch(() => undefined);
        set({ member: null });
      },

      updateProfile: (patch) =>
        set((state) => (state.member ? { member: { ...state.member, ...patch } } : state)),

      addPoints: (points) =>
        set((state) => (state.member ? { member: { ...state.member, points: state.member.points + points } } : state)),

      redeemPoints: (points) =>
        set((state) =>
          state.member ? { member: { ...state.member, points: Math.max(0, state.member.points - points) } } : state
        )
    }),
    { name: 'kk-session', version: 4 }
  )
);
