'use client';

import { useState } from 'react';
import { Bar, Btn, Field, Panel, Pill, SelectInput, Stat, Table, TextInput, downloadCsv, money } from './kit';
import { useOutletOps } from './ops-context';

export function ManagerAnalytics() {
  const { board } = useOutletOps();
  if (!board) return null;
  const menu = board.reports.menu;
  const sold = menu.filter((row) => row.qty > 0);
  const dead = menu.filter((row) => row.qty === 0);
  const bestMargin = [...sold].sort((a, b) => b.margin - a.margin)[0];
  const peak = [...board.reports.hourly].sort((a, b) => b.revenue - a.revenue)[0];

  return (
    <div className="space-y-4">
      <Panel
        title="Analitik menu"
        subtitle="Margin per menu dan menu yang tidak laku, dihitung dari penjualan tercatat."
        actions={
          <Btn size="xs" variant="outline" onClick={() => downloadCsv('analitik-menu.csv', ['Menu', 'Terjual', 'Omzet', 'HPP', 'Margin'], sold.map((row) => [row.name, row.qty, row.revenue, row.cost, row.margin]))}>
            Ekspor CSV
          </Btn>
        }
      >
        <div className="grid gap-2 sm:grid-cols-3">
          <Stat label="Menu terjual" value={sold.length} />
          <Stat label="Menu tidak laku" value={dead.length} tone={dead.length ? 'danger' : 'matcha'} />
          <Stat label="Margin tertinggi" value={bestMargin ? `${bestMargin.name}` : '-'} note={bestMargin ? money(bestMargin.margin) : ''} tone="matcha" />
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Table
            head={['Menu', 'Qty', 'Omzet', 'Margin']}
            rows={sold.slice(0, 10).map((row) => [row.name, row.qty, money(row.revenue), money(row.margin)])}
            empty="Belum ada penjualan."
          />
          <div>
            <p className="mb-2 text-[0.58rem] tracking-[0.14em] text-muted-foreground uppercase">Menu tanpa penjualan</p>
            {dead.length === 0 ? (
              <p className="text-[0.72rem] text-muted-foreground">Semua menu terjual.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {dead.map((row) => (
                  <Pill key={row.menuId} tone="muted">
                    {row.name}
                  </Pill>
                ))}
              </div>
            )}
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Penjualan per jam" subtitle={peak ? `Jam tersibuk ${peak.hour}:00 · ${money(peak.revenue)}` : 'Belum ada data.'}>
          <div className="space-y-1.5">
            {board.reports.hourly
              .filter((row) => row.orders > 0)
              .map((row) => (
                <div key={row.hour} className="flex items-center gap-2 text-[0.68rem]">
                  <span className="w-10 text-muted-foreground">{String(row.hour).padStart(2, '0')}:00</span>
                  <div className="flex-1">
                    <Bar value={row.revenue} max={peak?.revenue ?? 1} />
                  </div>
                  <span className="w-24 text-right">{money(row.revenue)}</span>
                </div>
              ))}
          </div>
        </Panel>

        <Panel title="Omzet per meja" subtitle="Meja dengan omzet tertinggi pada data tercatat.">
          <Table
            head={['Meja', 'Pesanan', 'Tamu', 'Omzet']}
            rows={board.reports.byTable.slice(0, 8).map((row) => [row.table, row.orders, row.guests, money(row.revenue)])}
            empty="Belum ada data meja."
          />
        </Panel>
      </div>
    </div>
  );
}

export function ManagerPeople() {
  const { board, act } = useOutletOps();
  const [employeeId, setEmployeeId] = useState('');
  const [score, setScore] = useState('85');
  const [incentive, setIncentive] = useState('150000');
  const [note, setNote] = useState('');
  const [daily, setDaily] = useState('');
  const [monthly, setMonthly] = useState('');
  const [tableId, setTableId] = useState('');
  const [label, setLabel] = useState('');
  const [seats, setSeats] = useState('');
  if (!board) return null;
  const employee = board.staff.find((row) => row.id === employeeId) ?? board.staff[0];
  const table = board.tables.find((row) => row.id === tableId) ?? board.tables[0];
  const todayRevenue = board.menuSales.reduce((sum, row) => sum + row.revenue, 0);
  const monthRevenue = board.sales.reduce((sum, row) => sum + row.revenue, 0);

  return (
    <div className="space-y-4">
      <Panel title="Target outlet" subtitle="Target harian dan bulanan dipakai sebagai pembanding omzet.">
        <div className="grid gap-2 sm:grid-cols-4">
          <Stat label="Omzet hari ini" value={money(todayRevenue)} />
          <Stat label="Target harian" value={money(board.target.daily)} tone="gold" />
          <Stat label="Omzet 14 hari" value={money(monthRevenue)} />
          <Stat label="Target bulanan" value={money(board.target.monthly)} tone="gold" />
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Field label="Target harian (Rp)">
            <TextInput type="number" value={daily} onChange={(event) => setDaily(event.target.value)} placeholder={String(board.target.daily)} />
          </Field>
          <Field label="Target bulanan (Rp)">
            <TextInput type="number" value={monthly} onChange={(event) => setMonthly(event.target.value)} placeholder={String(board.target.monthly)} />
          </Field>
          <div className="flex items-end">
            <Btn
              variant="gold"
              onClick={() => void act('report.target', { daily: Number(daily || board.target.daily), monthly: Number(monthly || board.target.monthly) })}
            >
              Simpan target
            </Btn>
          </div>
        </div>
        <div className="mt-3 space-y-2">
          <div className="flex justify-between text-[0.66rem]">
            <span>Hari ini</span>
            <span>{Math.round((todayRevenue / Math.max(1, board.target.daily)) * 100)}%</span>
          </div>
          <Bar value={todayRevenue} max={board.target.daily} />
          <div className="flex justify-between text-[0.66rem]">
            <span>Bulan berjalan</span>
            <span>{Math.round((monthRevenue / Math.max(1, board.target.monthly)) * 100)}%</span>
          </div>
          <Bar value={monthRevenue} max={board.target.monthly} tone="matcha" />
        </div>
      </Panel>

      <Panel title="Penilaian staf & insentif" subtitle="Skor 0–100, insentif masuk ke catatan penilaian.">
        <div className="grid gap-2 sm:grid-cols-4">
          <Field label="Karyawan">
            <SelectInput value={employee?.id ?? ''} onChange={(event) => setEmployeeId(event.target.value)}>
              {board.staff.slice(0, 40).map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name} · {row.jabatan}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Skor">
            <TextInput type="number" min={0} max={100} value={score} onChange={(event) => setScore(event.target.value)} />
          </Field>
          <Field label="Insentif (Rp)">
            <TextInput type="number" value={incentive} onChange={(event) => setIncentive(event.target.value)} />
          </Field>
          <div className="flex items-end">
            <Btn variant="gold" onClick={() => employee && void act('staff.review', { employeeId: employee.id, score: Number(score), incentive: Number(incentive), note })}>
              Simpan penilaian
            </Btn>
          </div>
        </div>
        <div className="mt-3">
          <Field label="Catatan">
            <TextInput value={note} onChange={(event) => setNote(event.target.value)} placeholder="Contoh: cepat tanggap, perlu perbaiki kehadiran" />
          </Field>
        </div>
        <div className="mt-3">
          <Table
            head={['Karyawan', 'Periode', 'Skor', 'Insentif', 'Catatan']}
            rows={board.reviews.map((row) => [row.employeeName, row.period, row.score, money(row.incentive), row.note])}
            empty="Belum ada penilaian."
          />
        </div>
      </Panel>

      <Panel title="Denah meja" subtitle="Ubah nama, zona, dan jumlah kursi meja.">
        <div className="grid gap-2 sm:grid-cols-4">
          <Field label="Meja">
            <SelectInput value={table?.id ?? ''} onChange={(event) => setTableId(event.target.value)}>
              {board.tables.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.label} · {row.zone}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Nama baru">
            <TextInput value={label} onChange={(event) => setLabel(event.target.value)} placeholder={table?.label} />
          </Field>
          <Field label="Kursi">
            <TextInput type="number" value={seats} onChange={(event) => setSeats(event.target.value)} placeholder={String(table?.seats ?? 4)} />
          </Field>
          <div className="flex items-end">
            <Btn variant="outline" onClick={() => table && void act('table.save', { table: table.id, label: label || table.label, seats: Number(seats || table.seats) })}>
              Simpan meja
            </Btn>
          </div>
        </div>
      </Panel>
    </div>
  );
}
