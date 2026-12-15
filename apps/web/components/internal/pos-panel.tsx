'use client';

import { useState } from 'react';
import { ArmchairIcon, ArrowRightLeftIcon, CheckIcon, CreditCardIcon, MergeIcon, MinusIcon, PlusIcon, PrinterIcon, SearchIcon, SendIcon, UtensilsIcon } from 'lucide-react';
import { calcTotals, categories, menus, type MenuItem } from '@kizuna/shared';
import { useOutletOps } from './ops-context';
import { WaiterKitchenReady, WaiterReport, WaiterReservations, WaiterServiceType, WaiterSplitBill } from './floor-extras';
import { Bar, Btn, Empty, Field, Modal, Panel, Pill, SelectInput, Stat, TextArea, TextInput, money, printHtml } from './kit';
import { cn } from '@/lib/utils';

const ADDONS = [
  { name: 'Extra chashu', price: 15_000 },
  { name: 'Extra telur', price: 8_000 },
  { name: 'Extra nasi', price: 10_000 },
  { name: 'Tanpa bawang', price: 0 },
  { name: 'Saus sambal', price: 3_000 },
  { name: 'Extra keju', price: 12_000 }
];

const STATUS: Record<string, { label: string; tone: 'default' | 'gold' | 'lilac' | 'danger' | 'muted'; className: string }> = {
  empty: { label: 'Kosong', tone: 'muted', className: 'border-foreground/10 bg-foreground/[0.02] hover:border-gold/40' },
  seated: { label: 'Terisi', tone: 'gold', className: 'border-gold/45 bg-gold/10 text-gold' },
  ordering: { label: 'Memesan', tone: 'lilac', className: 'border-lilac/50 bg-lilac/12 text-lilac' },
  ready_pay: { label: 'Siap bayar', tone: 'danger', className: 'border-vermilion/60 bg-vermilion/12 text-vermilion' },
  cleaning: { label: 'Dibersihkan', tone: 'default', className: 'border-matcha/40 bg-matcha/10 text-matcha' }
};

export function PosPanel2() {
  const { board, error, reload, act } = useOutletOps();
  const [selected, setSelected] = useState('T3');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [guests, setGuests] = useState(2);
  const [payOpen, setPayOpen] = useState(false);
  const [payMethod, setPayMethod] = useState('Tunai');
  const [cash, setCash] = useState(0);
  const [tip, setTip] = useState(0);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [discountKind, setDiscountKind] = useState<'percent' | 'amount'>('percent');
  const [discountValue, setDiscountValue] = useState(10);
  const [discountReason, setDiscountReason] = useState('Promo tamu');
  const [moveOpen, setMoveOpen] = useState(false);
  const [moveTarget, setMoveTarget] = useState('T1');
  const [mergeOpen, setMergeOpen] = useState(false);
  const [mergeTarget, setMergeTarget] = useState('T2');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [picked, setPicked] = useState<MenuItem | null>(null);
  const [qty, setQty] = useState(1);
  const [guest, setGuest] = useState(1);
  const [portion, setPortion] = useState<'regular' | 'large'>('regular');
  const [spice, setSpice] = useState('sedang');
  const [addons, setAddons] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [allergy, setAllergy] = useState(false);

  const filtered = menus
    .filter((menu) => (category === 'all' ? true : menu.cat === category))
    .filter((menu) => menu.name.id.toLowerCase().includes(query.toLowerCase()) || menu.name.ja.includes(query));

  if (!board) {
    if (error) {
      return (
        <div className="space-y-3">
          <Empty title="Gagal memuat POS" body={error} />
          <div className="flex justify-center">
            <Btn variant="gold" onClick={() => void reload()}>Coba lagi</Btn>
          </div>
        </div>
      );
    }
    return <Empty title="Memuat POS…" body="Data meja dan pesanan sedang diambil dari API outlet." />;
  }

  const order = board.pos.find((row) => row.table === selected && !['paid', 'void'].includes(row.status));
  const table = board.tables.find((row) => row.id === selected);
  const tickets = order ? board.kds.tickets.filter((ticket) => ticket.orderId === order.id) : [];
  const lineReady = new Map<string, boolean>();
  for (const ticket of tickets) {
    for (const item of ticket.items) lineReady.set(item.lineId, item.ready);
  }

  const lines = order?.lines ?? [];
  const totals = calcTotals({ lines: lines.map((line) => ({ price: line.unitPrice, qty: line.qty })), promoValid: false, usePoints: false });
  const manualDiscount = order?.discount?.approved
    ? order.discount.kind === 'percent'
      ? Math.round((totals.total * order.discount.value) / 100)
      : order.discount.value
    : 0;
  const grandTotal = Math.max(0, totals.total - manualDiscount) + (order?.tip ?? 0);

  function resetPicker() {
    setPicked(null);
    setQty(1);
    setGuest(1);
    setPortion('regular');
    setSpice('sedang');
    setAddons([]);
    setNote('');
    setAllergy(false);
    setQuery('');
  }

  function openPicker() {
    resetPicker();
    setPickerOpen(true);
  }

  function addPicked() {
    if (!picked) return;
    void act('pos.addLine', {
      table: selected,
      menuId: picked.id,
      qty,
      guest,
      portion,
      spice,
      addons: ADDONS.filter((row) => addons.includes(row.name)),
      note,
      allergy
    }).then((message) => {
      if (message) setPickerOpen(false);
    });
  }

  function printReceipt() {
    if (!board || !order) return;
    const rows = order.lines
      .map((line) => `<tr><td>${line.qty}× ${line.name}</td><td style="text-align:right">${money(line.unitPrice * line.qty)}</td></tr>`)
      .join('');
    printHtml(
      `Struk ${order.id}`,
      `<h1>KIZUNA KITCHEN</h1><small>${board.outlet.name} · ${board.outlet.mall}<br/>${order.id} · ${order.table}</small>
      <table>${rows}<tr><td>Pajak 10%</td><td style="text-align:right">${money(totals.tax)}</td></tr>
      <tr><td>Service 5%</td><td style="text-align:right">${money(totals.service)}</td></tr>
      ${manualDiscount ? `<tr><td>Diskon</td><td style="text-align:right">−${money(manualDiscount)}</td></tr>` : ''}
      <tr><td class="total">Total</td><td class="total" style="text-align:right">${money(grandTotal)}</td></tr></table>
      <p style="margin-top:18px;text-align:center;font-size:11px">Terima kasih · 絆 A Bond Through Every Taste</p>`
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Pesanan aktif" value={board.totals.openOrders} note={`${board.tables.filter((row) => row.status === 'ready_pay').length} meja siap bayar`} tone="gold" />
        <Stat label="Tiket dapur" value={board.kds.tickets.filter((row) => row.status !== 'served').length} note="Antrean Kitchen Display" />
        <Stat label="Meja terisi" value={board.tables.filter((row) => row.status !== 'empty' && row.status !== 'cleaning').length} note={`dari ${board.tables.length} meja`} />
        <Stat label="Omzet hari ini" value={money(board.totals.revenueToday)} note="termasuk pajak & service" tone="matcha" />
      </div>

      {board.pos.filter((row) => row.table === 'ONLINE').length > 0 && (
        <Panel title="Pesanan online" subtitle="Sudah dibayar di situs pelanggan · otomatis masuk dapur">
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {board.pos
              .filter((row) => row.table === 'ONLINE')
              .map((row) => {
                const qty = row.lines.reduce((sum, line) => sum + line.qty, 0);
                const total = row.lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
                return (
                  <div key={row.id} className="rounded-xl border border-[#0f6b5b]/20 bg-[#0f6b5b]/5 p-3">
                    <p className="font-mono text-[0.6rem] text-muted-foreground">{row.id}</p>
                    <p className="mt-1 text-[0.72rem] font-semibold">
                      {qty} item · {money(total)}
                    </p>
                    <p className="mt-0.5 truncate text-[0.58rem] text-muted-foreground">
                      {row.lines.map((line) => line.name).slice(0, 3).join(', ')}
                    </p>
                    <div className="mt-2">
                      <Pill tone="matcha">dibayar</Pill>
                    </div>
                  </div>
                );
              })}
          </div>
        </Panel>
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,350px)_minmax(0,1fr)]">
        <Panel title="Denah meja" subtitle="Warna meja mengikuti status layanan · ketuk untuk memilih">
          <div className="mb-3 flex flex-wrap gap-1.5 text-[0.54rem]">
            {Object.entries(STATUS).map(([key, meta]) => (
              <Pill key={key} tone={meta.tone}>
                {meta.label}
              </Pill>
            ))}
          </div>
          {['Lantai 1', 'Lantai 2'].map((zone) => (
            <div key={zone} className="mb-4">
              <p className="mb-2 text-[0.56rem] tracking-[0.16em] text-muted-foreground uppercase">{zone}</p>
              <div className="grid grid-cols-5 gap-2">
                {board.tables
                  .filter((row) => row.zone === zone)
                  .map((row) => {
                    const meta = STATUS[row.status]!;
                    return (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => setSelected(row.id)}
                        aria-pressed={selected === row.id}
                        className={cn('relative grid aspect-square place-items-center rounded-xl border text-[0.62rem] font-semibold transition-colors', meta.className, selected === row.id && 'ring-2 ring-gold/70')}
                      >
                        <span>{row.label.replace('Meja ', '')}</span>
                        <span className="text-[0.46rem] font-normal opacity-70">{row.seats} seat</span>
                        {row.status === 'ready_pay' && <span className="absolute top-1 right-1 size-1.5 rounded-full bg-vermilion" />}
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </Panel>

        <div className="space-y-4">
          <Panel
            title={table?.label ?? 'Pilih meja'}
            subtitle={order ? `${order.id} · ${order.guests} tamu · dibuka ${new Date(order.openedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}` : `${table?.zone ?? ''} · ${table?.seats ?? 0} kursi`}
            actions={
              order ? (
                <>
                  <Btn variant="outline" onClick={openPicker}>
                    <PlusIcon className="size-3.5" /> Tambah item
                  </Btn>
                  <Btn variant="outline" onClick={() => setDiscountOpen(true)}>
                    Diskon
                  </Btn>
                  <Btn variant="outline" onClick={() => setMoveOpen(true)}>
                    <ArrowRightLeftIcon className="size-3.5" /> Pindah
                  </Btn>
                  <Btn variant="outline" onClick={() => setMergeOpen(true)}>
                    <MergeIcon className="size-3.5" /> Gabung
                  </Btn>
                  <Btn variant="outline" onClick={printReceipt}>
                    <PrinterIcon className="size-3.5" /> Struk
                  </Btn>
                </>
              ) : (
                <Btn variant="gold" onClick={() => setOrderOpen(true)}>
                  <UtensilsIcon className="size-3.5" /> Buka order
                </Btn>
              )
            }
          >
            {!order ? (
              <Empty title={`${table?.label ?? 'Meja'} belum punya pesanan`} body="Buka order baru, lalu pilih menu untuk tamu." />
            ) : (
              <>
                {order.status === 'ready_pay' && (
                  <p className="mb-3 rounded-xl border border-vermilion/35 bg-vermilion/10 px-3 py-2 text-[0.68rem] text-vermilion">Meja sudah diserahkan ke kasir. Pembayaran dapat diselesaikan di modul Kasir.</p>
                )}
                <div className="space-y-2">
                  {lines.length === 0 && <Empty title="Belum ada item" body="Tambahkan hidangan dari menu." />}
                  {lines.map((line) => {
                    const ready = lineReady.get(line.id) ?? false;
                    return (
                      <div key={line.id} className="rounded-xl border border-foreground/10 bg-card/50 p-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-serif text-sm">{line.name}</p>
                            <p className="mt-0.5 text-[0.62rem] text-muted-foreground">
                              Tamu {line.guest} · {line.portion === 'large' ? 'Large' : 'Regular'} · {line.spice}
                              {line.addons.length > 0 ? ` · ${line.addons.map((row) => row.name).join(', ')}` : ''}
                            </p>
                            {line.note && <p className="mt-0.5 text-[0.62rem] text-gold">{line.note}</p>}
                            {line.allergy && <Pill tone="danger">Alergi</Pill>}
                          </div>
                          <div className="flex items-center gap-2">
                            {ready ? <Pill tone="matcha">Siap</Pill> : <Pill tone="muted">{line.station}</Pill>}
                            <span className="text-[0.76rem] font-semibold">{money(line.unitPrice * line.qty)}</span>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <div className="inline-flex items-center rounded-full border border-foreground/12">
                            <button type="button" aria-label="Kurangi" className="grid size-7 place-items-center" onClick={() => void act('pos.line.qty', { table: selected, lineId: line.id, qty: line.qty - 1 })}>
                              <MinusIcon className="size-3" />
                            </button>
                            <span className="w-6 text-center text-[0.7rem]">{line.qty}</span>
                            <button type="button" aria-label="Tambah" className="grid size-7 place-items-center" onClick={() => void act('pos.line.qty', { table: selected, lineId: line.id, qty: line.qty + 1 })}>
                              <PlusIcon className="size-3" />
                            </button>
                          </div>
                          <SelectInput value={String(line.guest)} onChange={(event) => void act('pos.line.guest', { table: selected, lineId: line.id, guest: Number(event.target.value) })} className="h-7 w-24">
                            {Array.from({ length: order.guests }, (_, index) => (
                              <option key={index + 1} value={index + 1}>
                                Tamu {index + 1}
                              </option>
                            ))}
                          </SelectInput>
                          <Btn variant="ghost" className="text-vermilion" onClick={() => void act('pos.line.remove', { table: selected, lineId: line.id })}>
                            Hapus
                          </Btn>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 grid gap-4 border-t border-foreground/10 pt-4 sm:grid-cols-[1fr_220px]">
                  <div className="space-y-1.5 text-[0.74rem]">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span>{money(totals.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Pajak 10%</span>
                      <span>{money(totals.tax)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Service 5%</span>
                      <span>{money(totals.service)}</span>
                    </div>
                    {manualDiscount > 0 && (
                      <div className="flex justify-between text-matcha">
                        <span>Diskon{order.discount ? ` · ${order.discount.reason}` : ''}</span>
                        <span>−{money(manualDiscount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-foreground/10 pt-1.5 text-base font-semibold">
                      <span>Total</span>
                      <span className="text-gold">{money(grandTotal)}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Btn variant="gold" size="md" disabled={lines.length === 0} onClick={() => void act('pos.send', { table: selected })}>
                      <SendIcon className="size-4" /> Kirim ke dapur
                    </Btn>
                    <Btn variant="outline" size="md" disabled={lines.length === 0} onClick={() => void act('pos.handToCashier', { table: selected })}>
                      <CreditCardIcon className="size-4" /> Serahkan kasir
                    </Btn>
                    <Btn
                      size="md"
                      disabled={lines.length === 0}
                      onClick={() => {
                        setCash(grandTotal);
                        setTip(0);
                        setPayOpen(true);
                      }}
                    >
                      <CheckIcon className="size-4" /> Bayar sekarang
                    </Btn>
                    <Btn variant="ghost" className="text-vermilion" onClick={() => void act('pos.void', { table: selected, reason: 'Dibatalkan waiter' })}>
                      Void pesanan
                    </Btn>
                  </div>
                </div>
              </>
            )}
          </Panel>

          <Panel title="Status dapur" subtitle="Tiket untuk pesanan meja ini">
            {tickets.length === 0 ? (
              <Empty title="Belum dikirim ke dapur" body="Kirim pesanan agar tiket muncul di KDS." />
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {tickets.map((ticket) => (
                  <div key={ticket.id} className="rounded-xl border border-foreground/10 p-3 text-[0.7rem]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{ticket.station}</span>
                      <Pill tone={ticket.status === 'ready' ? 'matcha' : ticket.status === 'served' ? 'muted' : 'gold'}>{ticket.status}</Pill>
                    </div>
                    <p className="mt-1 text-muted-foreground">{ticket.items.map((item) => `${item.qty}× ${item.name}`).join(' · ')}</p>
                    {ticket.cook && <p className="mt-1 text-[0.6rem] text-gold">Cook: {ticket.cook}</p>}
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>

      {/* open order */}
      <Modal open={orderOpen} onClose={() => setOrderOpen(false)} title={`Buka order · ${table?.label ?? ''}`}>
        <div className="space-y-3">
          <Field label="Jumlah tamu">
            <TextInput type="number" min={1} max={20} value={guests} onChange={(event) => setGuests(Number(event.target.value))} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setOrderOpen(false)}>
              Batal
            </Btn>
            <Btn
              variant="gold"
              onClick={() => {
                void act('pos.open', { table: selected, guests }).then((message) => {
                  if (message) setOrderOpen(false);
                });
              }}
            >
              Buka order
            </Btn>
          </div>
        </div>
      </Modal>

      {/* menu picker */}
      <Modal open={pickerOpen} onClose={() => setPickerOpen(false)} title="Tambah item" wide>
        <div className="grid gap-4 sm:grid-cols-[1fr_260px]">
          <div>
            <label className="flex items-center gap-2 rounded-full border border-foreground/12 bg-foreground/[0.03] px-3 py-2">
              <SearchIcon className="size-3.5 text-gold" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari menu…" className="w-full bg-transparent text-[0.76rem] outline-none" />
            </label>
            <div className="mt-2 flex flex-wrap gap-1">
              {categories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={cn('rounded-full border px-2 py-1 text-[0.56rem]', category === item.id ? 'border-gold/50 bg-gold/10 text-gold' : 'border-foreground/10 text-muted-foreground')}
                >
                  {item.label.id}
                </button>
              ))}
            </div>
            <div className="mt-3 grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {filtered.map((menu) => (
                <button
                  key={menu.id}
                  type="button"
                  onClick={() => setPicked(menu)}
                  className={cn('rounded-xl border p-2 text-left text-[0.7rem] transition-colors', picked?.id === menu.id ? 'border-gold/60 bg-gold/10' : 'border-foreground/10 hover:border-gold/35')}
                >
                  <span className="block font-medium">{menu.name.id}</span>
                  <span className="text-[0.58rem] text-muted-foreground">
                    {menu.name.ja} · {money(menu.price)}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2 border-t border-foreground/10 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
            {!picked ? (
              <p className="text-[0.7rem] text-muted-foreground">Pilih menu untuk mengatur porsi, level pedas, topping, dan catatan.</p>
            ) : (
              <>
                <p className="font-serif text-sm">{picked.name.id}</p>
                <p className="text-[0.62rem] text-muted-foreground">{money(picked.price)} · {picked.cal} kcal</p>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Jumlah">
                    <TextInput type="number" min={1} value={qty} onChange={(event) => setQty(Number(event.target.value))} />
                  </Field>
                  <Field label="Tamu">
                    <TextInput type="number" min={1} value={guest} onChange={(event) => setGuest(Number(event.target.value))} />
                  </Field>
                  <Field label="Porsi">
                    <SelectInput value={portion} onChange={(event) => setPortion(event.target.value as 'regular' | 'large')}>
                      <option value="regular">Regular</option>
                      <option value="large">Large +30%</option>
                    </SelectInput>
                  </Field>
                  <Field label="Level pedas">
                    <SelectInput value={spice} onChange={(event) => setSpice(event.target.value)}>
                      {['mild', 'sedang', 'pedas', 'extra pedas'].map((level) => (
                        <option key={level}>{level}</option>
                      ))}
                    </SelectInput>
                  </Field>
                </div>
                <div>
                  <p className="text-[0.58rem] tracking-[0.14em] text-muted-foreground uppercase">Topping</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {ADDONS.map((row) => (
                      <button
                        key={row.name}
                        type="button"
                        onClick={() => setAddons((current) => (current.includes(row.name) ? current.filter((name) => name !== row.name) : [...current, row.name]))}
                        className={cn('rounded-full border px-2 py-1 text-[0.56rem]', addons.includes(row.name) ? 'border-gold/50 bg-gold/10 text-gold' : 'border-foreground/10 text-muted-foreground')}
                      >
                        {row.name} {row.price > 0 ? `+${row.price / 1000}rb` : ''}
                      </button>
                    ))}
                  </div>
                </div>
                <Field label="Catatan">
                  <TextArea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Tanpa daun bawang…" />
                </Field>
                <label className="flex items-center gap-2 text-[0.66rem]">
                  <input type="checkbox" checked={allergy} onChange={(event) => setAllergy(event.target.checked)} className="size-3.5 accent-[var(--vermilion)]" />
                  Tandai alergi (tampil merah di dapur)
                </label>
                <Btn variant="gold" className="w-full" onClick={addPicked}>
                  Tambah · {money(Math.round((picked.price * (portion === 'large' ? 1.3 : 1) + ADDONS.filter((row) => addons.includes(row.name)).reduce((sum, row) => sum + row.price, 0)) * qty))}
                </Btn>
              </>
            )}
          </div>
        </div>
      </Modal>

      {/* payment */}
      <Modal open={payOpen} onClose={() => setPayOpen(false)} title="Pembayaran meja">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Metode">
              <SelectInput value={payMethod} onChange={(event) => setPayMethod(event.target.value)}>
                {['Tunai', 'QRIS', 'Kartu kredit', 'E-wallet', 'Virtual Account'].map((method) => (
                  <option key={method}>{method}</option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Tip (opsional)">
              <TextInput type="number" min={0} value={tip} onChange={(event) => setTip(Number(event.target.value))} />
            </Field>
          </div>
          {payMethod === 'Tunai' && (
            <Field label="Uang diterima">
              <TextInput type="number" min={0} value={cash} onChange={(event) => setCash(Number(event.target.value))} />
            </Field>
          )}
          <div className="rounded-xl border border-foreground/10 bg-foreground/[0.03] p-3 text-[0.76rem]">
            <div className="flex justify-between">
              <span>Total tagihan</span>
              <span className="font-semibold text-gold">{money(grandTotal)}</span>
            </div>
            <div className="mt-1 flex justify-between text-muted-foreground">
              <span>Kembalian</span>
              <span>{money(Math.max(0, (payMethod === 'Tunai' ? cash : grandTotal) - grandTotal))}</span>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setPayOpen(false)}>
              Batal
            </Btn>
            <Btn
              variant="gold"
              onClick={() => {
                void act('pos.pay', { table: selected, method: payMethod, cash, tip }).then((message) => {
                  if (message) setPayOpen(false);
                });
              }}
            >
              Konfirmasi bayar
            </Btn>
          </div>
        </div>
      </Modal>

      {/* discount */}
      <Modal open={discountOpen} onClose={() => setDiscountOpen(false)} title="Diskon manual">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Jenis">
              <SelectInput value={discountKind} onChange={(event) => setDiscountKind(event.target.value as 'percent' | 'amount')}>
                <option value="percent">Persen</option>
                <option value="amount">Nominal</option>
              </SelectInput>
            </Field>
            <Field label="Nilai">
              <TextInput type="number" min={1} value={discountValue} onChange={(event) => setDiscountValue(Number(event.target.value))} />
            </Field>
          </div>
          <Field label="Alasan (masuk audit)" hint="Diskon > 10% otomatis diajukan ke manajer.">
            <TextInput value={discountReason} onChange={(event) => setDiscountReason(event.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setDiscountOpen(false)}>
              Batal
            </Btn>
            <Btn
              variant="gold"
              onClick={() => {
                void act('pos.discount', { table: selected, kind: discountKind, value: discountValue, reason: discountReason }).then((message) => {
                  if (message) setDiscountOpen(false);
                });
              }}
            >
              Terapkan
            </Btn>
          </div>
        </div>
      </Modal>

      {/* move */}
      <Modal open={moveOpen} onClose={() => setMoveOpen(false)} title="Pindah meja">
        <div className="space-y-3">
          <Field label="Meja tujuan">
            <SelectInput value={moveTarget} onChange={(event) => setMoveTarget(event.target.value)}>
              {board.tables.filter((row) => row.id !== selected).map((row) => (
                <option key={row.id} value={row.id}>
                  {row.label} · {row.zone} · {row.seats} kursi
                </option>
              ))}
            </SelectInput>
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setMoveOpen(false)}>
              Batal
            </Btn>
            <Btn
              variant="gold"
              onClick={() => {
                void act('pos.move', { table: selected, to: moveTarget }).then((message) => {
                  if (message) {
                    setSelected(moveTarget);
                    setMoveOpen(false);
                  }
                });
              }}
            >
              Pindahkan
            </Btn>
          </div>
        </div>
      </Modal>

      {/* merge */}
      <Modal open={mergeOpen} onClose={() => setMergeOpen(false)} title="Gabung meja">
        <div className="space-y-3">
          <Field label="Gabung ke meja" hint="Pesanan meja ini dipindahkan ke meja tujuan.">
            <SelectInput value={mergeTarget} onChange={(event) => setMergeTarget(event.target.value)}>
              {board.tables.filter((row) => row.id !== selected).map((row) => (
                <option key={row.id} value={row.id}>
                  {row.label} · {row.zone}
                </option>
              ))}
            </SelectInput>
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setMergeOpen(false)}>
              Batal
            </Btn>
            <Btn
              variant="gold"
              onClick={() => {
                void act('pos.merge', { table: selected, to: mergeTarget }).then((message) => {
                  if (message) {
                    setSelected(mergeTarget);
                    setMergeOpen(false);
                  }
                });
              }}
            >
              Gabungkan
            </Btn>
          </div>
        </div>
      </Modal>

      <Panel title="Tren omzet 14 hari" subtitle="Pesanan POS dan online outlet ini">
        <div className="flex items-end gap-1.5">
          {board.sales.map((point) => {
            const max = Math.max(...board.sales.map((row) => row.revenue), 1);
            return (
              <div key={point.day} className="group flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t bg-gold/25 transition-colors group-hover:bg-gold" style={{ height: `${Math.max(8, (point.revenue / max) * 110)}px` }} title={`${point.day}: ${money(point.revenue)}`} />
                <span className="text-[0.44rem] text-muted-foreground">{point.day.slice(8)}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center justify-between text-[0.62rem] text-muted-foreground">
          <span>{dateRange(board.sales[0]?.day ?? '', board.sales[board.sales.length - 1]?.day ?? '')}</span>
          <span>
            Rata-rata {money(board.sales.reduce((sum, row) => sum + row.revenue, 0) / Math.max(1, board.sales.length))} · {board.sales.reduce((sum, row) => sum + row.orders, 0)} pesanan
          </span>
        </div>
        <div className="mt-2">
          <Bar value={board.cash.totals.sales} max={Math.max(board.cash.totals.sales, board.cash.totals.expected)} />
        </div>
      </Panel>

      <div className="grid gap-3 sm:grid-cols-3">
        <Panel title="Menu habis" subtitle="Nonaktif di POS & online">
          {board.kds.soldOut.length === 0 ? (
            <p className="text-[0.7rem] text-muted-foreground">Semua menu tersedia.</p>
          ) : (
            <ul className="space-y-1 text-[0.7rem]">
              {board.kds.soldOut.map((id) => (
                <li key={id}>{menus.find((menu) => menu.id === id)?.name.id ?? id}</li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Meja siap bayar">
          {board.pos.filter((row) => row.status === 'ready_pay').length === 0 ? (
            <p className="text-[0.7rem] text-muted-foreground">Belum ada.</p>
          ) : (
            <ul className="space-y-1 text-[0.7rem]">
              {board.pos.filter((row) => row.status === 'ready_pay').map((row) => (
                <li key={row.id} className="flex justify-between">
                  <span>{row.table}</span>
                  <span className="text-gold">{money(calcTotals({ lines: row.lines.map((line) => ({ price: line.unitPrice, qty: line.qty })), promoValid: false, usePoints: false }).total)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Tip terkumpul" subtitle="Hari ini">
          <p className="font-serif text-2xl text-gold">{money(board.cash.totals.tips)}</p>
          <p className="mt-1 text-[0.66rem] text-muted-foreground">Dibagikan ke tim outlet saat closing.</p>
        </Panel>
      </div>

      <WaiterKitchenReady />
      <WaiterReservations />
      <div className="grid gap-4 lg:grid-cols-2">
        <WaiterSplitBill />
        <WaiterServiceType />
      </div>
      <WaiterReport />
    </div>
  );
}

function dateRange(start: string, end: string) {
  return `${start} → ${end}`;
}
