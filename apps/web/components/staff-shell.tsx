'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BoxesIcon,
  CalendarDaysIcon,
  ChefHatIcon,
  CreditCardIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  Settings2Icon,
  UtensilsCrossedIcon,
  UserRoundIcon
} from 'lucide-react';
import { api } from '@/lib/api';
import { useRouter } from '@/i18n/navigation';
import { useStaff, ROLE_LABEL, type StaffRole } from '@/stores/staff';
import { SelfServicePanel } from '@/components/self-service-panel';
import { OutletOpsProvider } from '@/components/internal/ops-context';
import { PosPanel2 } from '@/components/internal/pos-panel';
import { KdsPanel } from '@/components/internal/kds-panel';
import { InventoryPanel } from '@/components/internal/inventory-panel';
import { CashierPanel } from '@/components/internal/cashier-panel';
import { ManagerPanel } from '@/components/internal/manager-panel';
import { FinancePanel } from '@/components/internal/finance-panel';
import { SelfExtras } from '@/components/internal/self-extras';
import { PinPanel } from '@/components/internal/pin-panel';
import { StaffConsole, type ConsoleModule } from '@/components/internal/staff-console';

type ModuleId = 'dashboard' | 'pos' | 'kds' | 'cashier' | 'inventory' | 'manager' | 'finance' | 'selfsvc' | 'schedule' | 'pin';

const MODULES: (ConsoleModule & { roles: StaffRole[] })[] = [
  { id: 'dashboard', label: 'Ringkasan outlet', hint: 'KPI, meja, approval', roles: ['manajer'], group: 'operasional', icon: LayoutDashboardIcon },
  { id: 'pos', label: 'POS & meja', hint: 'Pesanan dan split bill', roles: ['waiter', 'kasir', 'manajer'], group: 'operasional', icon: UtensilsCrossedIcon },
  { id: 'kds', label: 'Kitchen display', hint: 'Tiket, timer, stasiun', roles: ['chef', 'manajer'], group: 'operasional', icon: ChefHatIcon },
  { id: 'cashier', label: 'Kasir & pembayaran', hint: 'Shift, refund, struk', roles: ['kasir', 'manajer'], group: 'operasional', icon: CreditCardIcon },
  { id: 'finance', label: 'Laporan keuangan', hint: 'Margin, pajak, rekonsiliasi', roles: ['finance', 'manajer'], group: 'operasional', icon: Settings2Icon },
  { id: 'inventory', label: 'Inventory & PO', hint: 'Stok, supplier, opname', roles: ['inventory', 'manajer'], group: 'operasional', icon: BoxesIcon },
  { id: 'manager', label: 'Manajemen outlet', hint: 'Approval, jadwal, aset', roles: ['manajer'], group: 'operasional', icon: Settings2Icon },
  { id: 'selfsvc', label: 'Self-service saya', hint: 'Absensi, cuti, slip gaji', roles: ['waiter', 'kasir', 'chef', 'inventory', 'manajer', 'finance', 'self'], group: 'saya', icon: UserRoundIcon },
  { id: 'schedule', label: 'Jadwal saya', hint: 'Shift dan tukar shift', roles: ['waiter', 'kasir', 'chef', 'inventory', 'manajer', 'finance', 'self'], group: 'saya', icon: CalendarDaysIcon },
  { id: 'pin', label: 'Ganti PIN', hint: 'Keamanan akun login', roles: ['waiter', 'kasir', 'chef', 'inventory', 'manajer', 'finance', 'self'], group: 'saya', icon: KeyRoundIcon }
];

const DEFAULT_MODULE: Partial<Record<StaffRole, ModuleId>> = {
  manajer: 'dashboard',
  waiter: 'pos',
  kasir: 'pos',
  chef: 'kds',
  inventory: 'inventory',
  finance: 'finance',
  self: 'selfsvc'
};

const ORDER: Partial<Record<StaffRole, ModuleId[]>> = {
  manajer: ['dashboard', 'manager', 'pos', 'kds', 'cashier', 'inventory', 'selfsvc', 'schedule', 'pin'],
  chef: ['kds', 'selfsvc', 'schedule', 'pin'],
  inventory: ['inventory', 'selfsvc', 'schedule', 'pin'],
  finance: ['finance', 'cashier', 'selfsvc', 'schedule', 'pin'],
  waiter: ['pos', 'selfsvc', 'schedule', 'pin'],
  kasir: ['pos', 'cashier', 'selfsvc', 'schedule', 'pin']
};

/** Modul konsol yang dijaga oleh izin RBAC. */
const MODULE_PERMISSION: Record<ModuleId, string> = {
  dashboard: 'dashboard',
  pos: 'pos',
  kds: 'kds',
  cashier: 'cashier',
  inventory: 'inventory',
  manager: 'manager',
  finance: 'finance',
  selfsvc: 'self',
  schedule: 'schedule',
  pin: 'pin'
};

const HQ_ROUTE: Partial<Record<StaffRole, string>> = {
  owner: '/owner',
  hrd: '/hrd',
  marketing: '/marketing'
};

export function StaffShell() {
  const router = useRouter();
  const staff = useStaff((state) => state.staff);
  const setStaff = useStaff((state) => state.setStaff);
  const signOut = useStaff((state) => state.signOut);
  const [checking, setChecking] = useState(!staff);
  const [permissions, setPermissions] = useState<string[] | null>(null);
  const [active, setActive] = useState<ModuleId>('pos');
  const role = staff?.role;

  useEffect(() => {
    if (staff) {
      setChecking(false);
      return;
    }
    let alive = true;
    api<{ user: { sub: string; kind: string; role: StaffRole; outletCode?: string; outletName?: string } }>('/auth/session')
      .then(({ user }) => {
        if (!alive) return;
        if (user.kind !== 'staff' || !user.outletCode) {
          router.replace('/staff/login');
          return;
        }
        setStaff({
          sub: user.sub,
          role: user.role,
          outletCode: user.outletCode,
          outletName: user.outletName ?? user.outletCode
        });
      })
      .catch(() => {
        if (alive) router.replace('/staff/login');
      })
      .finally(() => {
        if (alive) setChecking(false);
      });
    return () => {
      alive = false;
    };
  }, [staff, setStaff, router]);

  useEffect(() => {
    if (staff && HQ_ROUTE[staff.role]) router.replace(HQ_ROUTE[staff.role]!);
  }, [staff, router]);

  // Izin diambil dari panel owner. Bila gagal, pakai daftar bawaan peran agar portal tetap jalan.
  useEffect(() => {
    if (!staff) return;
    let alive = true;
    api<{ modules: string[] }>('/ops/permissions/me')
      .then((data) => alive && setPermissions(Array.isArray(data.modules) ? data.modules : null))
      .catch(() => alive && setPermissions(null));
    return () => {
      alive = false;
    };
  }, [staff?.sub, staff?.role]);

  const allowed = useMemo(() => {
    if (!staff) return [];
    if (permissions) return MODULES.filter((item) => permissions.includes(MODULE_PERMISSION[item.id as ModuleId]));
    return MODULES.filter((item) => item.roles.includes(staff.role));
  }, [staff, permissions]);

  useEffect(() => {
    if (!role) return;
    setActive(DEFAULT_MODULE[role] ?? 'selfsvc');
  }, [role]);

  useEffect(() => {
    if (!staff) return;
    if (!allowed.some((item) => item.id === active)) setActive((allowed[0]?.id as ModuleId | undefined) ?? 'selfsvc');
  }, [allowed, active, staff]);

  if (checking) {
    return (
      <div className="fixed inset-0 z-[70] grid place-items-center bg-background">
        <p className="text-[0.66rem] tracking-[0.24em] text-muted-foreground uppercase">Memeriksa sesi staf…</p>
      </div>
    );
  }

  if (!staff) return null;
  if (HQ_ROUTE[staff.role]) {
    return (
      <div className="fixed inset-0 z-[70] grid place-items-center bg-background">
        <p className="text-[0.66rem] tracking-[0.24em] text-muted-foreground uppercase">Mengalihkan ke portal pusat…</p>
      </div>
    );
  }

  const order = ORDER[staff.role] ?? ORDER.kasir!;
  const modules = order.map((id) => allowed.find((item) => item.id === id)).filter(Boolean) as (ConsoleModule & { roles: StaffRole[] })[];
  const activeModule = modules.find((item) => item.id === active) ?? modules[0];
  const displayName = staff.staffLabel ?? staff.sub;

  return (
    <OutletOpsProvider>
      <StaffConsole
        name={displayName}
        roleLabel={ROLE_LABEL[staff.role] ?? 'Karyawan'}
        outletName={staff.outletName}
        outletCode={staff.outletCode}
        title={activeModule?.label ?? 'Ruang kerja'}
        subtitle={activeModule?.hint ?? 'Operasional outlet'}
        modules={modules}
        active={active}
        onSelect={(id) => setActive(id as ModuleId)}
        onSignOut={() => {
          signOut();
          router.replace('/staff/login');
        }}
      >
        {active === 'dashboard' && <ManagerPanel />}
        {active === 'pos' && <PosPanel2 />}
        {active === 'kds' && <KdsPanel />}
        {active === 'cashier' && <CashierPanel />}
        {active === 'inventory' && <InventoryPanel />}
        {active === 'manager' && <ManagerPanel />}
        {active === 'finance' && <FinancePanel />}
        {active === 'selfsvc' && (
          <div className="space-y-4">
            <SelfExtras />
            <SelfServicePanel outletCode={staff.outletCode} staffSub={staff.sub} staffRole={staff.role} />
          </div>
        )}
        {active === 'schedule' && <SelfExtras scheduleOnly />}
        {active === 'pin' && <PinPanel />}
      </StaffConsole>
    </OutletOpsProvider>
  );
}
