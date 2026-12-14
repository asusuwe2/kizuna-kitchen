'use client';

import { useState } from 'react';
import { useStaff } from '@/stores/staff';
import { Btn, Field, Panel, Pill, SelectInput, Stat, Table, TextInput, dateID, money, printHtml, timeID } from './kit';
import { useOutletOps } from './ops-context';

/* ------------------------------- WAITER -------------------------------- */

export function WaiterKitchenReady() {
  const { board } = useOutletOps();
  if (!board) return null;
  const ready = board.kds.tickets.filter((ticket) => ticket.status === 'ready');
  if (!ready.length) return null;
  return (
    <div className="rounded-2xl border border-matcha/40 bg-matcha/10 px-4 py-3">
      <p className="text-[0.58rem] tracking-[0.16em] text-matcha uppercase">Siap diantar sekarang</p>
      <p className="mt-1 text-sm">
        {ready.map((ticket) => `${ticket.table} · ${ticket.station}`).join(' · ')}
      </p>
    </div>
  );
}

export function WaiterReservations() {
  const { board, act } = useOutletOps();
  const [form, setForm] = useState({ name: '', phone: '', guests: '2', table: '', at: '', source: 'walkin', note: '' });
  if (!board) return null;
  const reservations = board.reservations;
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  return (
    <Panel title="Daftar tunggu & reservasi" subtitle="Catat tamu walk-in dan booking, lalu ubah statusnya saat tamu datang.">
      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <Field label="Nama tamu">
          <TextInput value={form.name} onChange={set('name')} placeholder="Nama tamu" />
        </Field>
        <Field label="Telepon">
          <TextInput value={form.phone} onChange={set('phone')} placeholder="08xx" />
        </Field>
        <Field label="Jumlah tamu">
          <TextInput type="number" min={1} value={form.guests} onChange={set('guests')} />
        </Field>
        <Field label="Meja (opsional)">
          <SelectInput value={form.table} onChange={set('table')}>
            <option value="">Tanpa meja</option>
            {board.tables.map((table) => (
              <option key={table.id} value={table.id}>
                {table.label}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Jenis">
          <SelectInput value={form.source} onChange={set('source')}>
            <option value="walkin">Walk-in</option>
            <option value="booking">Booking</option>
          </SelectInput>
        </Field>
        <Field label="Waktu">
          <TextInput type="datetime-local" value={form.at} onChange={set('at')} />
        </Field>
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <div className="min-w-48 flex-1">
          <Field label="Catatan">
            <TextInput value={form.note} onChange={set('note')} placeholder="Kursi bayi, alergi, ulang tahun" />
          </Field>
        </div>
        <Btn
          variant="gold"
          onClick={() =>
            void act('resv.add', {
              name: form.name,
              phone: form.phone,
              guests: Number(form.guests),
              table: form.table || undefined,
              source: form.source,
              at: form.at ? new Date(form.at).toISOString() : undefined,
              note: form.note
            })
          }
        >
          Simpan reservasi
        </Btn>
      </div>

      <div className="mt-4">
        <Table
          head={['Tamu', 'Waktu', 'Tamu/meja', 'Jenis', 'Status', 'Aksi']}
          rows={reservations.map((row) => [
            <div key="n">
              <p className="font-medium">{row.name}</p>
              <p className="text-[0.62rem] text-muted-foreground">{row.phone || '-'}{row.note ? ` · ${row.note}` : ''}</p>
            </div>,
            <span key="t">{new Date(row.at).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>,
            <span key="g">
              {row.guests} tamu · {row.table ?? '-'}
            </span>,
            <Pill key="s" tone={row.source === 'booking' ? 'gold' : 'muted'}>{row.source}</Pill>,
            <Pill key="st" tone={row.status === 'waiting' ? 'gold' : row.status === 'seated' ? 'matcha' : 'muted'}>{row.status}</Pill>,
            <div key="a" className="flex gap-1">
              {row.status === 'waiting' && (
                <>
                  <Btn size="xs" variant="matcha" onClick={() => void act('resv.status', { id: row.id, status: 'seated' })}>
                    Dudukkan
                  </Btn>
                  <Btn size="xs" variant="ghost" onClick={() => void act('resv.status', { id: row.id, status: 'cancelled' })}>
                    Batal
                  </Btn>
                </>
              )}
              {row.status === 'seated' && (
                <Btn size="xs" variant="ghost" onClick={() => void act('resv.status', { id: row.id, status: 'done' })}>
                  Selesai
                </Btn>
              )}
            </div>
          ])}
          empty="Belum ada reservasi."
        />
      </div>
    </Panel>
  );
}

export function WaiterSplitBill() {
  const { board, act } = useOutletOps();
  const [table, setTable] = useState('');
  const [guest, setGuest] = useState('1');
  const [method, setMethod] = useState('Tunai');
  if (!board) return null;
  const orders = board.pos.filter((order) => !['paid', 'void'].includes(order.status));
  const order = orders.find((row) => row.table === table) ?? orders[0];
  const guests = order ? [...new Set(order.lines.map((line) => line.guest))].sort((a, b) => a - b) : [];
  const activeGuest = Number(guest);
  const lines = order?.lines.filter((line) => line.guest === activeGuest) ?? [];
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);

  return (
    <Panel title="Split bill per tamu" subtitle="Pilih meja dan tamu, lalu tagih hanya item tamu itu.">
      <div className="grid gap-2 sm:grid-cols-4">
        <Field label="Meja">
          <SelectInput
            value={order?.table ?? ''}
            onChange={(event) => {
              setTable(event.target.value);
              setGuest('1');
            }}
          >
            {orders.length === 0 && <option value="">Tidak ada pesanan aktif</option>}
            {orders.map((row) => (
              <option key={row.id} value={row.table}>
                {row.table} · {row.guests} tamu
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Tamu">
          <SelectInput value={guest} onChange={(event) => setGuest(event.target.value)}>
            {(guests.length ? guests : [1]).map((value) => (
              <option key={value} value={value}>
                Tamu {value}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Metode">
          <SelectInput value={method} onChange={(event) => setMethod(event.target.value)}>
            {['Tunai', 'QRIS', 'Kartu kredit', 'E-wallet', 'Virtual Account'].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </SelectInput>
        </Field>
        <div className="flex items-end">
          <Stat label="Subtotal tamu" value={money(subtotal)} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[0.7rem] text-muted-foreground">
          {lines.length ? lines.map((line) => `${line.qty}× ${line.name}`).join(' · ') : 'Tamu ini belum punya item.'}
        </p>
        <Btn
          variant="gold"
          disabled={!order || !lines.length}
          onClick={() => order && void act('pos.splitPay', { table: order.table, guest: activeGuest, method })}
        >
          Tagih tamu ini
        </Btn>
      </div>
    </Panel>
  );
}

export function WaiterServiceType() {
  const { board, act } = useOutletOps();
  if (!board) return null;
  const orders = board.pos.filter((order) => !['paid', 'void'].includes(order.status));
  return (
    <Panel title="Jenis layanan" subtitle="Tandai pesanan sebagai makan di tempat, bungkus, atau antar.">
      <div className="space-y-2">
        {orders.length === 0 && <p className="text-[0.7rem] text-muted-foreground">Belum ada pesanan aktif.</p>}
        {orders.map((order) => (
          <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-foreground/10 px-3 py-2">
            <div>
              <p className="text-[0.76rem] font-medium">
                {order.table} · {order.id}
              </p>
              <p className="text-[0.62rem] text-muted-foreground">{order.lines.length} item · {order.guests} tamu</p>
            </div>
            <div className="flex gap-1">
              {(['dinein', 'takeaway', 'delivery'] as const).map((service) => (
                <Btn
                  key={service}
                  size="xs"
                  variant={order.service === service ? 'gold' : 'outline'}
                  onClick={() => void act('pos.service', { table: order.table, service })}
                >
                  {service === 'dinein' ? 'Dine-in' : service === 'takeaway' ? 'Bungkus' : 'Antar'}
                </Btn>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function WaiterReport() {
  const { board } = useOutletOps();
  const staff = useStaff((state) => state.staff);
  if (!board) return null;
  const mine = board.reports.waiterPerf.find((row) => row.waiter === staff?.sub);
  const top = [...board.reports.menu].filter((row) => row.qty > 0).slice(0, 5);
  return (
    <Panel title="Laporan saya" subtitle="Penjualan yang Anda tangani dan menu paling laku di outlet.">
      <div className="grid gap-2 sm:grid-cols-4">
        <Stat label="Pesanan" value={mine?.orders ?? 0} />
        <Stat label="Omzet" value={money(mine?.revenue ?? 0)} tone="gold" />
        <Stat label="Tip" value={money(mine?.tips ?? 0)} tone="matcha" />
        <Stat label="Tamu" value={mine?.guests ?? 0} />
      </div>
      <div className="mt-4">
        <Table
          head={['Menu terlaris', 'Terjual', 'Omzet']}
          rows={top.map((row) => [row.name, row.qty, money(row.revenue)])}
          empty="Belum ada penjualan tercatat."
        />
      </div>
    </Panel>
  );
}

/* ------------------------------- CASHIER -------------------------------- */

export function CashierSplitPayment() {
  const { board, act } = useOutletOps();
  const [table, setTable] = useState('');
  const [first, setFirst] = useState('Tunai');
  const [firstAmount, setFirstAmount] = useState('');
  const [second, setSecond] = useState('QRIS');
  const [secondAmount, setSecondAmount] = useState('');
  if (!board) return null;
  const orders = board.pos.filter((order) => !['paid', 'void'].includes(order.status));
  const order = orders.find((row) => row.table === table) ?? orders[0];
  if (!order) return <Panel title="Pembayaran campuran"><p className="text-[0.72rem] text-muted-foreground">Belum ada tagihan aktif.</p></Panel>;

  return (
    <Panel title="Pembayaran campuran" subtitle="Bagi satu tagihan ke dua metode, misalnya tunai dan QRIS.">
      <div className="grid gap-2 sm:grid-cols-3">
        <Field label="Tagihan">
          <SelectInput value={order.table} onChange={(event) => setTable(event.target.value)}>
            {orders.map((row) => (
              <option key={row.id} value={row.table}>
                {row.table} · {row.id}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Metode 1">
          <SelectInput value={first} onChange={(event) => setFirst(event.target.value)}>
            {['Tunai', 'QRIS', 'Kartu kredit', 'E-wallet', 'Virtual Account'].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Nominal 1">
          <TextInput type="number" value={firstAmount} onChange={(event) => setFirstAmount(event.target.value)} placeholder="0" />
        </Field>
        <Field label="Metode 2">
          <SelectInput value={second} onChange={(event) => setSecond(event.target.value)}>
            {['Tunai', 'QRIS', 'Kartu kredit', 'E-wallet', 'Virtual Account'].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Nominal 2">
          <TextInput type="number" value={secondAmount} onChange={(event) => setSecondAmount(event.target.value)} placeholder="0" />
        </Field>
        <div className="flex items-end">
          <Btn
            variant="gold"
            onClick={() =>
              void act('cash.splitPay', {
                table: order.table,
                parts: [
                  { method: first, amount: Number(firstAmount) },
                  { method: second, amount: Number(secondAmount) }
                ].filter((row) => row.amount > 0)
              })
            }
          >
            Bayar campuran
          </Btn>
        </div>
      </div>
    </Panel>
  );
}

export function CashierRedeem() {
  const { board, act } = useOutletOps();
  const [table, setTable] = useState('');
  const [voucher, setVoucher] = useState('');
  const [points, setPoints] = useState('');
  if (!board) return null;
  const orders = board.pos.filter((order) => !['paid', 'void'].includes(order.status));
  return (
    <Panel title="Poin & voucher" subtitle="Pakai poin member atau kode promo dari marketing.">
      <div className="grid gap-2 sm:grid-cols-4">
        <Field label="Tagihan">
          <SelectInput value={table || orders[0]?.table || ''} onChange={(event) => setTable(event.target.value)}>
            {orders.length === 0 && <option value="">Tidak ada tagihan</option>}
            {orders.map((row) => (
              <option key={row.id} value={row.table}>
                {row.table} · {row.id}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Kode voucher">
          <TextInput value={voucher} onChange={(event) => setVoucher(event.target.value.toUpperCase())} placeholder="KAZOKU10" />
        </Field>
        <Field label="Poin" hint={`1 poin = ${money(100)}`}>
          <TextInput type="number" value={points} onChange={(event) => setPoints(event.target.value)} placeholder="0" />
        </Field>
        <div className="flex items-end">
          <Btn
            variant="gold"
            disabled={!orders.length}
            onClick={() => void act('cash.redeem', { table: table || orders[0]?.table, voucher, points: Number(points) })}
          >
            Pakai potongan
          </Btn>
        </div>
      </div>
    </Panel>
  );
}

export function CashierShiftTools() {
  const { board, act } = useOutletOps();
  const [ref, setRef] = useState('');
  const [petty, setPetty] = useState('');
  const [bank, setBank] = useState('');
  const [deposit, setDeposit] = useState('');
  if (!board) return null;
  const session = board.cash.session;
  const shiftSales = session.movements.filter((row) => row.type === 'sale' && row.method === 'Tunai').reduce((sum, row) => sum + row.amount, 0);
  const shiftTips = session.movements.filter((row) => row.type === 'tip').reduce((sum, row) => sum + row.amount, 0);
  const voidRefund = board.approvals.filter((row) => row.type === 'void' || row.type === 'refund');

  return (
    <div className="space-y-4">
      <Panel title="Rekap shift & cetak ulang" subtitle="Ringkasan uang shift berjalan dan cetak ulang struk lama.">
        <div className="grid gap-2 sm:grid-cols-4">
          <Stat label="Penjualan tunai" value={money(shiftSales)} />
          <Stat label="Tip" value={money(shiftTips)} tone="matcha" />
          <Stat label="Kas seharusnya" value={money(board.cash.totals.expected)} tone="gold" />
          <Stat label="Status" value={session.status === 'open' ? 'Buka' : 'Tutup'} />
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <div className="min-w-48 flex-1">
            <Field label="Nomor pesanan untuk cetak ulang">
              <TextInput value={ref} onChange={(event) => setRef(event.target.value)} placeholder="POS-GI-1001" />
            </Field>
          </div>
          <Btn
            variant="outline"
            disabled={!ref}
            onClick={() => {
              void act('cash.reprint', { ref }).then((message) => {
                if (!message) return;
                const rows = board.cash.session.movements.filter((row) => row.ref === ref);
                printHtml(
                  `Struk ${ref}`,
                  `<h1>Kizuna Kitchen</h1><small>${ref} · cetak ulang</small><table><tr><th>Item</th><th>Jumlah</th></tr>${rows
                    .map((row) => `<tr><td>${row.label} (${row.method})</td><td>${money(row.amount)}</td></tr>`)
                    .join('')}</table>`
                );
              });
            }}
          >
            Cetak ulang struk
          </Btn>
        </div>
      </Panel>

      <Panel title="Petty cash & setoran bank" subtitle="Catat uang kecil keluar dan setoran ke rekening outlet.">
        <div className="grid gap-2 sm:grid-cols-4">
          <Field label="Petty cash (Rp)">
            <TextInput type="number" value={petty} onChange={(event) => setPetty(event.target.value)} placeholder="0" />
          </Field>
          <div className="flex items-end">
            <Btn variant="outline" onClick={() => void act('cash.petty', { amount: Number(petty) })}>
              Catat petty cash
            </Btn>
          </div>
          <Field label="Bank tujuan">
            <TextInput value={bank} onChange={(event) => setBank(event.target.value)} placeholder="BCA 1234567890" />
          </Field>
          <div className="flex items-end gap-2">
            <TextInput type="number" value={deposit} onChange={(event) => setDeposit(event.target.value)} placeholder="Nominal setoran" />
            <Btn variant="outline" onClick={() => void act('cash.deposit', { amount: Number(deposit), bank })}>
              Setor
            </Btn>
          </div>
        </div>
      </Panel>

      <Panel title="Permintaan void & refund" subtitle="Status pengajuan beserta keputusan manajer.">
        <Table
          head={['Jenis', 'Keterangan', 'Nominal', 'Status', 'Diputuskan oleh']}
          rows={voidRefund.map((row) => [
            <Pill key="t" tone={row.type === 'void' ? 'danger' : 'gold'}>{row.type}</Pill>,
            <div key="d">
              <p>{row.title}</p>
              <p className="text-[0.62rem] text-muted-foreground">{row.detail}</p>
            </div>,
            row.amount ? money(row.amount) : '-',
            <Pill key="s" tone={row.status === 'approved' ? 'matcha' : row.status === 'rejected' ? 'danger' : 'gold'}>{row.status}</Pill>,
            row.decidedBy ?? '-'
          ])}
          empty="Belum ada permintaan void atau refund."
        />
      </Panel>
    </div>
  );
}

/* ----------------------------- tabel laporan ---------------------------- */

export function DailySalesTable({ rows }: { rows: { at: string; name: string; qty: number; revenue: number; table: string; method: string }[] }) {
  return (
    <Table
      head={['Jam', 'Menu', 'Qty', 'Meja', 'Metode', 'Omzet']}
      rows={rows.map((row) => [timeID(row.at), row.name, row.qty, row.table, row.method, money(row.revenue)])}
      empty="Belum ada penjualan hari ini."
    />
  );
}

export function ExportMenuCsv({ rows }: { rows: { name: string; qty: number; revenue: number; margin: number }[] }) {
  return (
    <Btn
      size="xs"
      variant="outline"
      onClick={() => {
        const content = [['Menu', 'Terjual', 'Omzet', 'Margin'], ...rows.map((row) => [row.name, row.qty, row.revenue, row.margin])];
        const blob = new Blob([content.map((line) => line.join(',')).join('\n')], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `menu-${dateID(new Date().toISOString())}.csv`;
        link.click();
        URL.revokeObjectURL(url);
      }}
    >
      Ekspor CSV
    </Btn>
  );
}
