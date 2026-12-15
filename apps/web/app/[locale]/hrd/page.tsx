import { HqShell } from '@/components/internal/hq-shell';
import { HrdPanel } from '@/components/internal/hrd-panel';

export default function HrdPage() {
  return (
    <HqShell role="hrd" title="Konsol HRD" subtitle="Rekrutmen, database karyawan, payroll, training, kontrak, dan disiplin." variant="sidebar">
      <HrdPanel />
    </HqShell>
  );
}
