'use client';

import { useMemo, useState } from 'react';
import { BarChart3Icon, CalendarPlusIcon, CopyIcon, MegaphoneIcon, PlusIcon, StarIcon, TicketIcon } from 'lucide-react';
import { useHq } from './ops-context';
import { Btn, Bar, Empty, Field, Modal, Panel, Pill, SelectInput, Stat, Table, Tabs, TextArea, TextInput, money } from './kit';

type Tab = 'overview' | 'campaigns' | 'promos' | 'reviews' | 'content' | 'events' | 'growth';

export function MarketingPanel() {
  const { board, error, reload, act } = useHq();
  const [tab, setTab] = useState<Tab>('overview');
  const [campaignOpen, setCampaignOpen] = useState(false);
  const [campaignName, setCampaignName] = useState('');
  const [campaignChannel, setCampaignChannel] = useState('Instagram');
  const [campaignSegment, setCampaignSegment] = useState('Semua member');
  const [campaignBudget, setCampaignBudget] = useState(5_000_000);
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoValue, setPromoValue] = useState(15);
  const [promoQuota, setPromoQuota] = useState(500);
  const [promoTarget, setPromoTarget] = useState('Semua outlet');
  const [generateOpen, setGenerateOpen] = useState(false);
  const [genCount, setGenCount] = useState(10);
  const [genPrefix, setGenPrefix] = useState('KZN');
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [contentEdit, setContentEdit] = useState<string | null>(null);
  const [contentValue, setContentValue] = useState('');
  const [eventOpen, setEventOpen] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventOutlet, setEventOutlet] = useState('KZ-GI');
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [eventQuota, setEventQuota] = useState(30);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarTitle, setCalendarTitle] = useState('');
  const [calendarDate, setCalendarDate] = useState(new Date().toISOString().slice(0, 10));
  const [calendarChannel, setCalendarChannel] = useState('Instagram');
  const [budgetTotal, setBudgetTotal] = useState(0);
  const [budgetSpent, setBudgetSpent] = useState(0);
  const [flashTitle, setFlashTitle] = useState('');
  const [flashUntil, setFlashUntil] = useState('');

  const bestCampaign = useMemo(() => (board ? board.campaigns.slice().sort((a, b) => b.redemption - a.redemption)[0] : null), [board]);

  if (!board) {
    if (error) {
      return (
        <div className="space-y-3">
          <Empty title="Gagal memuat konsol marketing" body={error} />
          <div className="flex justify-center">
            <Btn variant="gold" onClick={() => void reload()}>Coba lagi</Btn>
          </div>
        </div>
      );
    }
    return <Empty title="Memuat konsol marketing…" />;
  }

  const spentPct = board.budget.total > 0 ? (board.budget.spent / board.budget.total) * 100 : 0;
  const editBlock = board.content.find((row) => row.id === contentEdit);
  const funnelMax = Math.max(...board.funnel.map((row) => row.value), 1);

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Kampanye aktif" value={board.totals.activeCampaigns} note={`${board.campaigns.length} total kampanye`} tone="matcha" />
        <Stat label="Member" value={board.totals.members.toLocaleString('id-ID')} note={`Growth ${board.growth.at(-1)?.members ?? 0}% bln ini`} tone="gold" />
        <Stat label="Ulasan menunggu" value={board.totals.pendingReviews} note="Moderasi & balas" tone={board.totals.pendingReviews ? 'danger' : 'matcha'} />
        <Stat label="Budget terpakai" value={`${Math.round(spentPct)}%`} note={`${money(board.budget.spent)} / ${money(board.budget.total)}`} />
      </div>

      <Tabs
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'campaigns', label: 'Kampanye', badge: board.campaigns.length },
          { id: 'promos', label: 'Promo', badge: board.promos.filter((row) => row.active).length },
          { id: 'reviews', label: 'Ulasan', badge: board.totals.pendingReviews },
          { id: 'content', label: 'Konten' },
          { id: 'events', label: 'Event & kalender' },
          { id: 'growth', label: 'Growth' }
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <Panel title="Funnel akuisisi" subtitle="Impression → kunjungan → pesanan → repeat">
              <div className="space-y-2">
                {board.funnel.map((row) => (
                  <div key={row.step}>
                    <div className="mb-1 flex justify-between text-[0.66rem]"><span>{row.step}</span><span className="text-muted-foreground">{row.value.toLocaleString('id-ID')}</span></div>
                    <Bar value={row.value} max={funnelMax} tone={row.step.toLowerCase().includes('repeat') ? 'matcha' : 'gold'} />
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title="Flash promo" subtitle="Tampil di beranda pelanggan" actions={<Btn variant="gold" onClick={() => void act('mkt.flash', { title: flashTitle || board.flash.title, until: flashUntil || board.flash.until, active: true })}>Aktifkan</Btn>}>
              <Field label="Judul"><TextInput value={flashTitle || board.flash.title} onChange={(event) => setFlashTitle(event.target.value)} /></Field>
              <Field label="Berakhir"><TextInput type="datetime-local" value={flashUntil || ''} onChange={(event) => setFlashUntil(event.target.value)} /></Field>
              <p className="mt-2 text-[0.62rem] text-muted-foreground">Status: {board.flash.active ? 'aktif' : 'nonaktif'} · s.d. {new Date(board.flash.until).toLocaleString('id-ID')}</p>
            </Panel>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Panel title="Kampanye terbaik">
              {bestCampaign ? (
                <>
                  <p className="font-serif text-sm">{bestCampaign.name}</p>
                  <p className="mt-1 text-[0.66rem] text-muted-foreground">{bestCampaign.channel} · {bestCampaign.segment}</p>
                  <p className="mt-2 text-xl text-gold">{bestCampaign.redemption} redemption</p>
                  <p className="text-[0.66rem] text-muted-foreground">Reach {bestCampaign.reach.toLocaleString('id-ID')}</p>
                </>
              ) : <Empty title="Belum ada kampanye" />}
            </Panel>
            <Panel title="Segmen member">
              <ul className="space-y-1.5">
                {board.segments.map((row) => (
                  <li key={row.id} className="flex items-center justify-between text-[0.68rem]">
                    <span>{row.name}<span className="block text-[0.62rem] text-muted-foreground">{row.rule}</span></span>
                    <span className="text-gold">{row.members.toLocaleString('id-ID')}</span>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Konten menunggu tayang">
              <ul className="space-y-1.5">
                {board.content.filter((row) => !row.published).slice(0, 4).map((row) => (
                  <li key={row.id} className="flex items-center justify-between gap-2 text-[0.68rem]">
                    <span>{row.label}</span>
                    <Btn size="xs" variant="outline" onClick={() => void act('mkt.content.publish', { id: row.id, published: true })}>Tayangkan</Btn>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      )}

      {tab === 'campaigns' && (
        <Panel
          title="Kampanye"
          subtitle="Kelola status, duplikasi, dan budget"
          actions={<Btn variant="gold" onClick={() => setCampaignOpen(true)}><PlusIcon className="size-3.5" /> Kampanye</Btn>}
        >
          <div className="space-y-2">
            {board.campaigns.map((row) => (
              <div key={row.id} className="rounded-xl border border-foreground/10 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[0.76rem] font-medium">{row.name}</p>
                    <p className="text-[0.62rem] text-muted-foreground">{row.channel} · {row.segment} · {row.from} s.d. {row.to}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Pill tone={row.status === 'running' ? 'matcha' : row.status === 'draft' ? 'gold' : 'muted'}>{row.status}</Pill>
                    <SelectInput value={row.status} onChange={(event) => void act('mkt.campaign.status', { id: row.id, status: event.target.value })} className="h-7 w-24">
                      {['draft', 'running', 'done', 'archived'].map((status) => <option key={status}>{status}</option>)}
                    </SelectInput>
                  </div>
                </div>
                <div className="mt-2 grid gap-2 text-[0.66rem] sm:grid-cols-4">
                  <span>Reach <strong>{row.reach.toLocaleString('id-ID')}</strong></span>
                  <span>Redemption <strong>{row.redemption}</strong></span>
                  <span>Spend <strong>{money(row.spend)}</strong></span>
                  <span>Budget <strong>{money(row.budget)}</strong></span>
                </div>
                {row.variants.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {row.variants.map((variant) => (
                      <Pill key={variant.key} tone={row.abWinner === variant.key ? 'matcha' : 'muted'}>Varian {variant.key} · CTR {variant.ctr}%</Pill>
                    ))}
                    <Btn size="xs" variant="ghost" onClick={() => void act('mkt.ab.setWinner', { id: row.id, variant: row.variants.slice().sort((a, b) => b.ctr - a.ctr)[0]?.key ?? 'A' })}>Set pemenang A/B</Btn>
                  </div>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Btn size="xs" variant="outline" onClick={() => void act('mkt.campaign.duplicate', { id: row.id })}><CopyIcon className="size-3" /> Duplikat</Btn>
                  <Btn size="xs" variant="outline" onClick={() => void act('mkt.campaign.budget', { id: row.id, budget: row.budget + 1_000_000, spend: row.spend })}>Tambah budget 1 jt</Btn>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'promos' && (
        <div className="space-y-4">
          <Panel
            title="Kode promo"
            subtitle="Kuota, target outlet, dan masa berlaku"
            actions={
              <>
                <Btn variant="outline" onClick={() => setGenerateOpen(true)}><TicketIcon className="size-3.5" /> Bulk kode</Btn>
                <Btn variant="gold" onClick={() => setPromoOpen(true)}><PlusIcon className="size-3.5" /> Promo</Btn>
              </>
            }
          >
            <Table
              head={['Kode', 'Tipe', 'Nilai', 'Target', 'Kuota', 'Terpakai', 's.d.', 'Status']}
              rows={board.promos.map((row) => [
                <span key="c" className="font-mono text-[0.68rem]">{row.code}</span>,
                row.type,
                row.type === 'percent' ? `${row.value}%` : money(row.value),
                row.target,
                row.quota,
                `${row.used}/${row.quota}`,
                row.until,
                <Btn key="t" size="xs" variant={row.active ? 'matcha' : 'outline'} onClick={() => void act('mkt.promo.toggle', { id: row.id })}>{row.active ? 'aktif' : 'nonaktif'}</Btn>
              ])}
            />
          </Panel>
          <Panel title="Aturan promo" subtitle="Diterapkan di POS dan pelanggan">
            <ul className="grid gap-2 text-[0.66rem] text-muted-foreground sm:grid-cols-2">
              <li>• Kode hanya dapat dipakai satu kali per member.</li>
              <li>• Promo bertumpuk dibatasi maksimal {board.config.promoMax}%.</li>
              <li>• Kuota harian dipotong saat pembayaran sukses.</li>
              <li>• Promo nonaktif langsung hilang dari aplikasi.</li>
            </ul>
          </Panel>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Moderasi ulasan" subtitle="Setujui atau sembunyikan">
            <ul className="space-y-2">
              {board.reviews.map((row) => (
                <li key={row.id} className="rounded-xl border border-foreground/10 px-3 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[0.72rem] font-medium">{row.name} · <span className="text-gold">{'★'.repeat(row.rating)}</span></p>
                      <p className="text-[0.62rem] text-muted-foreground">{row.outletCode} · {new Date(row.at).toLocaleDateString('id-ID')}</p>
                    </div>
                    <Pill tone={row.status === 'approved' ? 'matcha' : row.status === 'pending' ? 'gold' : 'danger'}>{row.status}</Pill>
                  </div>
                  <p className="mt-1 text-[0.68rem]">{row.text}</p>
                  {row.reply && <p className="mt-1 rounded bg-matcha/5 px-2 py-1 text-[0.62rem] text-matcha">Balasan: {row.reply}</p>}
                  <div className="mt-1.5 flex gap-1.5">
                    <Btn size="xs" variant="matcha" onClick={() => void act('mkt.review.moderate', { id: row.id, status: 'approved' })}>Setujui</Btn>
                    <Btn size="xs" variant="danger" onClick={() => void act('mkt.review.moderate', { id: row.id, status: 'hidden' })}>Sembunyikan</Btn>
                    <Btn size="xs" variant="outline" onClick={() => { setReplyId(row.id); setReplyText(row.reply ?? ''); }}>Balas</Btn>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Rating per outlet" subtitle="Rata-rata ulasan pelanggan">
            <div className="space-y-1.5">
              {board.kpis.slice().sort((a, b) => b.rating - a.rating).slice(0, 10).map((row) => (
                <div key={row.code} className="flex items-center gap-2 text-[0.66rem]">
                  <span className="w-28 truncate">{row.name}</span>
                  <Bar value={row.rating} max={5} tone={row.rating >= 4.5 ? 'matcha' : 'gold'} />
                  <span className="w-8 text-right"><StarIcon className="inline size-3 text-gold" /> {row.rating}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}

      {tab === 'content' && (
        <Panel title="Konten situs & aplikasi" subtitle="Banner, headline, dan CTA">
          <div className="space-y-2">
            {board.content.map((row) => (
              <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-foreground/10 px-3 py-2">
                <div>
                  <p className="text-[0.72rem] font-medium">{row.label} <span className="font-mono text-[0.62rem] text-muted-foreground">{row.key}</span></p>
                  <p className="text-[0.64rem] text-muted-foreground">{row.value}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Pill tone={row.published ? 'matcha' : 'gold'}>{row.published ? 'live' : 'draft'}</Pill>
                  <Btn size="xs" variant="outline" onClick={() => { setContentEdit(row.id); setContentValue(row.value); }}>Edit</Btn>
                  <Btn size="xs" variant={row.published ? 'outline' : 'gold'} onClick={() => void act('mkt.content.publish', { id: row.id, published: !row.published })}>{row.published ? 'Tarik' : 'Tayangkan'}</Btn>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'events' && (
        <div className="space-y-4">
          <Panel
            title="Event & reservasi"
            subtitle="Kuota booking real-time"
            actions={<><Btn variant="outline" onClick={() => setCalendarOpen(true)}><CalendarPlusIcon className="size-3.5" /> Kalender</Btn><Btn variant="gold" onClick={() => setEventOpen(true)}><PlusIcon className="size-3.5" /> Event</Btn></>}
          >
            <Table
              head={['Event', 'Outlet', 'Tanggal', 'Kuota', 'Booked', 'Aksi']}
              rows={board.events.map((row) => [
                row.title,
                row.outletCode,
                row.date,
                row.quota,
                <div key="b" className="w-28"><Bar value={row.booked} max={row.quota} tone="matcha" /><span className="text-[0.62rem]">{row.booked}/{row.quota}</span></div>,
                <Btn key="a" size="xs" variant="outline" onClick={() => void act('mkt.event.book', { id: row.id, qty: 2 })}>Booking +2</Btn>
              ])}
            />
          </Panel>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Kalender konten" subtitle="Jadwal publikasi kanal">
              <ul className="space-y-1.5">
                {board.calendar.slice(0, 8).map((row) => (
                  <li key={row.id} className="flex items-center justify-between gap-2 text-[0.68rem]">
                    <span>{row.title}<span className="block text-[0.62rem] text-muted-foreground">{row.channel}</span></span>
                    <Pill tone="gold">{row.date}</Pill>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Program referral" subtitle="Aktif/nonaktif dan konversi">
              <Table
                head={['Nama', 'Undangan', 'Konversi', 'Status']}
                rows={board.referrals.map((row) => [
                  row.name,
                  row.invites,
                  `${row.converted} (${Math.round((row.converted / Math.max(1, row.invites)) * 100)}%)`,
                  <Btn key="t" size="xs" variant={row.active ? 'matcha' : 'outline'} onClick={() => void act('mkt.referral.toggle', { id: row.id })}>{row.active ? 'aktif' : 'nonaktif'}</Btn>
                ])}
              />
            </Panel>
          </div>
        </div>
      )}

      {tab === 'growth' && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Panel title="Member growth" subtitle="Bulanan">
              <div className="flex items-end gap-1">
                {board.growth.map((row) => (
                  <div key={row.month} className="flex-1 rounded-t bg-matcha/40" style={{ height: `${Math.max(8, (row.members / Math.max(...board.growth.map((item) => item.members), 1)) * 110)}px` }} title={`${row.month} · ${row.members}%`} />
                ))}
              </div>
              <p className="mt-2 text-[0.62rem] text-muted-foreground">Pertumbuhan member (%)</p>
            </Panel>
            <Panel title="Churn" subtitle="Bulanan">
              <p className="font-serif text-2xl text-vermilion">{board.growth.at(-1)?.churn ?? 0}%</p>
              <p className="mt-1 text-[0.62rem] text-muted-foreground">Turun dari bulan sebelumnya bila &lt; 5%.</p>
            </Panel>
            <Panel title="Budget marketing" subtitle="Realisasi">
              <p className="font-serif text-xl text-gold">{money(board.budget.spent)}</p>
              <div className="mt-2"><Bar value={board.budget.spent} max={board.budget.total} tone={spentPct > 90 ? 'danger' : 'gold'} /></div>
              <p className="mt-1 text-[0.62rem] text-muted-foreground">{Math.round(spentPct)}% dari {money(board.budget.total)}</p>
            </Panel>
          </div>
          <Panel title="Atur budget" subtitle="Total dan realisasi">
            <div className="flex flex-wrap items-end gap-2">
              <Field label="Total"><TextInput type="number" value={budgetTotal || board.budget.total} onChange={(event) => setBudgetTotal(Number(event.target.value))} className="w-40" /></Field>
              <Field label="Terpakai"><TextInput type="number" value={budgetSpent || board.budget.spent} onChange={(event) => setBudgetSpent(Number(event.target.value))} className="w-40" /></Field>
              <Btn variant="gold" onClick={() => void act('mkt.budget', { total: budgetTotal || board.budget.total, spent: budgetSpent || board.budget.spent })}>Simpan</Btn>
            </div>
          </Panel>
          <Panel title="Cohort retention" subtitle="M1 / M2 / M3 per cohort">
            <Table
              head={['Cohort', 'Ukuran', 'M1', 'M2', 'M3']}
              rows={board.cohort.map((row) => [row.cohort, row.size, `${row.m1}%`, `${row.m2}%`, `${row.m3}%`])}
            />
          </Panel>
          <Panel title="Kampanye berjalan" subtitle="Ringkas">
            <ul className="space-y-1.5">
              {board.campaigns.filter((row) => row.status === 'running').map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-2 text-[0.68rem]">
                  <span>{row.name}</span>
                  <Pill tone="matcha">{row.redemption} redemption</Pill>
                </li>
              ))}
            </ul>
            <Btn variant="outline" className="mt-2" onClick={() => setTab('campaigns')}><BarChart3Icon className="size-3.5" /> Kelola kampanye</Btn>
          </Panel>
        </div>
      )}

      <Modal open={campaignOpen} onClose={() => setCampaignOpen(false)} title="Kampanye baru">
        <div className="space-y-3">
          <Field label="Nama"><TextInput value={campaignName} onChange={(event) => setCampaignName(event.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Kanal">
              <SelectInput value={campaignChannel} onChange={(event) => setCampaignChannel(event.target.value)}>
                {['Instagram', 'TikTok', 'Beranda', 'Email', 'WhatsApp'].map((channel) => <option key={channel}>{channel}</option>)}
              </SelectInput>
            </Field>
            <Field label="Segmen">
              <SelectInput value={campaignSegment} onChange={(event) => setCampaignSegment(event.target.value)}>
                {board.segments.map((segment) => <option key={segment.id}>{segment.name}</option>)}
              </SelectInput>
            </Field>
          </div>
          <Field label="Budget"><TextInput type="number" value={campaignBudget} onChange={(event) => setCampaignBudget(Number(event.target.value))} /></Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setCampaignOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('mkt.campaign.add', { name: campaignName, channel: campaignChannel, segment: campaignSegment, budget: campaignBudget }).then((message) => message && setCampaignOpen(false))}>Buat draft</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={promoOpen} onClose={() => setPromoOpen(false)} title="Buat kode promo">
        <div className="space-y-3">
          <Field label="Kode (kosongkan untuk otomatis)"><TextInput value={promoCode} onChange={(event) => setPromoCode(event.target.value.toUpperCase())} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Diskon (%)"><TextInput type="number" value={promoValue} onChange={(event) => setPromoValue(Number(event.target.value))} /></Field>
            <Field label="Kuota"><TextInput type="number" value={promoQuota} onChange={(event) => setPromoQuota(Number(event.target.value))} /></Field>
          </div>
          <Field label="Target">
            <SelectInput value={promoTarget} onChange={(event) => setPromoTarget(event.target.value)}>
              {['Semua outlet', ...board.outletSettings.map((row) => row.code)].map((target) => <option key={target}>{target}</option>)}
            </SelectInput>
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setPromoOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('mkt.promo.add', { code: promoCode, type: 'percent', value: promoValue, target: promoTarget, quota: promoQuota }).then((message) => message && setPromoOpen(false))}>Buat</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={generateOpen} onClose={() => setGenerateOpen(false)} title="Bulk generate kode">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Jumlah"><TextInput type="number" min={1} max={50} value={genCount} onChange={(event) => setGenCount(Number(event.target.value))} /></Field>
            <Field label="Prefix"><TextInput value={genPrefix} onChange={(event) => setGenPrefix(event.target.value.toUpperCase())} /></Field>
          </div>
          <p className="text-[0.62rem] text-muted-foreground">Setiap kode berlaku 30 hari, kuota 1 pemakaian.</p>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setGenerateOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('mkt.promo.generate', { count: genCount, prefix: genPrefix, value: 10, quotaPerCode: 1 }).then((message) => message && setGenerateOpen(false))}>Generate</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(replyId)} onClose={() => setReplyId(null)} title="Balas ulasan">
        <div className="space-y-3">
          <Field label="Balasan"><TextArea value={replyText} onChange={(event) => setReplyText(event.target.value)} /></Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setReplyId(null)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('mkt.review.reply', { id: replyId, text: replyText }).then((message) => message && setReplyId(null))}>Kirim</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(contentEdit)} onClose={() => setContentEdit(null)} title={`Edit ${editBlock?.label ?? 'konten'}`}>
        <div className="space-y-3">
          <Field label="Nilai"><TextArea value={contentValue} onChange={(event) => setContentValue(event.target.value)} /></Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setContentEdit(null)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('mkt.content.save', { id: contentEdit, value: contentValue }).then((message) => message && setContentEdit(null))}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={eventOpen} onClose={() => setEventOpen(false)} title="Event baru">
        <div className="space-y-3">
          <Field label="Judul"><TextInput value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Outlet">
              <SelectInput value={eventOutlet} onChange={(event) => setEventOutlet(event.target.value)}>
                {board.outletSettings.map((row) => <option key={row.code} value={row.code}>{row.code}</option>)}
              </SelectInput>
            </Field>
            <Field label="Tanggal"><TextInput type="date" value={eventDate} onChange={(event) => setEventDate(event.target.value)} /></Field>
          </div>
          <Field label="Kuota"><TextInput type="number" value={eventQuota} onChange={(event) => setEventQuota(Number(event.target.value))} /></Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setEventOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('mkt.event.add', { title: eventTitle, outletCode: eventOutlet, date: eventDate, quota: eventQuota }).then((message) => message && setEventOpen(false))}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={calendarOpen} onClose={() => setCalendarOpen(false)} title="Kalender konten">
        <div className="space-y-3">
          <Field label="Judul"><TextInput value={calendarTitle} onChange={(event) => setCalendarTitle(event.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Tanggal"><TextInput type="date" value={calendarDate} onChange={(event) => setCalendarDate(event.target.value)} /></Field>
            <Field label="Kanal">
              <SelectInput value={calendarChannel} onChange={(event) => setCalendarChannel(event.target.value)}>
                {['Instagram', 'TikTok', 'Email', 'WhatsApp', 'Beranda'].map((channel) => <option key={channel}>{channel}</option>)}
              </SelectInput>
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setCalendarOpen(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('mkt.calendar.add', { date: calendarDate, title: calendarTitle, channel: calendarChannel }).then((message) => message && setCalendarOpen(false))}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      <p className="inline-flex items-center gap-1 text-[0.66rem] text-muted-foreground"><MegaphoneIcon className="size-3" /> Semua aksi marketing masuk audit pusat.</p>
    </div>
  );
}
