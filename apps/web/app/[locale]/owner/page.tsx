import { HqShell } from '@/components/internal/hq-shell';
import { OwnerPanel } from '@/components/internal/owner-panel';

export default function OwnerPage() {
  return (
    <HqShell role="owner" title="Konsol owner" subtitle="KPI 15 outlet, harga master, kebijakan transaksi, akses, audit, dan tanda tangan digital.">
      <OwnerPanel />
    </HqShell>
  );
}
