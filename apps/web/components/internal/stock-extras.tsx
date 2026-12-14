'use client';

import { useState } from 'react';
import { Btn, Field, Panel, Pill, SelectInput, Stat, Table, TextInput, money, timeID } from './kit';
import { useOutletOps } from './ops-context';

/* -------------------------------- CHEF ---------------------------------- */

export function ChefRecipeOnTicket() {
  const { board } = useOutletOps();
  if (!board) return null;
  const tickets = board.kds.tickets.filter((ticket) => ticket.status !== 'served');
  return (
    <Panel title="Resep di tiket" subtitle="Takaran bahan per menu pada tiket aktif, supaya porsi konsisten.">
      <div className="space-y-3">
        {tickets.length === 0 && <p className="text-[0.72rem] text-muted-foreground">Tidak ada tiket aktif.</p>}
        {tickets.map((ticket) => (
          <div key={ticket.id} className="rounded-xl border border-foreground/10 px-3 py-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[0.76rem] font-semibold">
                {ticket.table} · {ticket.station}
              </p>
              <Pill tone={ticket.status === 'ready' ? 'matcha' : 'gold'}>{ticket.status}</Pill>
            </div>
            <div className="mt-2 space-y-1.5">
              {ticket.items.map((item) => {
                const recipe = item.menuId ? board.inventory.recipes[item.menuId] ?? [] : [];
                return (
                  <div key={item.lineId} className="text-[0.7rem]">
                    <p className="font-medium">
                      {item.qty}× {item.name}
                      {item.note ? ` · ${item.note}` : ''}
                      {item.allergy ? ' · ALERGI' : ''}
                    </p>
                    <p className="text-muted-foreground">
                      {recipe.length
                        ? recipe
                            .map((line) => {
                              const ing = board.inventory.ingredients.find((row) => row.id === line.ingredientId);
                              return `${ing?.name ?? line.ingredientId} ${line.qty * item.qty} ${ing?.unit ?? ''}`;
                            })
                            .join(' · ')
                        : 'Resep bawaan: lihat kartu resep menu.'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function ChefTempLog() {
  const { board, act } = useOutletOps();
  const [unit, setUnit] = useState('Chiller 1');
  const [temp, setTemp] = useState('');
  if (!board) return null;
  return (
    <Panel title="Suhu chiller & freezer" subtitle="Log harian untuk syarat HACCP dan halal. Chiller 0–5°C, freezer di bawah -15°C.">
      <div className="grid gap-2 sm:grid-cols-3">
        <Field label="Unit">
          <SelectInput value={unit} onChange={(event) => setUnit(event.target.value)}>
            {['Chiller 1', 'Chiller 2', 'Freezer 1', 'Freezer 2'].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Suhu (°C)">
          <TextInput type="number" step="0.1" value={temp} onChange={(event) => setTemp(event.target.value)} placeholder="-16" />
        </Field>
        <div className="flex items-end">
          <Btn variant="gold" onClick={() => void act('kds.temp', { unit, temp: Number(temp) })}>
            Catat suhu
          </Btn>
        </div>
      </div>
      <div className="mt-3">
        <Table
          head={['Waktu', 'Unit', 'Suhu', 'Status', 'Petugas']}
          rows={board.tempLogs.slice(0, 12).map((row) => [timeID(row.at), row.unit, `${row.temp}°C`, <Pill key="s" tone={row.ok ? 'matcha' : 'danger'}>{row.ok ? 'aman' : 'cek'}</Pill>, row.by])}
          empty="Belum ada catatan suhu."
        />
      </div>
    </Panel>
  );
}

export function ChefWaste() {
  const { board, act } = useOutletOps();
  const [ingredientId, setIngredientId] = useState('');
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState('Sisa masak');
  if (!board) return null;
  return (
    <Panel title="Catat waste dapur" subtitle="Bahan terbuang langsung dikurangi dari stok dan dihitung biayanya.">
      <div className="grid gap-2 sm:grid-cols-4">
        <Field label="Bahan">
          <SelectInput value={ingredientId || board.inventory.ingredients[0]?.id || ''} onChange={(event) => setIngredientId(event.target.value)}>
            {board.inventory.ingredients.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.unit})
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Jumlah">
          <TextInput type="number" step="0.01" value={qty} onChange={(event) => setQty(event.target.value)} />
        </Field>
        <Field label="Alasan">
          <TextInput value={reason} onChange={(event) => setReason(event.target.value)} />
        </Field>
        <div className="flex items-end">
          <Btn
            variant="danger"
            onClick={() => void act('kds.waste', { ingredientId: ingredientId || board.inventory.ingredients[0]?.id, qty: Number(qty), reason })}
          >
            Catat waste
          </Btn>
        </div>
      </div>
      <div className="mt-3">
        <Table
          head={['Waktu', 'Bahan', 'Jumlah', 'Biaya', 'Alasan']}
          rows={board.inventory.waste.slice(0, 8).map((row) => [timeID(row.at), row.name, `${row.qty} ${row.unit}`, money(row.cost), row.reason])}
          empty="Belum ada waste."
        />
      </div>
    </Panel>
  );
}

export function ChefPrepAndTime() {
  const { board, act } = useOutletOps();
  if (!board) return null;
  const { prepTime } = board.reports;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="Prep list hari ini" subtitle="Daftar mise en place. Centang bila sudah siap.">
        <div className="space-y-1.5">
          {board.kds.prep.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => void act('kds.prepToggle', { label: item.label })}
              className="flex w-full items-center justify-between rounded-lg border border-foreground/10 px-3 py-2 text-left text-[0.74rem] hover:border-gold/40"
            >
              <span className={item.done ? 'text-muted-foreground line-through' : ''}>{item.label}</span>
              <Pill tone={item.done ? 'matcha' : 'muted'}>{item.done ? 'selesai' : 'belum'}</Pill>
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="Waktu masak per stasiun" subtitle={`Rata-rata semua tiket ${prepTime.avgAll} menit. Tiket di atas 20 menit dihitung terlambat.`}>
        <Table
          head={['Stasiun', 'Tiket', 'Terlambat', 'Rata-rata']}
          rows={prepTime.byStation.map((row) => [row.station, row.tickets, row.late, `${row.avgMinutes} mnt`])}
          empty="Belum ada tiket selesai."
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Stat label="Tiket selesai" value={prepTime.rows.length} />
          <Stat label="Terlambat" value={prepTime.rows.filter((row) => row.late).length} tone="danger" />
        </div>
      </Panel>
    </div>
  );
}

/* ------------------------------ INVENTORY ------------------------------- */

export function InventoryBatches() {
  const { board } = useOutletOps();
  if (!board) return null;
  return (
    <Panel title="Batch, lot, dan kedaluwarsa" subtitle="Setiap penerimaan PO dicatat sebagai batch dengan nomor lot dan tanggal kedaluwarsa.">
      <Table
        head={['Bahan', 'Qty', 'Lot', 'Kedaluwarsa', 'PO', 'Diterima']}
        rows={board.batches.map((row) => [
          row.name,
          `${row.qty} ${row.unit}`,
          row.lot,
          row.expiry,
          row.poCode,
          new Date(row.at).toLocaleDateString('id-ID')
        ])}
        empty="Belum ada batch tercatat."
      />
    </Panel>
  );
}

export function InventoryReceive() {
  const { board, act } = useOutletOps();
  const [poId, setPoId] = useState('');
  const [qty, setQty] = useState<Record<string, string>>({});
  const [expiry, setExpiry] = useState<Record<string, string>>({});
  const [lot, setLot] = useState('');
  const [invoice, setInvoice] = useState('');
  if (!board) return null;
  const pending = board.inventory.purchaseOrders.filter((po) => !['received', 'rejected'].includes(po.status));
  const po = pending.find((row) => row.id === poId) ?? pending[0];

  return (
    <Panel title="Penerimaan PO & invoice" subtitle="Terima sebagian atau seluruh barang. Harga beli terakhir dipakai sebagai HPP baru.">
      <div className="grid gap-2 sm:grid-cols-3">
        <Field label="PO">
          <SelectInput value={po?.id ?? ''} onChange={(event) => setPoId(event.target.value)}>
            {pending.length === 0 && <option value="">Tidak ada PO berjalan</option>}
            {pending.map((row) => (
              <option key={row.id} value={row.id}>
                {row.code} · {row.status}
                {row.approvalLevel === 2 ? ' · owner' : ''}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Nomor invoice supplier">
          <TextInput value={invoice} onChange={(event) => setInvoice(event.target.value)} placeholder="INV/2026/..." />
        </Field>
        <Field label="Nomor lot">
          <TextInput value={lot} onChange={(event) => setLot(event.target.value)} placeholder="LOT-2601" />
        </Field>
      </div>

      {po && (
        <div className="mt-3 space-y-2">
          {po.items.map((item) => (
            <div key={item.ingredientId} className="grid items-end gap-2 rounded-xl border border-foreground/10 px-3 py-2 sm:grid-cols-4">
              <div>
                <p className="text-[0.74rem] font-medium">{item.name}</p>
                <p className="text-[0.62rem] text-muted-foreground">
                  Dipesan {item.qty} {item.unit} · diterima {item.receivedQty} {item.unit}
                </p>
              </div>
              <Field label="Terima sekarang">
                <TextInput type="number" step="0.01" value={qty[item.ingredientId] ?? ''} onChange={(event) => setQty((prev) => ({ ...prev, [item.ingredientId]: event.target.value }))} />
              </Field>
              <Field label="Kedaluwarsa">
                <TextInput type="date" value={expiry[item.ingredientId] ?? ''} onChange={(event) => setExpiry((prev) => ({ ...prev, [item.ingredientId]: event.target.value }))} />
              </Field>
              <p className="text-[0.62rem] text-muted-foreground">{money(item.price)} / {item.unit}</p>
            </div>
          ))}
          <div className="flex flex-wrap justify-end gap-2">
            <Btn
              variant="outline"
              disabled={!invoice}
              onClick={() => void act('inv.po.invoice', { id: po.id, invoice })}
            >
              Simpan invoice
            </Btn>
            <Btn
              variant="gold"
              onClick={() =>
                void act('inv.po.receive', {
                  id: po.id,
                  receipts: po.items
                    .filter((item) => Number(qty[item.ingredientId] ?? 0) > 0)
                    .map((item) => ({
                      ingredientId: item.ingredientId,
                      qty: Number(qty[item.ingredientId]),
                      expiredAt: expiry[item.ingredientId] || undefined,
                      lot: lot || undefined
                    }))
                })
              }
            >
              Simpan penerimaan
            </Btn>
          </div>
        </div>
      )}

      <div className="mt-4">
        <Table
          head={['PO', 'Supplier', 'Status', 'Invoice', 'Total']}
          rows={board.inventory.purchaseOrders.slice(0, 8).map((row) => {
            const supplier = board.inventory.suppliers.find((item) => item.id === row.supplierId);
            const total = row.items.reduce((sum, item) => sum + item.qty * item.price, 0);
            return [row.code, supplier?.name ?? row.supplierId, <Pill key="s" tone={row.status === 'received' ? 'matcha' : 'gold'}>{row.status}</Pill>, row.invoice ?? '-', money(total)];
          })}
          empty="Belum ada PO."
        />
      </div>
    </Panel>
  );
}

export function InventoryVariance() {
  const { board } = useOutletOps();
  if (!board) return null;
  const variance = board.reports.variance.filter((row) => row.actual > 0 || row.theory > 0);
  const totalDiff = variance.reduce((sum, row) => sum + Math.abs(row.diff), 0);
  return (
    <Panel title="Selisih teori vs aktual" subtitle="Teori dihitung dari resep penjualan, aktual dari mutasi stok keluar. Selisih besar berarti porsi atau pencatatan perlu dicek.">
      <div className="grid gap-2 sm:grid-cols-3">
        <Stat label="Bahan diperiksa" value={variance.length} />
        <Stat label="Total selisih" value={totalDiff.toFixed(2)} tone={totalDiff > 2 ? 'danger' : 'matcha'} />
        <Stat label="HPP hari ini" value={money(board.reports.finance.cogs)} tone="gold" />
      </div>
      <div className="mt-3">
        <Table
          head={['Bahan', 'Teori', 'Aktual', 'Selisih']}
          rows={variance.map((row) => [
            row.name,
            `${row.theory} ${row.unit}`,
            `${row.actual} ${row.unit}`,
            <span key="d" className={Math.abs(row.diff) > 0.5 ? 'text-vermilion' : 'text-muted-foreground'}>
              {row.diff} {row.unit}
            </span>
          ])}
          empty="Belum ada penjualan untuk dibandingkan."
        />
      </div>
    </Panel>
  );
}
