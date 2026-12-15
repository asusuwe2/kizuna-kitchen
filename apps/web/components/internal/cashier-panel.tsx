'use client';

import { useState } from 'react';
import { ArrowDownLeftIcon, ArrowUpRightIcon, BanknoteIcon, LockIcon, PrinterIcon, ReceiptTextIcon, RotateCcwIcon, UnlockIcon } from 'lucide-react';
import { calcTotals, menus } from '@kizuna/shared';
import { useOutletOps } from './ops-context';
import { Btn, Empty, Field, Modal, Panel, Pill, SelectInput, Stat, Table, TextInput, money, printHtml } from './kit';
import { CashierRedeem, CashierShiftTools, CashierSplitPayment } from './floor-extras';

export function CashierPanel() {
  const { board, error, reload, act } = useOutletOps();
  const [openModal, setOpenModal] = useState(false);
  const [float, setFloat] = useState(500_000);
  const [closeModal, setCloseModal] = useState(false);
  const [counted, setCounted] = useState(0);
  const [closeNote, setCloseNote] = useState('');
  const [cashModal, setCashModal] = useState(false);
  const [cashType, setCashType] = useState<'in' | 'out'>('in');
  const [cashAmount, setCashAmount] = useState(50_000);
  const [cashLabel, setCashLabel] = useState('');
  const [payTable, setPayTable] = useState<string | null>(null);
  const [payMethod, setPayMethod] = useState('Tunai');
  const [payCash, setPayCash] = useState(0);
  const [payTip, setPayTip] = useState(0);
  const [voidOpen, setVoidOpen] = useState(false);
  const [voidOrder, setVoidOrder] = useState('');
  const [voidReason, setVoidReason] = useState('Salah input');
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundOrder, setRefundOrder] = useState('');
  const [refundAmount, setRefundAmount] = useState(0);
  const [refundReason, setRefundReason] = useState('Komplain tamu');

  if (!board) {
    if (error) {
      return (
        <div className="space-y-3">
          <Empty title="Gagal memuat kasir" body={error} />
          <div className="flex justify-center">
            <Btn variant="gold" onClick={() => void reload()}>Coba lagi</Btn>
          </div>
        </div>
      );
    }
    return <Empty title="Memuat kasir…" />;
  }

  const session = board.cash.session;
  const totals = board.cash.totals;
  const queue = board.pos.filter((row) => row.status === 'ready_pay');
  const paid = board.pos.filter((row) => row.status === 'paid');
  const pending = board.pos.find((row) => row.table === payTable && row.status !== 'paid');
  const grandTotal = pending
    ? Math.max(0, calcTotals({ lines: pending.lines.map((line) => ({ price: line.unitPrice, qty: line.qty })), promoValid: false, usePoints: false }).total - (pending.discount?.approved ? (pending.discount.kind === 'percent' ? Math.round((calcTotals({ lines: pending.lines.map((line) => ({ price: line.unitPrice, qty: line.qty })), promoValid: false, usePoints: false }).total * pending.discount.value) / 100) : pending.discount.value) : 0))
    : 0;

  function receipt(orderId: string) {
    if (!board) return;
    const order = board.pos.find((row) => row.id === orderId);
    if (!order) return;
    const calc = calcTotals({ lines: order.lines.map((line) => ({ price: line.unitPrice, qty: line.qty })), promoValid: false, usePoints: false });
    const rows = order.lines
      .map((line) => `<tr><td>${line.qty}× ${line.name}</td><td style="text-align:right">${money(line.unitPrice * line.qty)}</td></tr>`)
      .join('');
    printHtml(
      `Struk ${order.id}`,
      `<h1>KIZUNA KITCHEN</h1><small>${board.outlet.name} · ${order.table}<br/>${order.id} · ${order.paidAt ? new Date(order.paidAt).toLocaleString('id-ID') : ''}</small>
      <table>${rows}<tr><td>Pajak</td><td style="text-align:right">${money(calc.tax)}</td></tr>
      <tr><td>Service</td><td style="text-align:right">${money(calc.service)}</td></tr>
      <tr><td class="total">Total</td><td class="total" style="text-align:right">${money(calc.total + (order.tip ?? 0))}</td></tr></table>
      <p style="font-size:11px">Metode: ${order.paymentMethod ?? '-'} · Tip ${money(order.tip ?? 0)}<br/>Poin: ${Math.floor(calc.total / 10_000)} · QR klaim poin di kasir</p>
      <p style="text-align:center;font-size:11px">Terima kasih · 絆</p>`
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Penjualan shift" value={money(totals.sales)} note={`${paid.length} transaksi selesai`} tone="matcha" />
        <Stat label="Kas seharusnya" value={money(totals.expected)} note={`Float ${money(session.float)}`} tone="gold" />
        <Stat label="Tip terkumpul" value={money(totals.tips)} note="Terpisah dari penjualan" />
        <Stat label="Refund" value={money(totals.refunds)} note="Perlu approval manajer" tone="danger" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel
          title="Shift kasir"
          subtitle={session.status === 'open' ? `${session.id} · dibuka ${new Date(session.openedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} oleh ${session.openedBy}` : 'Belum ada shift terbuka'}
          actions={
            session.status === 'open' ? (
              <>
                <Btn variant="outline" onClick={() => { setCashType('in'); setCashAmount(50_000); setCashLabel(''); setCashModal(true); }}>
                  <ArrowDownLeftIcon className="size-3.5" /> Kas masuk
                </Btn>
                <Btn variant="outline" onClick={() => { setCashType('out'); setCashAmount(20_000); setCashLabel(''); setCashModal(true); }}>
                  <ArrowUpRightIcon className="size-3.5" /> Kas keluar
                </Btn>
                <Btn variant="danger" onClick={() => { setCounted(totals.expected); setCloseNote(''); setCloseModal(true); }}>
                  <LockIcon className="size-3.5" /> Tutup shift
                </Btn>
              </>
            ) : (
              <Btn variant="gold" onClick={() => setOpenModal(true)}>
                <UnlockIcon className="size-3.5" /> Buka shift
              </Btn>
            )
          }
        >
          <div className="grid gap-2 sm:grid-cols-3">
            <Stat label="Float awal" value={money(session.float)} />
            <Stat label="Kas masuk" value={money(totals.cashIn)} />
            <Stat label="Kas keluar" value={money(totals.cashOut)} />
          </div>
          {session.status === 'open' ? (
            <div className="mt-4">
              <h3 className="mb-2 font-serif text-sm">Pergerakan kas shift ini</h3>
              <Table
                head={['Waktu', 'Jenis', 'Keterangan', 'Metode', 'Nominal']}
                rows={session.movements.slice().reverse().map((row) => [
                  new Date(row.at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                  <Pill key="t" tone={row.type === 'sale' ? 'matcha' : row.type === 'refund' ? 'danger' : row.type === 'tip' ? 'gold' : 'muted'}>{row.type}</Pill>,
                  row.label,
                  row.method,
                  money(row.amount)
                ])}
              />
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-gold/30 bg-gold/[0.06] px-3 py-2 text-[0.7rem] text-gold">Shift terakhir ditutup {session.closedAt ? new Date(session.closedAt).toLocaleString('id-ID') : '—'} · kas terhitung {session.counted !== null ? money(session.counted) : '—'}</p>
          )}
        </Panel>

        <Panel title="Antrean pembayaran" subtitle="Dine-in yang sudah siap bayar">
          {queue.length === 0 ? (
            <Empty title="Tidak ada antrean" body="Meja akan muncul setelah waiter menyerahkan tagihan." />
          ) : (
            <div className="space-y-2">
              {queue.map((order) => {
                const calc = calcTotals({ lines: order.lines.map((line) => ({ price: line.unitPrice, qty: line.qty })), promoValid: false, usePoints: false });
                return (
                  <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-vermilion/30 bg-vermilion/[0.05] px-3 py-2">
                    <div>
                      <p className="font-serif text-sm">{order.table} · {order.id}</p>
                      <p className="text-[0.62rem] text-muted-foreground">{order.lines.length} item · {order.guests} tamu</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[0.76rem] font-semibold text-gold">{money(calc.total)}</span>
                      <Btn
                        size="xs"
                        variant="gold"
                        onClick={() => {
                          setPayTable(order.table);
                          setPayMethod('Tunai');
                          setPayCash(calc.total);
                          setPayTip(0);
                        }}
                      >
                        Bayar
                      </Btn>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-foreground/10 pt-3">
            <Btn variant="outline" onClick={() => { setVoidOrder(queue[0]?.id ?? paid[0]?.id ?? ''); setVoidOpen(true); }}>
              <RotateCcwIcon className="size-3.5" /> Void transaksi
            </Btn>
            <Btn variant="outline" onClick={() => { setRefundOrder(paid[0]?.id ?? ''); setRefundAmount(0); setRefundOpen(true); }}>
              Refund
            </Btn>
          </div>
        </Panel>
      </div>

      <Panel title="Transaksi selesai" subtitle="Struk digital dapat dicetak ulang atau dikirim ke email">
        <Table
          head={['Waktu', 'Kode', 'Meja', 'Item', 'Metode', 'Total', 'Struk']}
          rows={paid.map((order) => {
            const calc = calcTotals({ lines: order.lines.map((line) => ({ price: line.unitPrice, qty: line.qty })), promoValid: false, usePoints: false });
            return [
              order.paidAt ? new Date(order.paidAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '—',
              order.id,
              order.table,
              `${order.lines.reduce((sum, line) => sum + line.qty, 0)} item`,
              order.paymentMethod ?? '—',
              money(calc.total + (order.tip ?? 0)),
              <Btn key="p" size="xs" variant="outline" onClick={() => receipt(order.id)}>
                <PrinterIcon className="size-3" /> Cetak
              </Btn>
            ];
          })}
        />
      </Panel>

      <Panel title="Riwayat shift" subtitle="Rekap tunai vs non-tunai, selisih kas, dan catatan serah terima">
        <Table
          head={['Shift', 'Dibuka', 'Ditutup', 'Float', 'Kas terhitung', 'Catatan']}
          rows={board.cash.history.map((row) => [
            row.id,
            new Date(row.openedAt).toLocaleDateString('id-ID'),
            row.closedAt ? new Date(row.closedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '—',
            money(row.float),
            row.counted !== null ? money(row.counted) : '—',
            row.note ?? '—'
          ])}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Btn variant="outline" onClick={() => setCashModal(true)}>
            <BanknoteIcon className="size-3.5" /> Catatan kas
          </Btn>
          <Btn variant="ghost" onClick={() => window.print()}>
            <ReceiptTextIcon className="size-3.5" /> Cetak rekap
          </Btn>
        </div>
      </Panel>

      {/* open shift */}
      <Modal open={openModal} onClose={() => setOpenModal(false)} title="Buka shift kasir">
        <div className="space-y-3">
          <Field label="Float awal (uang di laci)">
            <TextInput type="number" min={0} value={float} onChange={(event) => setFloat(Number(event.target.value))} />
          </Field>
          <p className="text-[0.66rem] text-muted-foreground">Setoran awal dicatat di cash drawer log dan audit shift.</p>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setOpenModal(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('cash.open', { float }).then((message) => message && setOpenModal(false))}>Buka kas</Btn>
          </div>
        </div>
      </Modal>

      {/* close shift */}
      <Modal open={closeModal} onClose={() => setCloseModal(false)} title="Tutup shift & cash count">
        <div className="space-y-3">
          <div className="rounded-xl border border-foreground/10 bg-foreground/[0.03] p-3 text-[0.74rem]">
            <div className="flex justify-between"><span>Kas seharusnya</span><span>{money(totals.expected)}</span></div>
            <div className="mt-1 flex justify-between"><span>Penjualan tunai</span><span>{money(totals.sales)}</span></div>
            <div className="mt-1 flex justify-between text-muted-foreground"><span>Tip</span><span>{money(totals.tips)}</span></div>
          </div>
          <Field label="Uang fisik dihitung">
            <TextInput type="number" min={0} value={counted} onChange={(event) => setCounted(Number(event.target.value))} />
          </Field>
          <p className={counted - totals.expected === 0 ? 'text-[0.7rem] text-matcha' : 'text-[0.7rem] text-vermilion'}>
            Selisih: {money(counted - totals.expected)}
          </p>
          <Field label="Catatan serah terima">
            <TextInput value={closeNote} onChange={(event) => setCloseNote(event.target.value)} placeholder="Selisih, temuan, atau catatan shift" />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setCloseModal(false)}>Batal</Btn>
            <Btn variant="danger" onClick={() => void act('cash.close', { counted, note: closeNote }).then((message) => message && setCloseModal(false))}>Tutup shift</Btn>
          </div>
        </div>
      </Modal>

      {/* cash movement */}
      <Modal open={cashModal} onClose={() => setCashModal(false)} title={cashType === 'in' ? 'Kas masuk' : 'Kas keluar'}>
        <div className="space-y-3">
          <Field label="Nominal">
            <TextInput type="number" min={1} value={cashAmount} onChange={(event) => setCashAmount(Number(event.target.value))} />
          </Field>
          <Field label="Keterangan">
            <TextInput value={cashLabel} onChange={(event) => setCashLabel(event.target.value)} placeholder={cashType === 'in' ? 'Setoran tambahan' : 'Pembelian operasional'} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setCashModal(false)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('cash.movement', { type: cashType, amount: cashAmount, label: cashLabel }).then((message) => message && setCashModal(false))}>Simpan</Btn>
          </div>
        </div>
      </Modal>

      {/* pay */}
      <Modal open={Boolean(payTable)} onClose={() => setPayTable(null)} title={`Pembayaran ${payTable ?? ''}`}>
        <div className="space-y-3">
          <Field label="Metode">
            <SelectInput value={payMethod} onChange={(event) => setPayMethod(event.target.value)}>
              {['Tunai', 'QRIS', 'Kartu kredit', 'E-wallet', 'Virtual Account'].map((method) => (
                <option key={method}>{method}</option>
              ))}
            </SelectInput>
          </Field>
          {payMethod === 'Tunai' && (
            <Field label="Uang diterima">
              <TextInput type="number" min={0} value={payCash} onChange={(event) => setPayCash(Number(event.target.value))} />
            </Field>
          )}
          <Field label="Tip">
            <TextInput type="number" min={0} value={payTip} onChange={(event) => setPayTip(Number(event.target.value))} />
          </Field>
          <div className="rounded-xl border border-foreground/10 p-3 text-[0.76rem]">
            <div className="flex justify-between"><span>Total</span><span className="font-semibold text-gold">{money(grandTotal + payTip)}</span></div>
            <div className="mt-1 flex justify-between text-muted-foreground"><span>Kembalian</span><span>{money(Math.max(0, (payMethod === 'Tunai' ? payCash : grandTotal) - grandTotal - payTip))}</span></div>
          </div>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setPayTable(null)}>Batal</Btn>
            <Btn variant="gold" onClick={() => void act('pos.pay', { table: payTable, method: payMethod, cash: payCash, tip: payTip }).then((message) => message && setPayTable(null))}>Konfirmasi</Btn>
          </div>
        </div>
      </Modal>

      {/* void */}
      <Modal open={voidOpen} onClose={() => setVoidOpen(false)} title="Void transaksi">
        <div className="space-y-3">
          <Field label="Transaksi">
            <SelectInput value={voidOrder} onChange={(event) => setVoidOrder(event.target.value)}>
              {[...queue, ...paid].map((order) => (
                <option key={order.id} value={order.id}>{order.id} · {order.table}</option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Alasan (masuk audit)">
            <TextInput value={voidReason} onChange={(event) => setVoidReason(event.target.value)} />
          </Field>
          <p className="text-[0.66rem] text-muted-foreground">Void membutuhkan persetujuan manajer dan tercatat di audit log.</p>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setVoidOpen(false)}>Batal</Btn>
            <Btn variant="danger" onClick={() => void act('cash.void', { orderId: voidOrder, reason: voidReason }).then((message) => message && setVoidOpen(false))}>Ajukan void</Btn>
          </div>
        </div>
      </Modal>

      {/* refund */}
      <Modal open={refundOpen} onClose={() => setRefundOpen(false)} title="Refund transaksi">
        <div className="space-y-3">
          <Field label="Transaksi">
            <SelectInput value={refundOrder} onChange={(event) => setRefundOrder(event.target.value)}>
              {paid.map((order) => (
                <option key={order.id} value={order.id}>{order.id} · {order.table}</option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Nominal refund">
            <TextInput type="number" min={1} value={refundAmount} onChange={(event) => setRefundAmount(Number(event.target.value))} />
          </Field>
          <Field label="Alasan">
            <TextInput value={refundReason} onChange={(event) => setRefundReason(event.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setRefundOpen(false)}>Batal</Btn>
            <Btn variant="danger" onClick={() => void act('cash.refund', { orderId: refundOrder, amount: refundAmount, reason: refundReason }).then((message) => message && setRefundOpen(false))}>Ajukan refund</Btn>
          </div>
        </div>
      </Modal>

      <Panel title="Pratinjau menu & harga" subtitle="Verifikasi item dan harga sebelum menagih">
        <div className="grid gap-1 text-[0.68rem] sm:grid-cols-2 lg:grid-cols-3">
          {menus.slice(0, 9).map((menu) => (
            <div key={menu.id} className="flex justify-between gap-2 border-b border-foreground/[0.06] py-1">
              <span className="truncate">{menu.name.id}</span>
              <span className="text-muted-foreground">{money(menu.price)}</span>
            </div>
          ))}
        </div>
      </Panel>

      <CashierSplitPayment />
      <CashierRedeem />
      <CashierShiftTools />
    </div>
  );
}
