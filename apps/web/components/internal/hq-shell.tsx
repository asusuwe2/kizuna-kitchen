'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { CalendarDaysIcon, KeyRoundIcon, LayoutDashboardIcon, PieChartIcon, ScrollTextIcon, UserRoundIcon, UsersIcon } from 'lucide-react';
import { api } from '@/lib/api';
import { useRouter } from '@/i18n/navigation';
import { useStaff, ROLE_LABEL, type StaffRole } from '@/stores/staff';
import { HqProvider } from './ops-context';
import { Btn, Panel } from './kit';
import { StudioShell, type StudioNavItem, type StudioRole } from './studio-shell';
import { StaffConsole, type ConsoleModule } from './staff-console';
import { OutletOpsProvider } from './ops-context';
import { SelfExtras } from './self-extras';
import { SelfServicePanel } from '@/components/self-service-panel';
import { PinPanel } from './pin-panel';

const HQ_ROLES: StaffRole[] = ['owner', 'hrd', 'marketing'];

const PORTAL: Partial<Record<StaffRole, string>> = { owner: '/owner', hrd: '/hrd', marketing: '/marketing' };

export function HqShell({ role, title, subtitle, children, variant = 'studio' }: { role: StaffRole; title: string; subtitle: string; children: ReactNode; variant?: 'studio' | 'sidebar' }) {
  const router = useRouter();
  const staff = useStaff((state) => state.staff);
  const setStaff = useStaff((state) => state.setStaff);
  const signOut = useStaff((state) => state.signOut);
  const [checking, setChecking] = useState(!staff);
  const [hqActive, setHqActive] = useState<string>('console');
  const [tab, setTab] = useState('console');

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
        setStaff({ sub: user.sub, role: user.role, outletCode: user.outletCode, outletName: user.outletName ?? user.outletCode });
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

  if (checking) {
    return (
      <div className="fixed inset-0 z-[70] grid place-items-center bg-[#ecece5]">
        <p className="text-[0.66rem] tracking-[0.24em] text-[#70776f] uppercase">Memeriksa sesi portal pusat…</p>
      </div>
    );
  }

  if (!staff) return null;

  if (!HQ_ROLES.includes(staff.role)) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-4">
        <Panel title="Portal ini untuk level pusat" subtitle="Akun outlet tidak dapat membuka dashboard HQ." className="max-w-md">
          <p className="text-[0.74rem] text-muted-foreground">
            Anda masuk sebagai {ROLE_LABEL[staff.role]} di {staff.outletName}. Gunakan portal outlet untuk POS, KDS, kasir, dan inventory.
          </p>
          <div className="mt-4 flex gap-2">
            <Btn variant="gold" onClick={() => router.replace('/staff')}>Buka portal outlet</Btn>
          </div>
        </Panel>
      </div>
    );
  }

  if (staff.role !== role) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-4">
        <Panel title="Peran tidak sesuai" subtitle="Portal ini punya hak akses terpisah." className="max-w-md">
          <p className="text-[0.74rem] text-muted-foreground">Akun {ROLE_LABEL[staff.role]} tidak dapat membuka {title}.</p>
          <div className="mt-4 flex gap-2">
            <Btn variant="gold" onClick={() => router.replace(PORTAL[staff.role] ?? '/staff')}>Buka portal saya</Btn>
            <Btn variant="outline" onClick={() => router.replace('/staff/login')}>Ganti akun</Btn>
          </div>
        </Panel>
      </div>
    );
  }

  const navItems: StudioNavItem[] = [
    { id: 'console', label: 'Konsol', icon: LayoutDashboardIcon, onSelect: () => setTab('console') },
    { id: 'kpi', label: 'KPI', icon: PieChartIcon, onSelect: () => { setTab('kpi'); document.getElementById('studio-main')?.scrollIntoView({ behavior: 'smooth' }); } },
    { id: 'people', label: 'Tim', icon: UsersIcon, onSelect: () => { setTab('people'); document.getElementById('studio-main')?.scrollIntoView({ behavior: 'smooth' }); } },
    { id: 'audit', label: 'Audit', icon: ScrollTextIcon, onSelect: () => { setTab('audit'); document.getElementById('studio-main')?.scrollIntoView({ behavior: 'smooth' }); } }
  ];

  if (variant === 'sidebar') {
    const modules: ConsoleModule[] = [
      { id: 'console', label: 'Konsol', hint: subtitle, icon: LayoutDashboardIcon, group: 'operasional' },
      { id: 'selfsvc', label: 'Self-service saya', hint: 'Absensi, cuti, slip gaji', icon: UserRoundIcon, group: 'saya' },
      { id: 'schedule', label: 'Jadwal saya', hint: 'Shift dan tukar shift', icon: CalendarDaysIcon, group: 'saya' },
      { id: 'pin', label: 'Ganti PIN', hint: 'Keamanan akun login', icon: KeyRoundIcon, group: 'saya' }
    ];
    return (
      <OutletOpsProvider>
        <StaffConsole
          name={staff.staffLabel ?? staff.sub}
          roleLabel={ROLE_LABEL[staff.role] ?? 'Karyawan'}
          outletName={staff.outletName}
          outletCode={staff.outletCode}
          title={hqActive === 'console' ? title : modules.find((m) => m.id === hqActive)?.label ?? title}
          subtitle={hqActive === 'console' ? subtitle : modules.find((m) => m.id === hqActive)?.hint ?? subtitle}
          modules={modules}
          active={hqActive}
          onSelect={(id) => setHqActive(id)}
          onSignOut={() => {
            signOut();
            router.replace('/staff/login');
          }}
        >
          {hqActive === 'console' && <HqProvider>{children}</HqProvider>}
          {hqActive === 'selfsvc' && (
            <div className="space-y-4">
              <SelfExtras />
              <SelfServicePanel outletCode={staff.outletCode} staffSub={staff.sub} staffRole={staff.role} />
            </div>
          )}
          {hqActive === 'schedule' && <SelfExtras scheduleOnly />}
          {hqActive === 'pin' && <PinPanel />}
        </StaffConsole>
      </OutletOpsProvider>
    );
  }

  return (
    <HqProvider>
      <StudioShell
        role={role as StudioRole}
        title={title}
        subtitle={subtitle}
        user={{ name: staff.staffLabel ?? staff.sub, code: staff.outletCode, outlet: staff.outletName }}
        nav={{ items: navItems, active: tab }}
        onSignOut={() => {
          signOut();
          router.replace('/staff/login');
        }}
      >
        {children}
      </StudioShell>
    </HqProvider>
  );
}
