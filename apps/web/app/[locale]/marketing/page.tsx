import { HqShell } from '@/components/internal/hq-shell';
import { MarketingPanel } from '@/components/internal/marketing-panel';

export default function MarketingPage() {
  return (
    <HqShell role="marketing" title="Konsol marketing" subtitle="Kampanye, promo, ulasan, konten, event, dan growth member." variant="sidebar">
      <MarketingPanel />
    </HqShell>
  );
}
