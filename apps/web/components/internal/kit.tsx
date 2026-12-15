'use client';

import { useEffect, type ReactNode } from 'react';
import { XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export const money = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number.isFinite(value) ? value : 0);

export const compact = (value: number) =>
  new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 }).format(Number.isFinite(value) ? value : 0);

export const dateID = (value: string) =>
  new Date(value).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

export const timeID = (value: string) =>
  new Date(value).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

export function Panel({
  title,
  subtitle,
  actions,
  children,
  className,
  id
}: {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn('rounded-2xl border border-foreground/10 bg-card/80 p-5 shadow-[0_12px_32px_-24px_rgba(27,31,28,0.35)] backdrop-blur-sm sm:p-6', className)}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="font-serif text-xl leading-tight tracking-tight">{title}</h2>}
            {subtitle && <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({
  label,
  value,
  note,
  tone = 'default'
}: {
  label: string;
  value: ReactNode;
  note?: string;
  tone?: 'default' | 'gold' | 'matcha' | 'danger' | 'lilac';
}) {
  const tones: Record<string, string> = {
    default: 'text-foreground',
    gold: 'text-gold',
    matcha: 'text-matcha',
    danger: 'text-vermilion',
    lilac: 'text-lilac'
  };
  return (
    <div className="rounded-2xl border border-foreground/10 bg-card/70 px-5 py-4 shadow-[0_8px_24px_-20px_rgba(27,31,28,0.3)]">
      <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">{label}</p>
      <p className={cn('mt-2 font-serif text-2xl leading-none tracking-tight', tones[tone])}>{value}</p>
      {note && <p className="mt-2 text-xs leading-5 text-muted-foreground">{note}</p>}
    </div>
  );
}

export function Pill({ children, tone = 'default', className }: { children: ReactNode; tone?: 'default' | 'gold' | 'matcha' | 'danger' | 'lilac' | 'muted'; className?: string }) {
  const tones: Record<string, string> = {
    default: 'border-foreground/15 text-foreground/80',
    gold: 'border-gold/45 bg-gold/10 text-gold',
    matcha: 'border-matcha/45 bg-matcha/10 text-matcha',
    danger: 'border-vermilion/45 bg-vermilion/10 text-vermilion',
    lilac: 'border-lilac/45 bg-lilac/10 text-lilac',
    muted: 'border-foreground/10 bg-foreground/[0.04] text-muted-foreground'
  };
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-[0.06em] uppercase', tones[tone], className)}>{children}</span>;
}

export function Btn({
  children,
  onClick,
  variant = 'default',
  size = 'sm',
  disabled,
  type = 'button',
  className,
  title
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'outline' | 'ghost' | 'gold' | 'danger' | 'matcha';
  size?: 'xs' | 'sm' | 'md';
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
  title?: string;
}) {
  const variants: Record<string, string> = {
    default: 'bg-foreground text-background hover:opacity-90',
    outline: 'border border-foreground/15 bg-transparent hover:border-gold/45 hover:text-gold',
    ghost: 'hover:bg-foreground/5',
    gold: 'bg-gold text-brand-black hover:brightness-105',
    danger: 'border border-vermilion/40 bg-vermilion/10 text-vermilion hover:bg-vermilion/20',
    matcha: 'border border-matcha/40 bg-matcha/10 text-matcha hover:bg-matcha/20'
  };
  const sizes: Record<string, string> = {
    xs: 'h-8 px-3 text-xs',
    sm: 'h-9 px-4 text-sm',
    md: 'h-11 px-5 text-sm'
  };
  return (
    <button
      type={type}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn('inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40', variants[variant], sizes[size], className)}
    >
      {children}
    </button>
  );
}

export function Tabs<T extends string>({ tabs, active, onChange }: { tabs: { id: T; label: string; badge?: number }[]; active: T; onChange: (id: T) => void }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto border-b border-foreground/10 pb-3" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'shrink-0 rounded-full px-4 py-2 text-sm font-semibold tracking-[0.04em] transition-colors',
            active === tab.id ? 'bg-gold text-brand-black shadow-sm' : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'
          )}
        >
          {tab.label}
          {typeof tab.badge === 'number' && tab.badge > 0 && <span className="ml-2 rounded-full bg-vermilion px-2 py-0.5 text-xs text-white">{tab.badge}</span>}
        </button>
      ))}
    </div>
  );
}

export function Table({ head, rows, empty = 'Belum ada data.', className }: { head: string[]; rows: ReactNode[][]; empty?: string; className?: string }) {
  return (
    <div className={cn('overflow-x-auto rounded-2xl border border-foreground/10', className)}>
      <table className="w-full min-w-[600px] text-sm">
        <thead>
          <tr className="border-b border-foreground/10 bg-foreground/[0.03] text-left text-xs tracking-[0.1em] text-muted-foreground uppercase">
            {head.map((cell) => (
              <th key={cell} className="px-4 py-3 font-semibold whitespace-nowrap">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={head.length} className="px-4 py-10 text-center text-sm text-muted-foreground">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={index} className="border-b border-foreground/[0.06] align-top transition-colors last:border-0 hover:bg-foreground/[0.02]">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-4 py-3 text-sm leading-6">
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block space-y-2">
      <span className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">{label}</span>
      {children}
      {hint && <span className="block text-xs leading-5 text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn('h-10 w-full rounded-xl border border-foreground/12 bg-background/70 px-3.5 text-sm outline-none transition focus:border-gold/60 focus:ring-2 focus:ring-gold/20', props.className)} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn('min-h-24 w-full rounded-xl border border-foreground/12 bg-background/70 px-3.5 py-3 text-sm outline-none transition focus:border-gold/60 focus:ring-2 focus:ring-gold/20', props.className)} />;
}

export function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn('h-10 w-full rounded-xl border border-foreground/12 bg-background/70 px-3 text-sm outline-none transition focus:border-gold/60 focus:ring-2 focus:ring-gold/20', props.className)} />;
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm sm:p-8" role="dialog" aria-modal="true" aria-label={title}>
      <div className={cn('relative my-auto w-full rounded-3xl border border-foreground/12 bg-card p-6 shadow-2xl sm:p-8', wide ? 'max-w-4xl' : 'max-w-lg')}>
        <div className="mb-5 flex items-start justify-between gap-3">
          <h2 className="font-serif text-2xl leading-tight">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="rounded-full p-2 text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground">
            <XIcon className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Bar({ value, max, tone = 'gold' }: { value: number; max: number; tone?: 'gold' | 'matcha' | 'danger' }) {
  const percent = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0));
  const tones = { gold: 'bg-gold', matcha: 'bg-matcha', danger: 'bg-vermilion' };
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-foreground/10">
      <div className={cn('h-full rounded-full transition-all', tones[tone])} style={{ width: `${percent}%` }} />
    </div>
  );
}

export function Empty({ title, body }: { title: string; body?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-foreground/15 bg-foreground/[0.02] px-6 py-12 text-center">
      <p className="font-serif text-lg">{title}</p>
      {body && <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>}
    </div>
  );
}

export function downloadCsv(filename: string, head: string[], rows: (string | number)[][]) {
  const escape = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  const content = [head.map(escape).join(','), ...rows.map((row) => row.map(escape).join(','))].join('\n');
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function printHtml(title: string, body: string) {
  const win = window.open('', '_blank', 'width=420,height=640');
  if (!win) return;
  win.document.write(`<!doctype html><html><head><title>${title}</title><style>
    body{font-family:ui-sans-serif,system-ui,sans-serif;padding:24px;color:#171717}
    h1{font-size:18px;margin:0 0 4px}small{color:#666}
    table{width:100%;border-collapse:collapse;margin-top:14px;font-size:12px}
    td,th{padding:6px 0;border-bottom:1px solid #eee;text-align:left}
    .total{font-weight:700;font-size:14px}
  </style></head><body>${body}</body></html>`);
  win.document.close();
  win.focus();
  win.print();
}
