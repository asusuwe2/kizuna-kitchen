'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { api, ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface AttendanceRow { id: string; employeeName: string; clockIn: string; clockOut: string | null; status: string; workMinutes: number | null; note: string | null }
interface LeaveRow { id: string; type: string; startDate: string; endDate: string; days: number; reason: string; status: string; employeeName?: string; employeeId?: string }
interface BalanceRow { type: string; entitled: number; used: number; remaining: number }
interface PayrollRun { id: string; period: string; status: string; totalGross: number; totalNet: number; outletCode: string }

export function SelfServicePanel({ outletCode, staffSub, staffRole }: { outletCode: string; staffSub: string; staffRole: string }) {
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  const [leaves, setLeaves] = useState<LeaveRow[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRow[]>([]);
  const [balances, setBalances] = useState<BalanceRow[]>([]);
  const [payrolls, setPayrolls] = useState<PayrollRun[]>([]);
  const [clocked, setClocked] = useState(false);
  const [activeAttId, setActiveAttId] = useState<string | null>(null);
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [leaveType, setLeaveType] = useState('annual');
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [payPeriod, setPayPeriod] = useState(new Date().toISOString().slice(0, 7));
  const [profileForm, setProfileForm] = useState({ address: '', phone: '', emergencyContact: '', bankAccount: '' });
  const [busy, setBusy] = useState(false);
  const isHr = ['hrd', 'manajer', 'owner'].includes(staffRole);

  const load = () => {
    Promise.all([
      api<AttendanceRow[]>(`/self-service/attendance/me`).catch(() => []),
      api<LeaveRow[]>(`/self-service/leave/me`).catch(() => []),
      isHr ? api<LeaveRow[]>(`/self-service/leave/pending`).catch(() => []) : Promise.resolve([] as LeaveRow[]),
      api<BalanceRow[]>(`/self-service/leave/balances/me`).catch(() => []),
      api<PayrollRun[]>(`/self-service/payroll/runs?outletCode=${outletCode}`).catch(() => []),
      api<{ address: string; phone: string; emergencyContact: string; bankAccount: string }>(`/self-service/profile/me`).catch(() => null)
    ]).then(([a, l, pending, b, p, prof]) => {
      setAttendance(a);
      setLeaves(l);
      setPendingLeaves(pending);
      setBalances(b);
      setPayrolls(p);
      if (prof) setProfileForm({ address: prof.address, phone: prof.phone, emergencyContact: prof.emergencyContact, bankAccount: prof.bankAccount });
      const open = a.find((x) => !x.clockOut);
      setActiveAttId(open?.id ?? null);
      setClocked(Boolean(open));
    });
  };

  useEffect(() => { load(); }, [outletCode]);

  function getLocation() {
    if (!navigator.geolocation) { toast.error('Geolocation tidak didukung'); return; }
    navigator.geolocation.getCurrentPosition((pos) => {
      setGeo({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      toast.success('Lokasi terdeteksi');
    }, () => toast.error('Gagal deteksi lokasi'));
  }

  function captureSelfie() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'user';
    input.onchange = () => {
      const f = input.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => setSelfie(String(r.result));
      r.readAsDataURL(f);
    };
    input.click();
  }

  async function clockIn() {
    if (!geo) { toast.error('Deteksi lokasi dulu'); return; }
    setBusy(true);
    try {
      const res = await api<{ id: string; inGeofence: boolean; distance: number }>(`/self-service/attendance/clock-in`, { method: 'POST', body: { lat: geo.lat, lng: geo.lng, selfie } });
      toast.success(`Clock-in ${res.inGeofence ? 'dalam geofence' : 'luar geofence'} (${res.distance}m)`);
      setActiveAttId(res.id);
      setClocked(true);
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal clock-in');
    } finally { setBusy(false); }
  }

  async function clockOut() {
    if (!activeAttId || !geo) { toast.error('Tidak ada sesi aktif / lokasi'); return; }
    setBusy(true);
    try {
      await api(`/self-service/attendance/clock-out`, { method: 'POST', body: { attendanceId: activeAttId, lat: geo.lat, lng: geo.lng, selfie } });
      toast.success('Clock-out tersimpan');
      setClocked(false);
      setActiveAttId(null);
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal clock-out');
    } finally { setBusy(false); }
  }

  async function submitLeave() {
    if (!leaveStart || !leaveEnd) return;
    setBusy(true);
    try {
      await api(`/self-service/leave`, { method: 'POST', body: { type: leaveType, startDate: leaveStart, endDate: leaveEnd, reason: leaveReason, attachmentUrl: null } });
      toast.success('Pengajuan cuti dikirim');
      setLeaveStart(''); setLeaveEnd(''); setLeaveReason('');
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal ajukan cuti');
    } finally { setBusy(false); }
  }

  async function decideLeave(id: string, status: 'approved' | 'rejected') {
    setBusy(true);
    try {
      await api(`/self-service/leave/${id}`, { method: 'PATCH', body: { status, note: null } });
      toast.success(status === 'approved' ? 'Cuti disetujui' : 'Cuti ditolak');
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal');
    } finally { setBusy(false); }
  }

  async function createPayroll() {
    setBusy(true);
    try {
      await api(`/self-service/payroll/runs`, { method: 'POST', body: { period: payPeriod, outletCode } });
      toast.success('Payroll run dibuat');
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal');
    } finally { setBusy(false); }
  }

  async function finalizePayroll(id: string) {
    setBusy(true);
    try {
      await api(`/self-service/payroll/runs/${id}/finalize`, { method: 'PATCH' });
      toast.success('Payroll difinalisasi');
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal');
    } finally { setBusy(false); }
  }

  async function saveProfile() {
    setBusy(true);
    try {
      await api(`/self-service/profile/me`, { method: 'PATCH', body: profileForm });
      toast.success('Profil tersimpan');
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Gagal');
    } finally { setBusy(false); }
  }

  return (
    <section className="rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-4 space-y-4">
      <h2 className="font-serif text-xl">Self-service karyawan</h2>
      <p className="text-xs text-muted-foreground">Outlet {outletCode} · {staffSub}</p>

      <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4">
        <h3 className="font-serif text-lg">Check-in / Check-out</h3>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={getLocation}>Deteksi lokasi</Button>
          <Button size="sm" variant="outline" onClick={captureSelfie}>Ambil selfie</Button>
          {geo && <span className="text-xs text-muted-foreground">{geo.lat.toFixed(5)}, {geo.lng.toFixed(5)}</span>}
          {selfie && <span className="text-xs text-matcha">Selfie tersimpan</span>}
        </div>
        <div className="mt-3 flex gap-2">
          <Button size="sm" disabled={busy || clocked} onClick={() => void clockIn()}>Clock-in</Button>
          <Button size="sm" variant="outline" disabled={busy || !clocked} onClick={() => void clockOut()}>Clock-out</Button>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground"><th className="py-2">Tanggal</th><th className="py-2">Clock-in</th><th className="py-2">Clock-out</th><th className="py-2">Status</th><th className="py-2">Menit</th></tr></thead>
            <tbody>
              {attendance.length === 0 ? <tr><td colSpan={5} className="py-6 text-center text-muted-foreground">Belum ada kehadiran.</td></tr> : attendance.slice(0, 10).map((a) => (
                <tr key={a.id} className="border-t border-foreground/10">
                  <td className="py-2">{new Date(a.clockIn).toLocaleDateString('id-ID')}</td>
                  <td className="py-2">{new Date(a.clockIn).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="py-2">{a.clockOut ? new Date(a.clockOut).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                  <td className="py-2">{a.status}{a.note ? ` (${a.note})` : ''}</td>
                  <td className="py-2 text-right">{a.workMinutes ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4">
          <h3 className="font-serif text-lg">Pengajuan cuti</h3>
          <div className="mt-3 grid gap-2">
            <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)} className="h-9 rounded-full border border-foreground/12 bg-foreground/5 px-3 text-sm">
              {['annual', 'sick', 'personal', 'unpaid'].map((t) => <option key={t}>{t}</option>)}
            </select>
            <Input type="date" value={leaveStart} onChange={(e) => setLeaveStart(e.target.value)} />
            <Input type="date" value={leaveEnd} onChange={(e) => setLeaveEnd(e.target.value)} />
            <Input value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} placeholder="Alasan" />
            <Button size="sm" onClick={() => void submitLeave()} disabled={busy || !leaveStart || !leaveEnd}>Ajukan cuti</Button>
          </div>
          <div className="mt-3">
            <p className="text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">Saldo cuti</p>
            <ul className="mt-1 space-y-1 text-xs">
              {balances.map((b) => <li key={b.type} className="flex justify-between"><span>{b.type}</span><span>{b.remaining}/{b.entitled}</span></li>)}
            </ul>
          </div>
          <div className="mt-3">
            <p className="text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">Pengajuan saya</p>
            <ul className="mt-1 space-y-1 text-xs">
              {leaves.length === 0 ? <li className="text-muted-foreground">Belum ada.</li> : leaves.map((l) => <li key={l.id} className="flex justify-between"><span>{l.type} {l.startDate}→{l.endDate}</span><span className={l.status === 'approved' ? 'text-matcha' : l.status === 'rejected' ? 'text-vermilion' : 'text-gold'}>{l.status}</span></li>)}
            </ul>
          </div>
        </div>

        {isHr && (
          <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4">
            <h3 className="font-serif text-lg">Approval cuti (HRD/Manajer)</h3>
            {pendingLeaves.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">Tidak ada pengajuan pending.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {pendingLeaves.map((l) => (
                  <li key={l.id} className="rounded-xl border border-foreground/10 p-2">
                    <p className="font-medium">{l.employeeName ?? l.employeeId} · {l.type} · {l.days} hari</p>
                    <p className="text-muted-foreground">{l.startDate} → {l.endDate} · {l.reason}</p>
                    <div className="mt-1 flex gap-1.5">
                      <Button size="sm" className="text-matcha" onClick={() => void decideLeave(l.id, 'approved')}>Setuju</Button>
                      <Button size="sm" variant="ghost" className="text-vermilion" onClick={() => void decideLeave(l.id, 'rejected')}>Tolak</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {isHr && (
        <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-serif text-lg">Payroll</h3>
            <div className="flex items-center gap-2">
              <Input type="month" value={payPeriod} onChange={(e) => setPayPeriod(e.target.value)} className="h-8 w-40" />
              <Button size="sm" variant="outline" onClick={() => void createPayroll()}>Buat run</Button>
            </div>
          </div>
          <div className="mt-3 space-y-2">
            {payrolls.length === 0 ? <p className="text-xs text-muted-foreground">Belum ada payroll run.</p> : payrolls.map((p) => (
              <div key={p.id} className="rounded-xl border border-foreground/10 p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{p.period} · {p.outletCode}</p>
                  <span className={cn('text-xs', p.status === 'finalized' ? 'text-matcha' : 'text-gold')}>{p.status}</span>
                </div>
                <p className="text-xs text-muted-foreground">Gross {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(p.totalGross)} · Net {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(p.totalNet)}</p>
                {p.status === 'draft' && <Button size="sm" className="mt-2" onClick={() => void finalizePayroll(p.id)}>Finalisasi</Button>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4">
        <h3 className="font-serif text-lg">Profil saya</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Input value={profileForm.address} onChange={(e) => setProfileForm((f) => ({ ...f, address: e.target.value }))} placeholder="Alamat" />
          <Input value={profileForm.phone} onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))} placeholder="Telepon" />
          <Input value={profileForm.emergencyContact} onChange={(e) => setProfileForm((f) => ({ ...f, emergencyContact: e.target.value }))} placeholder="Kontak darurat" />
          <Input value={profileForm.bankAccount} onChange={(e) => setProfileForm((f) => ({ ...f, bankAccount: e.target.value }))} placeholder="Rekening bank" />
        </div>
        <Button size="sm" className="mt-3" onClick={() => void saveProfile()} disabled={busy}>Simpan profil</Button>
      </div>
    </section>
  );
}
