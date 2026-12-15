'use client';

import { Btn, Panel, Pill, Stat, Table, downloadCsv, money, timeID } from './kit';
import { useOutletOps } from './ops-context';

export function FinancePanel() {
  const { board, act } = useOutletOps();
  if (!board) return null;
  const finance = board.reports.finance;
  const pending = board.approvals.filter((row) => row.status === 'pending' && ['void', 'refund', 'po'].includes(row.type));
  const journal = board.reports.settlement.map((row) => [row.method, row.amount, 0, row.amount]);

  return (
    <div className="space-y-4">
      <Panel title="Laporan keuangan outlet" subtitle="Penjualan, HPP, margin, pajak, dan service dari transaksi tercatat." actions={<Stat label="Laba bersih" value={money(finance.profit)} tone={finance.profit >= 0 ? 'matcha' : 'danger'} />}>
        <div className="grid gap-2 sm:grid-cols-4">
          <Stat label="Penjualan" value={money(finance.revenue)} tone="gold" />
          <Stat label="HPP" value={money(finance.cogs)} />
          <Stat label="Margin kotor" value={money(finance.grossMargin)} tone="matcha" />
          <Stat label="Waste" value={money(finance.wasteCost)} tone="danger" />
          <Stat label="Pajak" value={money(finance.tax)} />
          <Stat label="Service" value={money(finance.service)} />
          <Stat label="Tip" value={money(finance.tips)} />
          <Stat label="Laba" value={money(finance.profit)} tone={finance.profit >= 0 ? 'matcha' : 'danger'} />
        </div>
        <div className="mt-4">
          <Table
            head={['Menu', 'Terjual', 'Omzet', 'HPP', 'Margin']}
            rows={board.reports.menu
              .filter((row) => row.qty > 0)
              .map((row) => [row.name, row.qty, money(row.revenue), money(row.cost), money(row.margin)])}
            empty="Belum ada penjualan tercatat."
          />
        </div>
      </Panel>

      <Panel title="Rekonsiliasi kas & settlement" subtitle="Cocokkan uang fisik shift dengan sistem, lalu lihat settlement per metode.">
        <div className="grid gap-2 sm:grid-cols-4">
          <Stat label="Kas seharusnya" value={money(board.cash.totals.expected)} />
          <Stat label="Kas dihitung" value={money(board.cash.totals.counted ?? 0)} />
          <Stat
            label="Selisih"
            value={money((board.cash.totals.counted ?? board.cash.totals.expected) - board.cash.totals.expected)}
            tone={(board.cash.totals.counted ?? board.cash.totals.expected) - board.cash.totals.expected === 0 ? 'matcha' : 'danger'}
          />
          <Stat label="Status shift" value={board.cash.session.status === 'open' ? 'Buka' : 'Tutup'} />
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Table
            head={['Metode', 'Nominal settlement']}
            rows={board.reports.settlement.map((row) => [row.method, money(row.amount)])}
            empty="Belum ada settlement."
          />
          <Table
            head={['Shift', 'Tutup', 'Kas seharusnya', 'Dihitung', 'Selisih']}
            rows={board.cash.history.slice(0, 8).map((row) => [
              row.id,
              row.closedAt ? timeID(row.closedAt) : '-',
              money(row.movements.filter((line) => line.type === 'sale' && line.method === 'Tunai').reduce((sum, line) => sum + line.amount, 0) + row.float),
              money(row.counted ?? 0),
              money((row.counted ?? 0) - (row.movements.filter((line) => line.type === 'sale' && line.method === 'Tunai').reduce((sum, line) => sum + line.amount, 0) + row.float))
            ])}
            empty="Belum ada shift ditutup."
          />
        </div>
      </Panel>

      <Panel title="Persetujuan void, refund, dan PO" subtitle="Finance boleh menyetujui atau menolak pengajuan outlet.">
        <Table
          head={['Jenis', 'Keterangan', 'Nominal', 'Diajukan', 'Aksi']}
          rows={pending.map((row) => [
            <Pill key="t" tone={row.type === 'po' ? 'gold' : 'danger'}>{row.type}</Pill>,
            <div key="d">
              <p>{row.title}</p>
              <p className="text-[0.62rem] text-muted-foreground">{row.detail}</p>
            </div>,
            row.amount ? money(row.amount) : '-',
            timeID(row.at),
            <div key="a" className="flex gap-1">
              <Btn size="xs" variant="matcha" onClick={() => void act('approval.decide', { id: row.id, decision: 'approved' })}>
                Setujui
              </Btn>
              <Btn size="xs" variant="danger" onClick={() => void act('approval.decide', { id: row.id, decision: 'rejected' })}>
                Tolak
              </Btn>
            </div>
          ])}
          empty="Tidak ada pengajuan menunggu."
        />
      </Panel>

      <Panel
        title="Pajak, service, dan jurnal"
        subtitle="Ekspor jurnal penjualan untuk akuntansi, plus umur hutang supplier."
        actions={
          <Btn
            size="xs"
            variant="outline"
            onClick={() => downloadCsv('jurnal-penjualan.csv', ['Metode', 'Debit', 'Kredit', 'Nominal'], journal)}
          >
            Ekspor jurnal CSV
          </Btn>
        }
      >
        <Table
          head={['PO', 'Supplier', 'Nominal', 'Umur', 'Status', 'Invoice']}
          rows={board.reports.supplierAging.map((row) => [
            row.code,
            row.supplier,
            money(row.amount),
            `${row.ageDays} hari`,
            <Pill key="s" tone={row.status === 'received' ? 'matcha' : 'gold'}>{row.status}</Pill>,
            row.invoice ?? '-'
          ])}
          empty="Tidak ada hutang supplier berjalan."
        />
      </Panel>
    </div>
  );
}
