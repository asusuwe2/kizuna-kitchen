'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ArrowUpRightIcon, ClockIcon, MapPinIcon, PhoneIcon, SearchIcon } from 'lucide-react';
import { isStoreOpen, outlets, reservationSchema, type Outlet } from '@kizuna/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { sakuraBurst } from '@/lib/sakura';
import { api, ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

const CITIES = ['all', ...Array.from(new Set(outlets.map((outlet) => outlet.city)))];
const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  'Jakarta Selatan': { lat: -6.2615, lng: 106.8106 },
  'Jakarta Pusat': { lat: -6.1865, lng: 106.8341 },
  'Jakarta Barat': { lat: -6.1683, lng: 106.7588 },
  'Jakarta Utara': { lat: -6.138, lng: 106.8639 },
  'Jakarta Timur': { lat: -6.225, lng: 106.9004 },
  'Tangerang Selatan': { lat: -6.289, lng: 106.717 },
  'Bekasi': { lat: -6.2383, lng: 106.9756 }
};

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function OutletsExplorer() {
  const t = useTranslations('outlets');
  const [city, setCity] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Outlet | null>(null);
  const [reservationCode, setReservationCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reserving, setReserving] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [openNow, setOpenNow] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    const now = new Date();
    setOpenNow(isStoreOpen(now.getHours() * 60 + now.getMinutes()));
    const id = window.location.hash.replace('#', '');
    if (id) {
      const match = outlets.find((outlet) => outlet.code === id);
      if (match) setSelected(match);
    }
  }, []);

  const distances = useMemo(() => {
    const map = new Map<string, number>();
    if (!userLocation) return map;
    for (const outlet of outlets) {
      map.set(outlet.code, haversineKm(userLocation, CITY_COORDS[outlet.city] ?? userLocation));
    }
    return map;
  }, [userLocation]);

  const filtered = useMemo(() => {
    let list = outlets.slice();
    if (city !== 'all') list = list.filter((outlet) => outlet.city === city);
    if (query.trim()) {
      const needle = query.toLowerCase();
      list = list.filter((outlet) => (outlet.name + ' ' + outlet.mall + ' ' + outlet.city).toLowerCase().includes(needle));
    }
    if (userLocation) {
      list = list
        .map((outlet) => ({
          outlet,
          distance: distances.get(outlet.code) ?? 0
        }))
        .sort((a, b) => a.distance - b.distance)
        .map((entry) => entry.outlet);
    }
    return list;
  }, [city, query, userLocation, distances]);

  return (
    <>
      <div className="glass-panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <label className="flex min-w-[220px] flex-1 items-center gap-2.5 rounded-[0.3rem] border border-border bg-card px-4 py-2.5 sm:max-w-sm">
          <SearchIcon className="size-4 shrink-0 text-gold" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('search')}
            aria-label={t('search')}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
          />
        </label>
        <button
          type="button"
          disabled={locating}
          onClick={() => {
            if (!navigator.geolocation) return;
            setLocating(true);
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                setLocating(false);
              },
              () => setLocating(false),
              { timeout: 8000 }
            );
          }}
          className="rounded-[0.2rem] border border-border bg-card px-3.5 py-2 text-[0.56rem] font-medium tracking-[0.2em] text-foreground uppercase transition-colors hover:border-hinoki/45 disabled:opacity-60"
        >
          {locating ? 'Mencari lokasi…' : userLocation ? 'Urutkan terdekat' : 'Outlet terdekat'}
        </button>
        <p className="rounded-[0.2rem] border border-border bg-card px-3.5 py-2 text-[0.56rem] font-medium tracking-[0.2em] text-muted-foreground uppercase">
          15 outlet · 7 kota
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {CITIES.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={city === item}
            onClick={() => setCity(item)}
            className={cn(
              'shrink-0 rounded-[0.2rem] border px-3.5 py-2 text-[0.6rem] font-medium tracking-[0.14em] uppercase transition-colors',
              city === item
                ? 'border-indigo/45 bg-indigo/[0.06] text-indigo'
                : 'border-foreground/10 bg-foreground/[0.025] text-muted-foreground hover:border-foreground/25 hover:text-foreground'
            )}
          >
            {item === 'all' ? 'Semua kota' : item}
          </button>
        ))}
      </div>

      <div key={`${city}-${query}`} className="mt-5 space-y-3 animate-[rise_500ms_cubic-bezier(0.22,1,0.36,1)]">
        {filtered.map((outlet, index) => (
          <button
            key={outlet.code}
            id={outlet.code}
            type="button"
            onClick={() => setSelected(outlet)}
            className="group grid w-full items-center gap-4 rounded-[0.4rem] border border-border bg-card px-4 py-5 text-left transition-colors hover:border-hinoki/40 hover:bg-secondary/30 sm:grid-cols-[3rem_1fr_auto] sm:gap-6 sm:px-5"
          >
            <span className="font-serif text-[0.7rem] tracking-[0.2em] text-gold/80">{String(index + 1).padStart(2, '0')}</span>
            <span className="min-w-0">
              <span className="flex flex-col items-start gap-y-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-3">
                <span className="font-serif text-[clamp(1.15rem,2.2vw,1.6rem)] leading-tight transition-colors group-hover:text-vermilion">
                  {outlet.mall}
                </span>
                <span className="text-[0.56rem] tracking-[0.16em] text-muted-foreground uppercase sm:text-[0.58rem] sm:tracking-[0.18em]">
                  {outlet.city} · {outlet.floor}
                </span>
              </span>
              <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.72rem] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <ClockIcon className="size-3.5 text-gold" /> 10:00–22:00
                </span>
                {distances.has(outlet.code) && (
                  <span className="flex items-center gap-1.5">
                    <MapPinIcon className="size-3.5 text-gold" /> {distances.get(outlet.code)!.toFixed(1)} km · ~{Math.max(5, Math.round(distances.get(outlet.code)! * 4))} min
                  </span>
                )}
                <span className="hidden items-center gap-1.5 sm:flex">
                  <MapPinIcon className="size-3.5 text-gold" /> {outlet.facilities.slice(0, 3).join(' · ')}
                </span>
              </span>
            </span>
            <span className="flex items-center gap-3 sm:justify-end">
              <Badge variant={openNow ? 'halal' : 'danger'}>{openNow ? t('open') : t('closed')}</Badge>
              <span className="hidden rounded-[0.2rem] border border-border px-3 py-1.5 text-[0.56rem] tracking-[0.16em] text-muted-foreground uppercase sm:inline">
                {t('reserve')}
              </span>
              <ArrowUpRightIcon className="size-4 text-gold transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="py-14 text-center font-serif text-lg text-muted-foreground">Tidak ada outlet yang cocok.</p>
        )}
      </div>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null);
            setReservationCode(null);
            setError(null);
            setReserving(false);
            setShowMap(false);
          }
        }}
      >
        <DialogContent className="max-h-[95vh] max-w-2xl p-0">
          {selected && (
            <>
              <div className="relative h-40 overflow-hidden rounded-t-[0.5rem] sm:h-48">
                <Image src="/img/interior.jpg" alt={`Interior ${selected.name}`} fill sizes="(max-width: 768px) 100vw, 640px" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                  <div>
                    <p className="text-[0.54rem] tracking-[0.26em] text-[#e6c9a4] uppercase">
                      {selected.city} · {selected.floor}
                    </p>
                    <DialogHeader className="p-0">
                      <DialogTitle className="mt-2 font-serif text-2xl text-[#f8f5ee]">{selected.name}</DialogTitle>
                      <DialogDescription className="mt-1 text-[0.72rem] text-[#f8f5ee]/70">
                        {selected.mall} · {selected.phone}
                      </DialogDescription>
                    </DialogHeader>
                  </div>
                  <Badge variant={openNow ? 'halal' : 'danger'} className="shrink-0">
                    {openNow ? t('open') : t('closed')}
                  </Badge>
                </div>
                <span className="seal absolute top-4 left-4 size-8 text-[0.6rem]">店</span>
              </div>

              <div className="space-y-4 p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="relative aspect-video overflow-hidden rounded-[0.4rem] border border-border bg-secondary/40">
                    <div className="hero-grid absolute inset-0 opacity-60" aria-hidden="true" />
                    <div className="pointer-events-none absolute -top-12 -right-8 size-40 rounded-full bg-moss/10 blur-3xl" aria-hidden="true" />
                    {showMap ? (
                      <iframe
                        title={`Peta ${selected.name}`}
                        src={`https://www.google.com/maps?q=${encodeURIComponent(selected.mall + ' ' + selected.city)}&output=embed`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="absolute inset-0 size-full"
                      />
                    ) : (
                      <div className="relative flex h-full flex-col items-center justify-center gap-1.5 p-5 text-center">
                        <span className="grid size-10 place-items-center rounded-[0.2rem] border border-border bg-card">
                          <MapPinIcon className="size-4 text-gold" />
                        </span>
                        <p className="mt-1 font-serif text-base text-foreground">{selected.mall}</p>
                        <p className="text-[0.6rem] tracking-[0.14em] text-muted-foreground uppercase">
                          {selected.city} · {selected.floor}
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowMap(true)}
                          className="mt-1 rounded-[0.2rem] border border-border bg-card px-3 py-1 text-[0.54rem] tracking-[0.16em] text-foreground uppercase transition-colors hover:border-hinoki/45"
                        >
                          Muat peta
                        </button>
                      </div>
                    )}
                  </div>
                  <div>
                    <ul className="space-y-2.5 text-[0.8rem] text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <ClockIcon className="mt-0.5 size-3.5 shrink-0 text-gold" /> {t('hours')} · 10:00–22:00
                      </li>
                      <li className="flex items-start gap-2">
                        <MapPinIcon className="mt-0.5 size-3.5 shrink-0 text-gold" /> {selected.floor}
                      </li>
                      <li className="flex items-start gap-2">
                        <PhoneIcon className="mt-0.5 size-3.5 shrink-0 text-gold" /> {selected.phone}
                      </li>
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {selected.facilities.map((facility) => (
                        <span key={facility} className="rounded-[0.2rem] border border-border bg-secondary/25 px-2.5 py-1 text-[0.56rem] tracking-[0.14em] text-muted-foreground uppercase">
                          {facility}
                        </span>
                      ))}
                    </div>
                    <Button asChild variant="outline" size="sm" className="mt-4">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.mall + ' ' + selected.city)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t('route')} <ArrowUpRightIcon />
                      </a>
                    </Button>
                  </div>
                </div>

                <div className="border-t border-foreground/10 pt-5">
                  <h3 className="font-serif text-xl">{t('reserveTitle')}</h3>
                  <p className="mt-1 text-[0.76rem] leading-6 text-muted-foreground">{t('reserveNote')}</p>
                </div>

                {reservationCode ? (
                  <div className="rounded-[0.4rem] border border-hinoki/35 bg-secondary/30 px-5 py-6 text-center">
                    <p className="text-[0.56rem] tracking-[0.26em] text-gold uppercase">{t('success')}</p>
                    <p className="mt-3 font-serif text-2xl tracking-[0.12em]">{reservationCode}</p>
                    <p className="mt-2 text-[0.74rem] text-muted-foreground">{t('successBody')}</p>
                  </div>
                ) : (
                  <form
                    className="space-y-3"
                    noValidate
                    onSubmit={async (event) => {
                      event.preventDefault();
                      const form = new FormData(event.currentTarget);
                      const parsed = reservationSchema.safeParse({
                        name: form.get('name'),
                        email: form.get('email'),
                        date: form.get('date'),
                        time: form.get('time'),
                        people: Number(form.get('people')),
                        outletCode: selected.code
                      });
                      if (!parsed.success) {
                        setError(parsed.error.issues[0]?.message ?? 'Data tidak valid');
                        return;
                      }
                      setReserving(true);
                      setError(null);
                      try {
                        const reservation = await api<{ code: string }>('/reservations', {
                          method: 'POST',
                          body: parsed.data
                        });
                        setReservationCode(reservation.code);
                        sakuraBurst(10);
                      } catch (reason) {
                        setError(reason instanceof ApiError ? reason.message : 'Reservasi gagal. Coba lagi.');
                      } finally {
                        setReserving(false);
                      }
                    }}
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="reserve-name">{t('name')}</Label>
                        <Input id="reserve-name" name="name" placeholder="Nama lengkap" required />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="reserve-email">{t('email')}</Label>
                        <Input id="reserve-email" name="email" type="email" placeholder="nama@email.com" required />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="reserve-date">{t('date')}</Label>
                        <Input id="reserve-date" name="date" type="date" min={new Date().toISOString().slice(0, 10)} required />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="reserve-time">{t('time')}</Label>
                        <Input id="reserve-time" name="time" type="time" min="10:00" max="21:30" defaultValue="19:00" required />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="reserve-people">{t('people')}</Label>
                        <Select id="reserve-people" name="people" defaultValue="2">
                          {[1, 2, 3, 4, 5, 6, 8, 10].map((count) => (
                            <option key={count} value={count}>
                              {count}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>
                    {error && <p className="text-[0.7rem] text-destructive">{error}</p>}
                    <Button type="submit" className="w-full" disabled={reserving}>
                      {reserving ? 'Mengirim reservasi…' : t('submit')}
                    </Button>
                  </form>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
