'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface OpnameSession { id: string; status: string; createdAt: string; lines: { itemId: string; ingredientName: string; systemQty: number; countedQty: number; diff: number; note: string | null }[] }

export function OpnamePanel({ outletCode }: { outletCode: string }) {
  const [sessions, setSessions] = useState<OpnameSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState<OpnameSession | null>(null);
  const [counts, setCounts] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [expiring, setExpiring] = useState<{ ingredientName: string; quantity: number; expiryDate: string | null }[]>([]);
  const [movements, setMovements] = useState<{ id: string; ingredientName: string; type: string; qty: number; reason: string | null; createdAt: string }[]>([]);
  const [adjustItem, setAdjustItem] = useState('');
  const [adjustQty, setAdjustQty] = useState('1');
  const [adjustReason, setAdjustReason] = useState('rusak');
  const [transferItem, setTransferItem] = useState('');
  const [transferTo, setTransferTo] = useState('');
  const [transferQty, setTransferQty] = useState('1');

  const load = () => {
    setLoading(true);
    Promise.all([
      api<OpnameSession[]>(`/inventory/outlet/${outletCode}/opnames`).catch(() => [] as OpnameSession[]),
      api<{ ingredientName: string; quantity: number; expiryDate: string | null }[]>(`/inventory/outlet/${outletCode}/expiring?days=7`).catch(() => []),
      api<{ id: string; ingredientName: string; type: string; qty: number; reason: string | null; createdAt: string }[]>(`/inventory/outlet/${outletCode}/movements`).catch(() => [])
    ]).then(([s, e, m]) => {
      setSessions(s);
      setExpiring(e);
      setMovements(m);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [outletCode]);

  async function startOpname() {
    setBusy(true);
    try {
      const s = await api<OpnameSession>(`/inventory/outlet/${outletCode}/opname/start`, { method: 'POST' });
      setActiveSession(s);
      const c: Record<string, string> = {};
      const n: Record<string, string> = {};
      s.lines.forEach((l) => { c[l.itemId] = String(l.systemQty); n[l.itemId] = ''; });
      setCounts(c); setNotes(n);
      toast.success('Session opname dimulai');
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal mulai opname');
    } finally { setBusy(false); }
  }

  async function saveLines() {
    if (!activeSession) return;
    setBusy(true);
    try {
      const lines = activeSession.lines.map((l) => ({ itemId: l.itemId, countedQty: Number(counts[l.itemId] ?? l.systemQty), note: notes[l.itemId] || null }));
      const s = await api<OpnameSession>(`/inventory/outlet/${outletCode}/opname/${activeSession.id}/lines`, { method: 'POST', body: { lines } });
      setActiveSession(s);
      toast.success('Hitungan disimpan');
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal simpan');
    } finally { setBusy(false); }
  }

  async function finishOpname() {
    if (!activeSession) return;
    setBusy(true);
    try {
      await api(`/inventory/outlet/${outletCode}/opname/${activeSession.id}/finish`, { method: 'POST' });
      toast.success('Opname selesai, stok disesuaikan');
      setActiveSession(null);
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal selesaikan');
    } finally { setBusy(false); }
  }

  async function doAdjust() {
    if (!adjustItem) return;
    setBusy(true);
    try {
      await api(`/inventory/outlet/${outletCode}/adjust`, { method: 'POST', body: { itemId: adjustItem, ingredientName: adjustItem, unit: 'pcs', qty: Number(adjustQty), reason: adjustReason } });
      toast.success('Adjustment tersimpan');
      setAdjustItem(''); setAdjustQty('1');
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal adjustment');
    } finally { setBusy(false); }
  }

  async function doTransfer() {
    if (!transferItem || !transferTo) return;
    setBusy(true);
    try {
      await api(`/inventory/outlet/${outletCode}/transfer`, { method: 'POST', body: { itemId: transferItem, ingredientName: transferItem, unit: 'pcs', toOutlet: transferTo, qty: Number(transferQty) } });
      toast.success('Transfer tersimpan');
      setTransferItem(''); setTransferTo(''); setTransferQty('1');
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal transfer');
    } finally { setBusy(false); }
  }

  if (loading) return <p className="py-10 text-center text-sm text-muted-foreground">Memuat…</p>;

  return (
    <section className="rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-4 space-y-4">
      <h2 className="font-serif text-xl">Opname & mutasi stok</h2>
      <p className="text-xs text-muted-foreground">Outlet {outletCode}.</p>

      {expiring.length > 0 && (
        <div className="rounded-xl border border-vermilion/30 bg-vermilion/5 p-3">
          <p className="text-[0.62rem] uppercase tracking-[0.14em] text-vermilion">Expiry alert (≤7 hari)</p>
          <ul className="mt-2 space-y-1 text-xs">
            {expiring.map((e, i) => (
              <li key={i} className="flex justify-between"><span>{e.ingredientName}</span><span className="text-muted-foreground">{e.quantity} · {e.expiryDate ? new Date(e.expiryDate).toLocaleDateString('id-ID') : ''}</span></li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-serif text-lg">Stock opname</h3>
          <Button size="sm" variant="outline" onClick={() => void startOpname()} disabled={busy}>Mulai opname</Button>
        </div>
        {activeSession && (
          <div className="mt-3 space-y-3">
            <p className="text-xs text-muted-foreground">Session {activeSession.id} · {activeSession.status}</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground"><th className="py-2">Bahan</th><th className="py-2 text-right">Sistem</th><th className="py-2 text-right">Hitung</th><th className="py-2 text-right">Selisih</th><th className="py-2">Catatan</th></tr></thead>
                <tbody>
                  {activeSession.lines.map((l) => (
                    <tr key={l.itemId} className="border-t border-foreground/10">
                      <td className="py-2">{l.ingredientName}</td>
                      <td className="py-2 text-right">{l.systemQty}</td>
                      <td className="py-2 text-right"><Input type="number" value={counts[l.itemId] ?? ''} onChange={(e) => setCounts((c) => ({ ...c, [l.itemId]: e.target.value }))} className="h-8 w-20 text-right" /></td>
                      <td className="py-2 text-right">{Number(counts[l.itemId] ?? l.systemQty) - l.systemQty}</td>
                      <td className="py-2"><Input value={notes[l.itemId] ?? ''} onChange={(e) => setNotes((n) => ({ ...n, [l.itemId]: e.target.value }))} className="h-8" placeholder="catatan" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => void saveLines()} disabled={busy}>Simpan hitungan</Button>
              <Button size="sm" onClick={() => void finishOpname()} disabled={busy}>Selesaikan opname</Button>
            </div>
          </div>
        )}
        {sessions.length > 0 && !activeSession && (
          <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
            {sessions.map((s) => <li key={s.id}>{s.id} · {s.status} · {new Date(s.createdAt).toLocaleString('id-ID')}</li>)}
          </ul>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4">
          <h3 className="font-serif text-lg">Stock adjustment</h3>
          <div className="mt-3 grid gap-2">
            <Input value={adjustItem} onChange={(e) => setAdjustItem(e.target.value)} placeholder="Nama bahan (itemId)" />
            <Input value={adjustQty} onChange={(e) => setAdjustQty(e.target.value)} placeholder="Qty (+/-)" type="number" />
            <select value={adjustReason} onChange={(e) => setAdjustReason(e.target.value)} className="h-9 rounded-full border border-foreground/12 bg-foreground/5 px-3 text-sm">
              {['rusak', 'hilang', 'sampling', 'koreksi', 'kadaluarsa'].map((r) => <option key={r}>{r}</option>)}
            </select>
            <Button size="sm" onClick={() => void doAdjust()} disabled={busy || !adjustItem}>Simpan adjustment</Button>
          </div>
        </div>
        <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4">
          <h3 className="font-serif text-lg">Transfer stok antar outlet</h3>
          <div className="mt-3 grid gap-2">
            <Input value={transferItem} onChange={(e) => setTransferItem(e.target.value)} placeholder="Nama bahan (itemId)" />
            <Input value={transferTo} onChange={(e) => setTransferTo(e.target.value)} placeholder="Kode outlet tujuan (mis. KZ-CGK)" />
            <Input value={transferQty} onChange={(e) => setTransferQty(e.target.value)} placeholder="Qty" type="number" />
            <Button size="sm" onClick={() => void doTransfer()} disabled={busy || !transferItem || !transferTo}>Kirim transfer</Button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4">
        <h3 className="font-serif text-lg">Audit trail (mutasi stok)</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground"><th className="py-2">Waktu</th><th className="py-2">Bahan</th><th className="py-2">Tipe</th><th className="py-2 text-right">Qty</th><th className="py-2">Alasan</th></tr></thead>
            <tbody>
              {movements.length === 0 ? <tr><td colSpan={5} className="py-6 text-center text-muted-foreground">Belum ada mutasi.</td></tr> : movements.map((m) => (
                <tr key={m.id} className="border-t border-foreground/10">
                  <td className="py-2 text-muted-foreground">{new Date(m.createdAt).toLocaleString('id-ID')}</td>
                  <td className="py-2">{m.ingredientName}</td>
                  <td className="py-2">{m.type}</td>
                  <td className="py-2 text-right">{m.qty}</td>
                  <td className="py-2 text-muted-foreground">{m.reason ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Button size="sm" variant="outline" className="mt-3" onClick={load}>Muat ulang</Button>
      </div>
    </section>
  );
}
