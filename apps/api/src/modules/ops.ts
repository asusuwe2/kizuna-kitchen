import { BadRequestException, Body, Controller, ForbiddenException, Get, Injectable, Module, Param, Post, Req } from '@nestjs/common';
import { RBAC_DEFAULT, calcTotals, menus, moduleLabel, modulesForRole, normalizeModules, outlets, type RbacRow } from '@kizuna/shared';
import { AuthModule, AuthService, type SessionUser } from './auth';
import { OrdersModule, OrdersService } from './orders';
import { OutletBridge, OutletBridgeModule, type BridgeOrder } from './outlet-bridge';
import { randomInt } from 'node:crypto';
import { readStore, writeStore } from '../common/persist';
import { publishSlips } from '../common/payroll';
import { allRecipes, customRecipeIds, recipeFor, resetRecipe, setRecipe, type RecipeLine } from './recipes';
import { ACCESS_COOKIE, requestCookie, type CookieRequest } from '../common/cookies';
import { OUTLET_STAFF_GROUPS } from '../common/staff-roster';

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

type StaffRole = 'waiter' | 'kasir' | 'chef' | 'inventory' | 'manajer' | 'finance' | 'self' | 'owner' | 'hrd' | 'marketing';

/** Aksi outlet wajib punya modul RBAC ini. */
const ACTION_MODULE: Record<string, string> = {
  'table.': 'table',
  'resv.': 'reservation',
  'report.': 'report',
  'staff.': 'staff',
  'pos.': 'pos',
  'kds.': 'kds',
  'inv.': 'inventory',
  'cash.': 'cashier',
  'approval.': 'approval',
  'logbook.': 'logbook',
  'announcement.': 'announcement',
  'asset.': 'asset',
  'checklist.': 'checklist',
  'complaint.': 'complaint',
  'schedule.': 'schedule',
  'notif.': 'self'
};
type TableStatus = 'empty' | 'seated' | 'ordering' | 'ready_pay' | 'cleaning';
type TicketStatus = 'queued' | 'cooking' | 'ready' | 'served';
type PoStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'shipped' | 'partial' | 'received';

interface StaffMember {
  id: string;
  name: string;
  jabatan: string;
  role: StaffRole;
  outletCode: string;
  status: 'active' | 'offboarded';
  joinedAt: string;
  phone: string;
  shift: string;
  baseSalary: number;
}

interface RestaurantTable {
  id: string;
  label: string;
  zone: string;
  seats: number;
  status: TableStatus;
  since: string | null;
  server: string | null;
}

interface PosLine {
  id: string;
  menuId: string;
  name: string;
  unitPrice: number;
  qty: number;
  guest: number;
  portion: 'regular' | 'large';
  spice: string;
  addons: { name: string; price: number }[];
  note: string;
  allergy: boolean;
  station: string;
  ready: boolean;
}

interface PosOrder {
  id: string;
  table: string;
  guests: number;
  waiter: string;
  openedAt: string;
  lines: PosLine[];
  service?: 'dinein' | 'takeaway' | 'delivery';
  status: 'open' | 'sent' | 'ready_pay' | 'paid' | 'void';
  paymentMethod?: string;
  paidAt?: string;
  tip?: number;
  discount?: { kind: 'percent' | 'amount'; value: number; reason: string; approved: boolean };
}

interface TicketItem {
  lineId: string;
  menuId?: string;
  name: string;
  qty: number;
  note: string;
  allergy: boolean;
  ready: boolean;
}

interface Ticket {
  id: string;
  orderId: string;
  table: string;
  station: string;
  createdAt: string;
  status: TicketStatus;
  cook: string | null;
  readyAt?: string | null;
  servedAt?: string | null;
  items: TicketItem[];
}

interface Ingredient {
  id: string;
  name: string;
  unit: string;
  qty: number;
  min: number;
  price: number;
  expiry: string | null;
  halalCert: boolean;
}

interface Supplier {
  id: string;
  name: string;
  contact: string;
  halalCert: boolean;
  certExpiry: string;
  score: number;
  leadDays: number;
  prices: Record<string, number>;
}

interface PoItem {
  ingredientId: string;
  name: string;
  qty: number;
  receivedQty: number;
  unit: string;
  price: number;
}

interface PurchaseOrder {
  id: string;
  code: string;
  supplierId: string;
  items: PoItem[];
  status: PoStatus;
  note: string;
  createdBy: string;
  createdAt: string;
  approvedBy?: string;
  invoice?: string | null;
  approvalLevel?: number;
  receivedAt?: string | null;
}

interface WasteRow {
  id: string;
  ingredientId: string;
  name: string;
  qty: number;
  unit: string;
  reason: string;
  cost: number;
  at: string;
  by: string;
}

interface TransferRow {
  id: string;
  ingredientId: string;
  name: string;
  qty: number;
  unit: string;
  from: string;
  to: string;
  status: 'pending' | 'approved' | 'rejected';
  at: string;
}

interface Movement {
  id: string;
  ingredientId: string;
  name: string;
  qty: number;
  type: 'in' | 'out' | 'adjust' | 'waste' | 'transfer' | 'sale';
  reason: string;
  at: string;
}

interface CashMovement {
  id: string;
  type: 'sale' | 'in' | 'out' | 'refund' | 'tip';
  label: string;
  amount: number;
  method: string;
  at: string;
  ref?: string;
}

interface CashSession {
  id: string;
  openedAt: string;
  openedBy: string;
  float: number;
  status: 'open' | 'closed';
  counted: number | null;
  closedAt: string | null;
  note: string | null;
  movements: CashMovement[];
}

interface Approval {
  id: string;
  type: 'po' | 'discount' | 'void' | 'refund' | 'transfer' | 'leave' | 'swap' | 'campaign';
  title: string;
  detail: string;
  amount: number | null;
  requestedBy: string;
  at: string;
  status: 'pending' | 'approved' | 'rejected';
  decidedBy?: string;
  note?: string;
  signature?: string;
  ref?: string;
}

interface LogEntry {
  id: string;
  at: string;
  by: string;
  tag: string;
  text: string;
}

interface Announcement {
  id: string;
  at: string;
  by: string;
  title: string;
  body: string;
}

interface Asset {
  id: string;
  name: string;
  qty: number;
  condition: 'baik' | 'rusak' | 'hilang';
  note: string;
}

interface ChecklistItem {
  label: string;
  done: boolean;
}

interface Complaint {
  id: string;
  at: string;
  table: string;
  text: string;
  status: 'open' | 'resolved';
  resolution: string;
  slaMinutes: number;
}

interface ScheduleRow {
  id: string;
  employeeId: string;
  employeeName: string;
  role: StaffRole;
  date: string;
  shift: 'pagi' | 'siang' | 'malam';
  published: boolean;
}

interface Notification {
  id: string;
  at: string;
  title: string;
  body: string;
  read: boolean;
  scope: 'outlet' | 'hq';
}

interface SalesPoint {
  day: string;
  revenue: number;
  orders: number;
}

interface Reservation {
  id: string;
  name: string;
  phone: string;
  table: string | null;
  guests: number;
  at: string;
  source: 'walkin' | 'booking';
  status: 'waiting' | 'seated' | 'cancelled' | 'done';
  note: string;
}

interface TempLog {
  id: string;
  unit: string;
  temp: number;
  at: string;
  by: string;
  ok: boolean;
}

interface BatchRow {
  id: string;
  ingredientId: string;
  name: string;
  qty: number;
  unit: string;
  lot: string;
  expiry: string;
  at: string;
  poCode: string;
}

interface MenuSale {
  id: string;
  menuId: string;
  name: string;
  qty: number;
  revenue: number;
  cost: number;
  table: string;
  waiter: string;
  guests: number;
  method: string;
  tip: number;
  hour: number;
  at: string;
}

interface StaffReview {
  id: string;
  employeeId: string;
  employeeName: string;
  period: string;
  score: number;
  note: string;
  incentive: number;
  by: string;
  at: string;
}

interface OutletState {
  code: string;
  tables: RestaurantTable[];
  pos: PosOrder[];
  tickets: Ticket[];
  soldOut: string[];
  handover: string;
  prep: ChecklistItem[];
  ingredients: Ingredient[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  waste: WasteRow[];
  transfers: TransferRow[];
  movements: Movement[];
  budget: { monthly: number; used: number };
  cash: CashSession;
  cashHistory: CashSession[];
  approvals: Approval[];
  logbook: LogEntry[];
  announcements: Announcement[];
  assets: Asset[];
  checklist: { opening: ChecklistItem[]; closing: ChecklistItem[] };
  complaints: Complaint[];
  schedule: ScheduleRow[];
  staff: StaffMember[];
  sales: SalesPoint[];
  notifications: Notification[];
  reservations: Reservation[];
  tempLogs: TempLog[];
  batches: BatchRow[];
  menuSales: MenuSale[];
  reviews: StaffReview[];
  target: { daily: number; monthly: number; updatedAt: string };
}

interface Applicant {
  id: string;
  name: string;
  role: string;
  outletCode: string;
  stage: 'applied' | 'screening' | 'interview' | 'offering' | 'onboarding' | 'hired' | 'rejected';
  appliedAt: string;
  cv: boolean;
}

interface JobPosting {
  id: string;
  title: string;
  outletCode: string;
  quota: number;
  applicants: number;
  active: boolean;
  postedAt: string;
}

interface Interview {
  id: string;
  applicantId: string;
  applicantName: string;
  at: string;
  mode: 'online' | 'onsite';
  interviewer: string;
}

interface Training {
  id: string;
  name: string;
  category: string;
  attendees: number;
  done: boolean;
}

interface Contract {
  id: string;
  employeeId: string;
  employeeName: string;
  outletCode: string;
  until: string;
  status: 'active' | 'expiring';
  doc?: string | null;
}

interface WarningLetter {
  id: string;
  employeeId: string;
  employeeName: string;
  type: string;
  note: string;
  at: string;
}

interface Payslip {
  id: string;
  employeeId: string;
  employeeName: string;
  outletCode: string;
  period: string;
  base: number;
  allowance: number;
  overtime: number;
  bonus: number;
  deduction: number;
  net: number;
  status: 'draft' | 'final';
  pph21?: number;
  bpjs?: number;
  sentAt?: string | null;
}

interface Campaign {
  id: string;
  name: string;
  channel: string;
  segment: string;
  status: 'draft' | 'running' | 'done' | 'archived';
  reach: number;
  redemption: number;
  spend: number;
  budget: number;
  from: string;
  to: string;
  variants: { key: string; ctr: number }[];
  abWinner: string | null;
}

interface PromoCode {
  id: string;
  code: string;
  type: 'percent' | 'amount' | 'b1g1' | 'bundle';
  value: number;
  target: string;
  quota: number;
  used: number;
  active: boolean;
  until: string;
}

interface ContentBlock {
  id: string;
  key: string;
  label: string;
  value: string;
  published: boolean;
}

interface ReviewRow {
  id: string;
  outletCode: string;
  name: string;
  rating: number;
  text: string;
  at: string;
  status: 'pending' | 'approved' | 'hidden';
  reply: string | null;
  photos: boolean;
}

interface Segment {
  id: string;
  name: string;
  members: number;
  rule: string;
}

interface EventRow {
  id: string;
  title: string;
  outletCode: string;
  date: string;
  quota: number;
  booked: number;
}

interface CalendarRow {
  id: string;
  date: string;
  title: string;
  channel: string;
}

interface FunnelRow {
  step: string;
  value: number;
}

interface GrowthRow {
  month: string;
  members: number;
  churn: number;
}

interface CohortRow {
  cohort: string;
  size: number;
  m1: number;
  m2: number;
  m3: number;
}

interface AuditRow {
  id: string;
  at: string;
  actor: string;
  action: string;
  scope: string;
}

interface OwnerAlert {
  id: string;
  level: 'critical' | 'warning' | 'info';
  title: string;
  body: string;
  ack: boolean;
}

interface DeviceSession {
  id: string;
  actor: string;
  device: string;
  city: string;
  at: string;
}

interface CommentRow {
  id: string;
  by: string;
  text: string;
  at: string;
}

interface KpiRow {
  code: string;
  name: string;
  city: string;
  revenue: number;
  orders: number;
  active: number;
  rating: number;
  manager: string;
  delta: number;
}

interface CentralState {
  masterMenu: { id: string; name: string; category: string; price: number; active: boolean; popular: boolean }[];
  outletSettings: { code: string; name: string; open: string; close: string; active: boolean }[];
  kpis: KpiRow[];
  trend: SalesPoint[];
  alerts: OwnerAlert[];
  audit: AuditRow[];
  sessions: DeviceSession[];
  bookmarks: { id: string; label: string }[];
  comments: CommentRow[];
  broadcast: Announcement[];
  config: { tax: number; service: number; pointsPer: number; promoMax: number };
  kpiApprovals: { id: string; title: string; amount: number; signed: boolean }[];
  rbac: { role: string; modules: string[] }[];
  /** Versi data izin. Naik saat format modul berubah. */
  rbacVersion?: number;
  kpiTargets: { code: string; revenue: number; orders: number }[];
  employees: StaffMember[];
  applicants: Applicant[];
  jobs: JobPosting[];
  interviews: Interview[];
  trainings: Training[];
  contracts: Contract[];
  warnings: WarningLetter[];
  payslips: Payslip[];
  campaigns: Campaign[];
  promos: PromoCode[];
  content: ContentBlock[];
  reviews: ReviewRow[];
  segments: Segment[];
  events: EventRow[];
  calendar: CalendarRow[];
  funnel: FunnelRow[];
  growth: GrowthRow[];
  cohort: CohortRow[];
  referrals: { id: string; name: string; invites: number; converted: number; active: boolean }[];
  flash: { title: string; until: string; active: boolean };
  budget: { total: number; spent: number };
}

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const uid = () => Math.random().toString(36).slice(2, 9);
const iso = () => new Date().toISOString();

/** Pemakaian bahan menurut resep, pembanding opname (teori vs aktual). */
function menuSalesTheory(sales: MenuSale[], code: string, ingredientId: string) {
  let total = 0;
  for (const row of sales) {
    for (const line of recipeFor(code, row.menuId) ?? []) {
      if (line.ingredientId === ingredientId) total += line.qty * row.qty;
    }
  }
  return total;
}
const day = (offset = 0) => new Date(Date.now() - offset * 86_400_000).toISOString().slice(0, 10);
const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)]!;
const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback);
const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const bool = (v: unknown, fallback = false) => (typeof v === 'boolean' ? v : fallback);
const list = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

const NAMES = [
  'Budi Santoso', 'Siti Rahayu', 'Andi Pratama', 'Dewi Lestari', 'Rizky Hidayat', 'Nur Aisyah', 'Agus Setiawan', 'Putri Maharani',
  'Hendra Wijaya', 'Maya Anggraini', 'Fajar Nugroho', 'Intan Permata', 'Yusuf Maulana', 'Rina Wulandari', 'Bayu Saputra', 'Sari Puspita',
  'Dimas Kurniawan', 'Anisa Fitri', 'Eko Susanto', 'Lina Marlina', 'Arif Rahman', 'Wulan Sari', 'Teguh Prasetyo', 'Fitri Handayani',
  'Iwan Setiadi', 'Ratna Dewi', 'Rudi Hartono', 'Mega Utami', 'Asep Saepudin', 'Nadia Safira', 'Hasan Basri', 'Citra Kirana',
  'Joko Widodo', 'Ayu Lestari', 'Rahmat Hidayat', 'Melati Kusuma', 'Bagus Permana', 'Sinta Amelia', 'Doni Firmansyah', 'Indah Pertiwi'
];

const MENU_STATION: Record<string, string> = {
  appetizer: 'Fryer',
  soup: 'Grill',
  salad: 'Sushi',
  sashimi: 'Sushi',
  nigiri: 'Sushi',
  gunkan: 'Sushi',
  bomb: 'Sushi',
  taco: 'Sushi',
  temaki: 'Sushi',
  rice: 'Sushi'
};

const OUTLET_SHORT = (code: string) => code.replace('KZ-', '').slice(0, 6);

@Injectable()
export class OpsService {
  private readonly outletStates = new Map<string, OutletState>();
  private readonly central: CentralState;

  private persistedEmployees: StaffMember[];

  constructor(
    private readonly auth: AuthService,
    private readonly orders: OrdersService,
    private readonly bridge: OutletBridge
  ) {
    this.persistedEmployees = readStore<{ employees: StaffMember[] }>('staff-accounts', { employees: [] }).employees;
    this.central = this.seedCentral();
    this.hydrateCentral();
    this.bridge.onOrderPaid = (order) => this.ingestOnlineOrder(order);
  }

  /** Muat data portal pusat (approval KPI, audit, kandidat, kampanye) dari file. */
  private hydrateCentral() {
    const saved = readStore<Partial<CentralState>>('central', {});
    const legacyRbac = !saved.rbacVersion;
    const keys = Object.keys(saved) as (keyof CentralState)[];
    for (const key of keys) {
      if (saved[key] !== undefined) (this.central as unknown as Record<string, unknown>)[key] = saved[key];
    }
    if (keys.length) console.log(`[kizuna:data] Pusat dimuat: ${keys.length} bagian tersimpan.`);

    // Data lama menyimpan nama modul bebas. Ubah ke key dan lengkapi peran yang belum punya baris.
    const savedRows = (this.central.rbac ?? []) as RbacRow[];
    const rows: RbacRow[] = Object.entries(RBAC_DEFAULT).map(([role, modules]) => {
      const saved = savedRows.find((row) => row.role === role);
      const keys = saved ? normalizeModules(saved.modules) : [...modules];
      // Data lama belum memuat modul yang dulu diizinkan lewat kode. Gabungkan sekali saat migrasi.
      const merged = legacyRbac ? [...new Set([...keys, ...modules])] : keys;
      return { role, modules: merged };
    });
    for (const row of savedRows) {
      if (!rows.some((item) => item.role === row.role)) rows.push({ role: row.role, modules: normalizeModules(row.modules) });
    }
    this.central.rbac = rows;
    this.central.rbacVersion = 2;
    if (legacyRbac) this.persistCentral();
  }

  /** Key modul RBAC milik satu peran, dipakai menu staf dan penjagaan aksi. */
  permissionKeys(role: string): string[] {
    return modulesForRole(role, this.central.rbac as RbacRow[]);
  }

  private persistCentral() {
    writeStore('central', this.central);
  }

  private savePersistedEmployees() {
    writeStore('staff-accounts', { employees: this.persistedEmployees });
  }

  /** Cari karyawan di data pusat, data HRD, atau staf outlet yang sudah dimuat. */
  private findEmployee(id: string): StaffMember | undefined {
    const key = id.toUpperCase();
    return (
      this.central.employees.find((item) => item.id.toUpperCase() === key) ??
      this.persistedEmployees.find((item) => item.id.toUpperCase() === key) ??
      [...this.outletStates.values()].flatMap((item) => item.staff).find((item) => item.id.toUpperCase() === key)
    );
  }

  /**
   * Potong stok bahan saat pesanan dibayar, memakai resep per menu.
   * Menu yang belum punya resep dilewati, lalu dicatat di log outlet dan log server.
   */
  private deductStock(state: OutletState, order: PosOrder) {
    const missing = new Set<string>();
    for (const line of order.lines) {
      const recipe = recipeFor(state.code, line.menuId);
      if (!recipe) {
        if (!missing.has(line.menuId)) {
          missing.add(line.menuId);
          const label = `${line.name} (${line.menuId})`;
          console.warn(`[kizuna:stok] Resep belum ada untuk ${label}. Stok tidak dipotong.`);
          state.logbook.unshift({
            id: uid(),
            at: iso(),
            by: 'sistem',
            tag: 'stok',
            text: `Resep belum ada untuk ${label}. Stok tidak dipotong.`
          });
        }
        continue;
      }

      const multiplier = line.qty * (line.portion === 'large' ? 1.3 : 1);
      for (const part of recipe) {
        const ingredient = state.ingredients.find((item) => item.id === part.ingredientId);
        if (!ingredient) continue;
        const used = Math.round(part.qty * multiplier * 100) / 100;
        ingredient.qty = Math.max(0, Math.round((ingredient.qty - used) * 100) / 100);
        state.movements.unshift({
          id: uid(),
          ingredientId: ingredient.id,
          name: ingredient.name,
          qty: -used,
          type: 'sale',
          reason: `Penjualan ${order.id}`,
          at: iso()
        });
      }
    }
  }

  /** Pesanan pelanggan yang sudah dibayar masuk ke papan outlet: POS dan tiket dapur. */
  private ingestOnlineOrder(payload: BridgeOrder) {
    const state = this.stateFor(payload.outletCode);
    if (state.pos.some((row) => row.id === payload.id)) return;

    const order: PosOrder = {
      id: payload.id,
      table: 'ONLINE',
      guests: 1,
      waiter: 'Pesanan online',
      openedAt: iso(),
      lines: [],
      status: 'open'
    };

    const tickets: Ticket[] = [];
    for (const line of payload.lines) {
      const menu = menus.find((item) => item.id === line.menuId);
      const station = MENU_STATION[menu?.cat ?? ''] ?? 'Grill';
      const posLine: PosLine = {
        id: uid(),
        menuId: line.menuId,
        name: line.name,
        unitPrice: line.price,
        qty: line.qty,
        guest: 1,
        portion: 'regular',
        spice: 'sedang',
        addons: [],
        note: `Online · ${payload.customerName}`,
        allergy: false,
        station,
        ready: false
      };
      order.lines.push(posLine);

      let ticket = tickets.find((row) => row.station === station);
      if (!ticket) {
        ticket = { id: uid(), orderId: payload.id, table: 'ONLINE', station, createdAt: iso(), status: 'queued', cook: null, items: [] };
        tickets.push(ticket);
      }
      ticket.items.push({ lineId: posLine.id, name: line.name, qty: line.qty, note: '', allergy: false, ready: false });
    }

    state.pos.unshift(order);
    state.tickets.unshift(...tickets);
    this.deductStock(state, order);
    this.notify(state, 'Pesanan online dibayar', `${payload.id} · ${payload.lines.length} item dari ${payload.customerName}`);
    state.logbook.unshift({ id: uid(), at: iso(), by: 'online', tag: 'online', text: `Pesanan online ${payload.id} masuk ke dapur` });
    this.persistOutlet(state);
  }

  /** Salinan pesanan POS yang sudah dibayar, agar masuk ke daftar pesanan dan laporan outlet. */
  /** Catat penjualan per menu untuk analitik, laporan per jam, dan HPP. */
  private recordMenuSales(state: OutletState, order: PosOrder, method: string) {
    const hour = new Date().getHours();
    for (const line of order.lines) {
      const costPerLine = (recipeFor(state.code, line.menuId) ?? []).reduce((sum, row) => {
        const ing = state.ingredients.find((item) => item.id === row.ingredientId);
        return sum + row.qty * (ing?.price ?? 0);
      }, 0);
      state.menuSales.push({
        id: `ms-${uid()}`,
        menuId: line.menuId,
        name: line.name,
        qty: line.qty,
        revenue: line.unitPrice * line.qty,
        cost: Math.round(costPerLine * line.qty),
        table: order.table,
        waiter: order.waiter,
        guests: order.guests,
        method,
        tip: order.tip ?? 0,
        hour,
        at: iso()
      });
    }
  }

  private recordPaidSale(order: PosOrder, user: SessionUser) {
    if (!order.lines.length) return;
    void this.orders
      .createPos(user, {
        table: order.table,
        lines: order.lines.map((line) => ({ id: line.menuId, qty: line.qty })),
        paymentMethod: order.paymentMethod ?? 'Tunai'
      })
      .then((created) => this.orders.updateStatus(created.id, 'paid'))
      .catch(() => undefined);
  }

  /* ----------------------------- seeding ----------------------------- */

  private codeFor(code: string) {
    return code.toUpperCase();
  }

  private stateFor(code: string): OutletState {
    const key = this.codeFor(code);
    const existing = this.outletStates.get(key);
    if (existing) return existing;
    const created = this.seedOutlet(key);
    this.hydrateOutlet(created);
    this.outletStates.set(key, created);
    return created;
  }

  /** Muat stok dan pesanan outlet dari file supaya tidak kembali ke angka awal. */
  private hydrateOutlet(state: OutletState) {
    const saved = readStore<{
      ingredients?: Ingredient[];
      movements?: Movement[];
      pos?: PosOrder[];
      tickets?: Ticket[];
      tables?: RestaurantTable[];
      cash?: CashSession;
      cashHistory?: CashSession[];
      approvals?: Approval[];
      schedule?: ScheduleRow[];
      reservations?: Reservation[];
      tempLogs?: TempLog[];
      batches?: BatchRow[];
      menuSales?: MenuSale[];
      reviews?: StaffReview[];
      target?: { daily: number; monthly: number; updatedAt: string };
      prep?: ChecklistItem[];
      handover?: string;
      soldOut?: string[];
    }>(`outlet-${state.code}`, {});
    if (Array.isArray(saved.ingredients) && saved.ingredients.length) state.ingredients = saved.ingredients;
    if (Array.isArray(saved.movements)) state.movements = saved.movements;
    if (Array.isArray(saved.pos)) state.pos = saved.pos;
    if (Array.isArray(saved.tickets)) state.tickets = saved.tickets;
    if (Array.isArray(saved.tables) && saved.tables.length) state.tables = saved.tables;
    if (saved.cash && typeof saved.cash === 'object') state.cash = saved.cash;
    if (Array.isArray(saved.cashHistory)) state.cashHistory = saved.cashHistory;
    if (Array.isArray(saved.approvals)) state.approvals = saved.approvals;
    if (Array.isArray(saved.schedule)) state.schedule = saved.schedule;
    if (Array.isArray(saved.reservations)) state.reservations = saved.reservations;
    if (Array.isArray(saved.tempLogs)) state.tempLogs = saved.tempLogs;
    if (Array.isArray(saved.batches)) state.batches = saved.batches;
    if (Array.isArray(saved.menuSales)) state.menuSales = saved.menuSales;
    if (Array.isArray(saved.reviews)) state.reviews = saved.reviews;
    if (saved.target && typeof saved.target === 'object') state.target = saved.target;
    if (Array.isArray(saved.prep) && saved.prep.length) state.prep = saved.prep;
    if (typeof saved.handover === 'string') state.handover = saved.handover;
    if (Array.isArray(saved.soldOut)) state.soldOut = saved.soldOut;
    if (Array.isArray(saved.ingredients) && saved.ingredients.length) {
      console.log(
        `[kizuna:data] Outlet ${state.code} dimuat: ${state.ingredients.length} bahan, ${state.pos.length} pesanan POS, ${state.movements.length} mutasi stok, ${state.approvals.length} approval, ${state.schedule.length} jadwal, kas ${state.cash.status}.`
      );
    }
  }

  private persistOutlet(state: OutletState) {
    writeStore(`outlet-${state.code}`, {
      ingredients: state.ingredients,
      movements: state.movements.slice(0, 400),
      pos: state.pos.slice(0, 200),
      tickets: state.tickets.slice(0, 200),
      tables: state.tables,
      cash: state.cash,
      cashHistory: state.cashHistory.slice(0, 60),
      approvals: state.approvals.slice(0, 200),
      schedule: state.schedule.slice(0, 400),
      reservations: state.reservations.slice(0, 120),
      tempLogs: state.tempLogs.slice(0, 120),
      batches: state.batches.slice(0, 300),
      menuSales: state.menuSales.slice(0, 600),
      reviews: state.reviews.slice(0, 120),
      target: state.target,
      prep: state.prep,
      handover: state.handover,
      soldOut: state.soldOut
    });
  }

  private seedOutlet(code: string): OutletState {
    const outlet = outlets.find((o) => o.code === code) ?? outlets[0]!;
    const short = OUTLET_SHORT(code);
    const tables: RestaurantTable[] = Array.from({ length: 20 }, (_, index) => {
      const number = index + 1;
      return {
        id: `T${number}`,
        label: `Meja ${number}`,
        zone: number <= 10 ? 'Lantai 1' : 'Lantai 2',
        seats: number % 5 === 0 ? 6 : number % 3 === 0 ? 2 : 4,
        status: number === 3 ? 'ordering' : number === 7 ? 'ready_pay' : number === 12 ? 'seated' : 'empty',
        since: number === 3 ? minutesAgo(18) : number === 7 ? minutesAgo(42) : number === 12 ? minutesAgo(6) : null,
        server: number === 3 ? 'Budi Santoso' : number === 7 ? 'Rizky Hidayat' : null
      };
    });

    const pos: PosOrder[] = [
      {
        id: `POS-${short}-1001`,
        table: 'T3',
        guests: 2,
        waiter: 'Budi Santoso',
        openedAt: minutesAgo(18),
        status: 'open',
        lines: [
          {
            id: uid(),
            menuId: menus[0]!.id,
            name: menus[0]!.name.id,
            unitPrice: menus[0]!.price,
            qty: 2,
            guest: 1,
            portion: 'regular',
            spice: 'sedang',
            addons: [{ name: 'Extra chashu', price: 15000 }],
            note: 'Tanpa daun bawang',
            allergy: false,
            station: 'Ramen',
            ready: false
          }
        ]
      },
      {
        id: `POS-${short}-1002`,
        table: 'T7',
        guests: 4,
        waiter: 'Rizky Hidayat',
        openedAt: minutesAgo(42),
        status: 'ready_pay',
        lines: [
          {
            id: uid(),
            menuId: menus[1]!.id,
            name: menus[1]!.name.id,
            unitPrice: menus[1]!.price,
            qty: 3,
            guest: 1,
            portion: 'regular',
            spice: 'mild',
            addons: [],
            note: '',
            allergy: true,
            station: MENU_STATION[menus[1]!.cat] ?? 'Grill',
            ready: true
          }
        ]
      }
    ];

    const tickets: Ticket[] = [
      {
        id: `TKT-${short}-01`,
        orderId: pos[1]!.id,
        table: 'T7',
        station: 'Sushi',
        createdAt: minutesAgo(28),
        status: 'ready',
        cook: 'Chef Haruto',
        items: [{ lineId: pos[1]!.lines[0]!.id, name: pos[1]!.lines[0]!.name, qty: 3, note: 'Alergi kacang', allergy: true, ready: true }]
      },
      {
        id: `TKT-${short}-02`,
        orderId: `POS-${short}-1003`,
        table: 'T12',
        station: 'Ramen',
        createdAt: minutesAgo(9),
        status: 'cooking',
        cook: 'Cook Andi',
        items: [{ lineId: 'seed-line-2', name: 'Kizuna Shoyu Ramen', qty: 2, note: 'Pedas level 2', allergy: false, ready: false }]
      }
    ];

    const ingredients: Ingredient[] = [
      { id: 'ing-rice', name: 'Beras Jepang', unit: 'kg', qty: 24, min: 8, price: 24000, expiry: null, halalCert: true },
      { id: 'ing-chicken', name: 'Ayam halal', unit: 'kg', qty: 6, min: 10, price: 45000, expiry: day(-3), halalCert: true },
      { id: 'ing-beef', name: 'Daging sapi', unit: 'kg', qty: 4, min: 5, price: 135000, expiry: day(-2), halalCert: true },
      { id: 'ing-nori', name: 'Nori', unit: 'pak', qty: 31, min: 6, price: 18000, expiry: null, halalCert: true },
      { id: 'ing-egg', name: 'Telur ayam', unit: 'kg', qty: 9, min: 4, price: 32000, expiry: day(-9), halalCert: true },
      { id: 'ing-miso', name: 'Pasta miso', unit: 'kg', qty: 2, min: 3, price: 62000, expiry: null, halalCert: true },
      { id: 'ing-oil', name: 'Minyak goreng', unit: 'L', qty: 15, min: 5, price: 21000, expiry: null, halalCert: true },
      { id: 'ing-matcha', name: 'Matcha powder', unit: 'kg', qty: 1, min: 2, price: 310000, expiry: day(-40), halalCert: true },
      { id: 'ing-salmon', name: 'Salmon halal', unit: 'kg', qty: 7, min: 4, price: 185000, expiry: day(-1), halalCert: true },
      { id: 'ing-cabbage', name: 'Kubis', unit: 'kg', qty: 12, min: 5, price: 12000, expiry: day(-4), halalCert: true }
    ];

    const suppliers: Supplier[] = [
      {
        id: 'sup-1',
        name: 'Halal Fresh Nusantara',
        contact: 'sales@halalfresh.id',
        halalCert: true,
        certExpiry: day(-210),
        score: 92,
        leadDays: 2,
        prices: { 'ing-chicken': 44000, 'ing-beef': 132000, 'ing-egg': 31000 }
      },
      {
        id: 'sup-2',
        name: 'Tokyo Pantry Supply',
        contact: 'order@tokyopantry.id',
        halalCert: true,
        certExpiry: day(-35),
        score: 78,
        leadDays: 4,
        prices: { 'ing-rice': 23500, 'ing-nori': 17500, 'ing-miso': 60000, 'ing-matcha': 300000 }
      },
      {
        id: 'sup-3',
        name: 'Dapur Sehat Jaya',
        contact: 'halo@dapursehat.id',
        halalCert: false,
        certExpiry: day(20),
        score: 61,
        leadDays: 1,
        prices: { 'ing-oil': 20500, 'ing-cabbage': 11500, 'ing-salmon': 180000 }
      }
    ];

    const purchaseOrders: PurchaseOrder[] = [
      {
        id: 'po-1',
        code: `PO-${short}-${day().replace(/-/g, '')}-01`,
        supplierId: 'sup-1',
        items: [
          { ingredientId: 'ing-chicken', name: 'Ayam halal', qty: 20, receivedQty: 0, unit: 'kg', price: 44000 },
          { ingredientId: 'ing-beef', name: 'Daging sapi', qty: 8, receivedQty: 0, unit: 'kg', price: 132000 }
        ],
        status: 'pending',
        note: 'Restock akhir pekan',
        createdBy: 'Inventory Outlet',
        createdAt: minutesAgo(120)
      },
      {
        id: 'po-2',
        code: `PO-${short}-${day(1).replace(/-/g, '')}-02`,
        supplierId: 'sup-2',
        items: [{ ingredientId: 'ing-rice', name: 'Beras Jepang', qty: 30, receivedQty: 30, unit: 'kg', price: 23500 }],
        status: 'received',
        note: 'Pengiriman rutin',
        createdBy: 'Inventory Outlet',
        createdAt: minutesAgo(2400),
        approvedBy: 'Manajer Outlet'
      },
      {
        id: 'po-3',
        code: `PO-${short}-${day(2).replace(/-/g, '')}-03`,
        supplierId: 'sup-2',
        items: [
          { ingredientId: 'ing-nori', name: 'Nori', qty: 12, receivedQty: 6, unit: 'pak', price: 17500 },
          { ingredientId: 'ing-miso', name: 'Pasta miso', qty: 4, receivedQty: 0, unit: 'kg', price: 60000 }
        ],
        status: 'partial',
        note: 'Nori dikirim sebagian',
        createdBy: 'Inventory Outlet',
        createdAt: minutesAgo(2880),
        approvedBy: 'Manajer Outlet'
      }
    ];

    const cash: CashSession = {
      id: `CASH-${short}-${day()}`,
      openedAt: minutesAgo(300),
      openedBy: 'Siti Rahayu',
      float: 500_000,
      status: 'open',
      counted: null,
      closedAt: null,
      note: null,
      movements: [
        { id: uid(), type: 'sale', label: 'Pesanan KZ-1002', amount: 356_500, method: 'QRIS', at: minutesAgo(70), ref: 'POS-1002' },
        { id: uid(), type: 'sale', label: 'Pesanan KZ-1005', amount: 189_000, method: 'Tunai', at: minutesAgo(140), ref: 'POS-1005' },
        { id: uid(), type: 'tip', label: 'Tip tim outlet', amount: 20_000, method: 'Tunai', at: minutesAgo(120) },
        { id: uid(), type: 'out', label: 'Pembelian es batu', amount: 15_000, method: 'Tunai', at: minutesAgo(90) }
      ]
    };

    const staff = this.seedStaff(code, short);

    return {
      code,
      tables,
      pos,
      tickets,
      soldOut: [],
      handover: '',
      prep: [
        { label: 'Kaldu shoyu 12 jam', done: true },
        { label: 'Chashu ayam 8 kg', done: true },
        { label: 'Potong nori 40 pak', done: false },
        { label: 'Saus tare batch pagi', done: false },
        { label: 'Cek suhu chiller', done: true }
      ],
      ingredients,
      suppliers,
      purchaseOrders,
      waste: [
        { id: uid(), ingredientId: 'ing-cabbage', name: 'Kubis', qty: 2.4, unit: 'kg', reason: 'Layu saat prep', cost: 28_800, at: minutesAgo(320), by: 'Chef Haruto' },
        { id: uid(), ingredientId: 'ing-egg', name: 'Telur ayam', qty: 1.2, unit: 'kg', reason: 'Pecah saat penerimaan', cost: 38_400, at: minutesAgo(1500), by: 'Inventory Outlet' }
      ],
      transfers: [
        { id: uid(), ingredientId: 'ing-rice', name: 'Beras Jepang', qty: 5, unit: 'kg', from: code, to: 'KZ-SC', status: 'pending', at: minutesAgo(60) }
      ],
      movements: [
        { id: uid(), ingredientId: 'ing-chicken', name: 'Ayam halal', qty: -2, type: 'sale', reason: 'Pemakaian resep', at: minutesAgo(30) },
        { id: uid(), ingredientId: 'ing-rice', name: 'Beras Jepang', qty: -1.5, type: 'sale', reason: 'Pemakaian resep', at: minutesAgo(45) },
        { id: uid(), ingredientId: 'ing-chicken', name: 'Ayam halal', qty: -2.4, type: 'waste', reason: 'Layu saat prep', at: minutesAgo(320) }
      ],
      budget: { monthly: 45_000_000, used: 27_900_000 },
      cash,
      cashHistory: [
        {
          id: `CASH-${short}-${day(1)}`,
          openedAt: `${day(1)}T08:00:00.000Z`,
          openedBy: 'Siti Rahayu',
          float: 500_000,
          status: 'closed',
          counted: 3_240_000,
          closedAt: `${day(1)}T22:30:00.000Z`,
          note: 'Selisih Rp 0',
          movements: []
        }
      ],
      approvals: [
        {
          id: `apr-${short}-1`,
          type: 'po',
          title: 'PO Ayam 20 kg + Sapi 8 kg',
          detail: `Pengajuan PO ${short} · Halal Fresh Nusantara`,
          amount: 1_936_000,
          requestedBy: 'Inventory Outlet',
          at: minutesAgo(120),
          status: 'pending'
        },
        {
          id: `apr-${short}-2`,
          type: 'discount',
          title: 'Diskon 15% untuk tamu korporat',
          detail: 'Meja 7 · 12 tamu · invoice korporat',
          amount: 240_000,
          requestedBy: 'Siti Rahayu',
          at: minutesAgo(35),
          status: 'pending'
        },
        {
          id: `apr-${short}-3`,
          type: 'void',
          title: 'Void item salah input',
          detail: 'Meja 3 · 1 ramen · sebelum dimasak',
          amount: 78_000,
          requestedBy: 'Budi Santoso',
          at: minutesAgo(25),
          status: 'pending'
        },
        {
          id: `apr-${short}-4`,
          type: 'transfer',
          title: 'Transfer beras 5 kg ke KZ-SC',
          detail: 'Stok outlet berlebih, permintaan outlet Senayan',
          amount: null,
          requestedBy: 'Inventory Outlet',
          at: minutesAgo(60),
          status: 'pending'
        }
      ],
      logbook: [
        { id: uid(), at: minutesAgo(60), by: 'Manajer Outlet', tag: 'shift', text: 'Briefing pagi: target 220 pesanan, promo matcha aktif.' },
        { id: uid(), at: minutesAgo(180), by: 'Chef Haruto', tag: 'dapur', text: 'Chiller 2 suhu 3°C, sudah dilaporkan ke teknisi.' },
        { id: uid(), at: minutesAgo(420), by: 'Siti Rahayu', tag: 'kasir', text: 'Setoran awal Rp 500.000, laci sudah dihitung ulang.' }
      ],
      announcements: [
        { id: uid(), at: minutesAgo(250), by: 'HRD', title: 'Pelatihan food safety', body: 'Sabtu 09.00 di outlet Grand Indonesia. Wajib untuk seluruh cook & steward.' },
        { id: uid(), at: minutesAgo(900), by: 'Marketing', title: 'Flash promo matcha', body: 'Matcha latte 50% pukul 14.00–16.00. Sampaikan ke tamu dine-in.' },
        { id: uid(), at: minutesAgo(1500), by: 'Manajer Outlet', title: 'Checklist closing', body: 'Closing 22.00–22.30, pastikan kas dan suhu chiller dicatat.' }
      ],
      assets: [
        { id: uid(), name: 'Tablet POS', qty: 4, condition: 'baik', note: '2 unit di kasir, 2 di lantai' },
        { id: uid(), name: 'Printer thermal', qty: 2, condition: 'baik', note: '' },
        { id: uid(), name: 'Seragam waiter', qty: 24, condition: 'baik', note: 'Ukuran M–XL' },
        { id: uid(), name: 'Peralatan ramen', qty: 6, condition: 'rusak', note: '1 panci penyok' }
      ],
      checklist: {
        opening: [
          { label: 'Suhu chiller & freezer dicatat', done: true },
          { label: 'Meja & kursi dibersihkan', done: true },
          { label: 'Kasir dibuka + float dihitung', done: true },
          { label: 'Briefing shift pagi', done: false }
        ],
        closing: [
          { label: 'Kas ditutup & dihitung', done: false },
          { label: 'Stok harian dicatat', done: false },
          { label: 'Dapur dibersihkan', done: false },
          { label: 'Laporan harian dikirim', done: false }
        ]
      },
      complaints: [
        { id: uid(), at: minutesAgo(210), table: 'Meja 5', text: 'Ramen datang kurang hangat.', status: 'resolved', resolution: 'Diganti baru, tamu puas.', slaMinutes: 18 },
        { id: uid(), at: minutesAgo(40), table: 'Meja 12', text: 'Menunggu bill lebih dari 10 menit.', status: 'open', resolution: '', slaMinutes: 0 }
      ],
      schedule: this.seedSchedule(staff, code),
      staff,
      sales: Array.from({ length: 14 }, (_, index) => ({
        day: day(13 - index),
        revenue: 26_000_000 + Math.round(Math.random() * 18_000_000),
        orders: 190 + Math.round(Math.random() * 150)
      })),
      notifications: [
        { id: uid(), at: minutesAgo(9), title: 'Tiket baru di Ramen', body: 'Meja 12 menunggu 2 ramen.', read: false, scope: 'outlet' },
        { id: uid(), at: minutesAgo(38), title: 'Approval menunggu', body: 'Diskon 15% meja 7 butuh persetujuan manajer.', read: false, scope: 'outlet' },
        { id: uid(), at: minutesAgo(80), title: 'Stok ayam di bawah minimum', body: 'Sisa 6 kg dari minimum 10 kg.', read: true, scope: 'outlet' }
      ],
      reservations: [
        { id: `resv-${uid()}`, name: 'Andi Wijaya', phone: '081234567890', table: 'T5', guests: 4, at: new Date(Date.now() + 90 * 60_000).toISOString(), source: 'booking', status: 'waiting', note: 'Ulang tahun, minta kursi bayi.' },
        { id: `resv-${uid()}`, name: 'Sari Putri', phone: '081298765432', table: null, guests: 2, at: new Date(Date.now() + 20 * 60_000).toISOString(), source: 'walkin', status: 'waiting', note: '' }
      ],
      tempLogs: [
        { id: uid(), unit: 'Chiller 1', temp: 3.5, at: minutesAgo(120), by: 'Dapur', ok: true },
        { id: uid(), unit: 'Freezer 2', temp: -16.5, at: minutesAgo(120), by: 'Dapur', ok: true }
      ],
      batches: [
        { id: `bat-${uid()}`, ingredientId: 'ing-rice', name: 'Beras Jepang', qty: 12, unit: 'kg', lot: 'LOT-2601', expiry: day(-40), at: day(3), poCode: 'PO-DEMO' },
        { id: `bat-${uid()}`, ingredientId: 'ing-salmon', name: 'Salmon', qty: 6, unit: 'kg', lot: 'LOT-2602', expiry: day(-5), at: day(1), poCode: 'PO-DEMO' }
      ],
      menuSales: menus.slice(0, 6).flatMap((menu, index) => [
        { id: `ms-${uid()}`, menuId: menu.id, name: menu.name.id, qty: 9 + index * 2, revenue: menu.price * (9 + index * 2), cost: Math.round(menu.price * 0.38) * (9 + index * 2), table: `T${index + 1}`, waiter: NAMES[index % NAMES.length]!, guests: 2, method: 'Tunai', tip: index % 2 === 0 ? 20_000 : 0, hour: 12 + index, at: minutesAgo(60 + index * 25) }
      ]),
      reviews: [
        { id: `rev-${uid()}`, employeeId: staff[0]?.id ?? 'KZ-GI-WTR01', employeeName: staff[0]?.name ?? 'Budi Santoso', period: day().slice(0, 7), score: 88, note: 'Cepat tanggap dan ramah ke tamu.', incentive: 300_000, by: 'Manajer', at: minutesAgo(600) },
        { id: `rev-${uid()}`, employeeId: staff[1]?.id ?? 'KZ-GI-WTR02', employeeName: staff[1]?.name ?? 'Rizky Hidayat', period: day().slice(0, 7), score: 76, note: 'Perlu tingkatkan kecepatan antar pesanan.', incentive: 120_000, by: 'Manajer', at: minutesAgo(600) }
      ],
      target: { daily: 35_000_000, monthly: 900_000_000, updatedAt: day() }
    };
  }

  private seedStaff(code: string, short: string): StaffMember[] {
    const rows: StaffMember[] = [];
    let index = 0;
    for (const group of OUTLET_STAFF_GROUPS) {
      for (let i = 1; i <= group.count; i += 1) {
        rows.push({
          id: `KZ-${short}-${group.prefix}${String(i).padStart(2, '0')}`,
          name: NAMES[index % NAMES.length]!,
          jabatan: group.jabatan,
          role: group.role,
          outletCode: code,
          status: 'active',
          joinedAt: day(200 + index * 7),
          phone: `08${String(1200000000 + index * 137).slice(0, 10)}`,
          shift: ['pagi', 'siang', 'malam'][index % 3]!,
          baseSalary: group.jabatan === 'Manajer' ? 9_500_000 : group.jabatan === 'Chef' ? 8_000_000 : 4_500_000 + (index % 5) * 200_000
        });
        index += 1;
      }
    }
    return rows;
  }

  private seedSchedule(staff: StaffMember[], code: string): ScheduleRow[] {
    const monday = new Date();
    const offset = (monday.getDay() + 6) % 7;
    monday.setDate(monday.getDate() - offset);
    const shifts: ('pagi' | 'siang' | 'malam')[] = ['pagi', 'siang', 'malam'];
    const rows: ScheduleRow[] = [];
    for (const person of staff) {
      for (let d = 0; d < 6; d += 1) {
        if ((staff.indexOf(person) + d) % 7 === 6) continue;
        const date = new Date(monday);
        date.setDate(monday.getDate() + d);
        rows.push({
          id: `${code}-${person.id}-${d}`,
          employeeId: person.id,
          employeeName: person.name,
          role: person.role,
          date: date.toISOString().slice(0, 10),
          shift: shifts[(staff.indexOf(person) + d) % 3]!,
          published: d < 5
        });
      }
    }
    return rows;
  }

  private seedCentral(): CentralState {
    const kpis: KpiRow[] = outlets.map((outlet, index) => {
      const revenue = 22_000_000 + (index % 7) * 3_100_000 + Math.round(Math.random() * 9_000_000);
      return {
        code: outlet.code,
        name: outlet.name,
        city: outlet.city,
        revenue,
        orders: Math.round(revenue / 135_000),
        active: 2 + (index % 9),
        rating: Number((4.5 + (index % 5) * 0.1).toFixed(1)),
        manager: NAMES[(index + 6) % NAMES.length]!,
        delta: Number((Math.random() * 22 - 8).toFixed(1))
      };
    });

    const seeded = kpis.flatMap((kpi) => this.stateFor(kpi.code).staff.map((person) => ({ ...person })));
    const known = new Set(seeded.map((person) => person.id));
    const employees = [...this.persistedEmployees.filter((person) => !known.has(person.id)), ...seeded];
    const applicants: Applicant[] = NAMES.slice(0, 10).map((name, index) => ({
      id: `app-${index + 1}`,
      name,
      role: ['Waiter', 'Kasir', 'Cook', 'Inventory', 'Steward'][index % 5]!,
      outletCode: outlets[index % outlets.length]!.code,
      stage: (['applied', 'screening', 'interview', 'offering', 'onboarding', 'hired'] as const)[index % 6]!,
      appliedAt: day(index * 2),
      cv: index % 3 !== 0
    }));

    const payslips: Payslip[] = employees.slice(0, 24).map((person, index) => {
      const allowance = 450_000 + (index % 4) * 150_000;
      const overtime = (index % 3) * 220_000;
      const bonus = index % 5 === 0 ? 500_000 : 0;
      const deduction = 180_000 + (index % 3) * 45_000;
      return {
        id: `slip-${index + 1}`,
        employeeId: person.id,
        employeeName: person.name,
        outletCode: person.outletCode,
        period: day().slice(0, 7),
        base: person.baseSalary,
        allowance,
        overtime,
        bonus,
        deduction,
        net: person.baseSalary + allowance + overtime + bonus - deduction,
        status: 'draft'
      };
    });

    return {
      masterMenu: menus.map((menu) => ({ id: menu.id, name: menu.name.id, category: menu.cat, price: menu.price, active: true, popular: menu.popular })),
      outletSettings: outlets.map((outlet) => ({ code: outlet.code, name: outlet.name, open: '10:00', close: '22:00', active: true })),
      kpis,
      trend: Array.from({ length: 30 }, (_, index) => ({
        day: day(29 - index),
        revenue: 320_000_000 + Math.round(Math.random() * 90_000_000),
        orders: 2100 + Math.round(Math.random() * 800)
      })),
      alerts: [
        { id: 'al-1', level: 'critical', title: 'Stok ayam kritis di 3 outlet', body: 'KZ-GI, KZ-SC, KZ-BX di bawah minimum 10 kg.', ack: false },
        { id: 'al-2', level: 'warning', title: 'Penjualan KZ-MKG turun 31%', body: 'Dibanding rata-rata 7 hari terakhir.', ack: false },
        { id: 'al-3', level: 'warning', title: 'Sertifikat halal supplier akan habis', body: 'Tokyo Pantry Supply: 35 hari lagi.', ack: false },
        { id: 'al-4', level: 'info', title: 'PO besar menunggu persetujuan', body: 'KZ-PP mengajukan PO Rp 12,4 juta.', ack: true }
      ],
      audit: NAMES.slice(0, 12).map((name, index) => ({
        id: `aud-${index + 1}`,
        at: minutesAgo(index * 37 + 12),
        actor: index % 3 === 0 ? 'Owner' : name,
        action: ['Harga menu diubah', 'PO disetujui', 'Void transaksi', 'Login berhasil', 'Jadwal dipublikasikan'][index % 5]!,
        scope: outlets[index % outlets.length]!.code
      })),
      sessions: [
        { id: 'sess-1', actor: 'Owner', device: 'Chrome · Windows', city: 'Jakarta', at: minutesAgo(4) },
        { id: 'sess-2', actor: 'Manajer KZ-GI', device: 'Safari · iPad', city: 'Jakarta', at: minutesAgo(55) },
        { id: 'sess-3', actor: 'HRD', device: 'Chrome · macOS', city: 'Jakarta', at: minutesAgo(180) },
        { id: 'sess-4', actor: 'Marketing', device: 'Edge · Windows', city: 'Bandung', at: minutesAgo(420) }
      ],
      bookmarks: [
        { id: 'bm-1', label: 'Omzet 30 hari' },
        { id: 'bm-2', label: 'Outlet di bawah target' }
      ],
      comments: [
        { id: 'cm-1', by: 'Owner', text: 'KZ-MKG perlu audit menu akhir pekan.', at: minutesAgo(300) },
        { id: 'cm-2', by: 'Manajer KZ-GI', text: 'Target bulan ini tercapai 87%.', at: minutesAgo(900) }
      ],
      broadcast: [
        { id: 'bc-1', at: minutesAgo(700), by: 'Owner', title: 'Target kuartal', body: 'Fokus margin minuman dan retensi member Kazoku.' }
      ],
      config: { tax: 10, service: 5, pointsPer: 10_000, promoMax: 50_000 },
      kpiApprovals: [
        { id: 'kpi-apr-1', title: 'Ekspansi outlet KZ-BSD', amount: 1_250_000_000, signed: false },
        { id: 'kpi-apr-2', title: 'Anggaran kampanye Q4', amount: 75_000_000, signed: false }
      ],
      kpiTargets: kpis.map((kpi) => ({ code: kpi.code, revenue: Math.round(kpi.revenue * 1.1), orders: Math.round(kpi.orders * 1.05) })),
      rbac: Object.entries(RBAC_DEFAULT).map(([role, modules]) => ({ role, modules: [...modules] })),
      employees,
      applicants,
      jobs: [
        { id: 'job-1', title: 'Waiter', outletCode: 'KZ-GI', quota: 4, applicants: 9, active: true, postedAt: day(6) },
        { id: 'job-2', title: 'Cook', outletCode: 'KZ-SC', quota: 2, applicants: 5, active: true, postedAt: day(9) },
        { id: 'job-3', title: 'Kasir', outletCode: 'KZ-PP', quota: 2, applicants: 3, active: false, postedAt: day(20) }
      ],
      interviews: [
        { id: 'int-1', applicantId: 'app-3', applicantName: NAMES[2]!, at: `${day(-1)}T10:00:00.000Z`, mode: 'onsite', interviewer: 'HRD' },
        { id: 'int-2', applicantId: 'app-4', applicantName: NAMES[3]!, at: `${day(-2)}T14:00:00.000Z`, mode: 'online', interviewer: 'Manajer KZ-SC' }
      ],
      trainings: [
        { id: 'tr-1', name: 'Food safety', category: 'wajib', attendees: 35, done: true },
        { id: 'tr-2', name: 'Halal awareness', category: 'wajib', attendees: 35, done: true },
        { id: 'tr-3', name: 'Hospitality 101', category: 'layanan', attendees: 28, done: false },
        { id: 'tr-4', name: 'POS & kasir', category: 'operasional', attendees: 15, done: false }
      ],
      contracts: employees.slice(0, 6).map((person, index) => ({
        id: `ctr-${index + 1}`,
        employeeId: person.id,
        employeeName: person.name,
        outletCode: person.outletCode,
        until: day(-(index === 0 ? 20 : 200 + index * 30)),
        status: index === 0 ? 'expiring' : 'active'
      })),
      warnings: [
        { id: 'warn-1', employeeId: employees[4]?.id ?? 'KZ-GI-WTR02', employeeName: employees[4]?.name ?? 'Andi Pratama', type: 'SP1', note: 'Terlambat 3 kali dalam 2 minggu', at: day(4) },
        { id: 'warn-2', employeeId: employees[7]?.id ?? 'KZ-GI-WTR05', employeeName: employees[7]?.name ?? 'Dewi Lestari', type: 'Teguran', note: 'Tidak memakai APD saat prep', at: day(11) }
      ],
      payslips,
      campaigns: [
        { id: 'cmp-1', name: 'Ramadhan Berkah', channel: 'Beranda + Email + Push', segment: 'Semua member', status: 'done', reach: 42_000, redemption: 3_240, spend: 12_500_000, budget: 15_000_000, from: day(40), to: day(10), variants: [{ key: 'A', ctr: 4.2 }, { key: 'B', ctr: 5.1 }], abWinner: 'B' },
        { id: 'cmp-2', name: 'Matcha Hour', channel: 'Push + Beranda', segment: 'Nakama & Kazoku', status: 'running', reach: 18_400, redemption: 1_120, spend: 4_200_000, budget: 6_000_000, from: day(4), to: day(-10), variants: [{ key: 'A', ctr: 3.8 }, { key: 'B', ctr: 4.4 }], abWinner: null },
        { id: 'cmp-3', name: 'Ajak Teman', channel: 'Email', segment: 'Member aktif 90 hari', status: 'running', reach: 9_800, redemption: 640, spend: 1_800_000, budget: 3_000_000, from: day(8), to: day(-20), variants: [{ key: 'A', ctr: 2.6 }], abWinner: null },
        { id: 'cmp-4', name: 'Korporat Q4', channel: 'Email + Sales kit', segment: 'B2B', status: 'draft', reach: 0, redemption: 0, spend: 0, budget: 10_000_000, from: day(-5), to: day(-35), variants: [], abWinner: null }
      ],
      promos: [
        { id: 'pr-1', code: 'KIZUNA10', type: 'percent', value: 10, target: 'Semua outlet', quota: 5_000, used: 1_284, active: true, until: day(-40) },
        { id: 'pr-2', code: 'MATCHA50', type: 'percent', value: 50, target: 'Menu matcha latte', quota: 1_000, used: 780, active: true, until: day(-7) },
        { id: 'pr-3', code: 'GYOZA-B1G1', type: 'b1g1', value: 0, target: 'Gyoza', quota: 2_000, used: 420, active: false, until: day(-30) },
        { id: 'pr-4', code: 'KAZOKU25', type: 'amount', value: 25_000, target: 'Tier Kazoku', quota: 3_000, used: 210, active: true, until: day(-60) }
      ],
      content: [
        { id: 'ct-1', key: 'hero.title', label: 'Judul hero beranda', value: 'Setiap mangkuk adalah ikatan.', published: true },
        { id: 'ct-2', key: 'hero.lead', label: 'Deskripsi hero', value: 'Ramen halal, sushi, dan donburi yang dibuat saat dipesan.', published: true },
        { id: 'ct-3', key: 'promo.banner', label: 'Banner promo beranda', value: 'Matcha Hour 14.00–16.00 · diskon 50%', published: true },
        { id: 'ct-4', key: 'chef.story', label: 'Cerita chef bulan ini', value: 'Chef Haruto: 18 tahun menekuni shoyu ramen.', published: false }
      ],
      reviews: [
        { id: 'rv-1', outletCode: 'KZ-GI', name: 'Dinda', rating: 5, text: 'Ramennya hangat, pelayanan cepat.', at: minutesAgo(120), status: 'pending', reply: null, photos: true },
        { id: 'rv-2', outletCode: 'KZ-SC', name: 'Rangga', rating: 3, text: 'Sushi enak tapi menunggu agak lama.', at: minutesAgo(320), status: 'approved', reply: null, photos: false },
        { id: 'rv-3', outletCode: 'KZ-PP', name: 'Maya', rating: 5, text: 'Tempatnya nyaman untuk makan bersama.', at: minutesAgo(700), status: 'approved', reply: 'Terima kasih, Maya!', photos: true },
        { id: 'rv-4', outletCode: 'KZ-MKG', name: 'Fajar', rating: 2, text: 'Pesanan salah dua kali.', at: minutesAgo(900), status: 'pending', reply: null, photos: false }
      ],
      segments: [
        { id: 'seg-1', name: 'Semua member', members: 48_200, rule: 'Semua akun Kizuna Circle' },
        { id: 'seg-2', name: 'Nakama & Kazoku', members: 12_400, rule: 'Poin ≥ 1.000' },
        { id: 'seg-3', name: 'Member aktif 90 hari', members: 21_800, rule: 'Transaksi ≤ 90 hari' },
        { id: 'seg-4', name: 'Tidur 180 hari', members: 6_400, rule: 'Tidak transaksi ≥ 180 hari' }
      ],
      events: [
        { id: 'ev-1', title: 'Demo masak Chef Haruto', outletCode: 'KZ-GI', date: day(-7), quota: 40, booked: 32 },
        { id: 'ev-2', title: 'Kizuna Kids Workshop', outletCode: 'KZ-SC', date: day(-14), quota: 30, booked: 18 }
      ],
      calendar: [
        { id: 'cal-1', date: day(-2), title: 'Posting menu baru', channel: 'Instagram' },
        { id: 'cal-2', date: day(-5), title: 'Blast email member', channel: 'Email' },
        { id: 'cal-3', date: day(-9), title: 'Flash promo matcha', channel: 'Push' }
      ],
      funnel: [
        { step: 'Kunjungan', value: 124_000 },
        { step: 'Lihat menu', value: 82_000 },
        { step: 'Tambah keranjang', value: 31_400 },
        { step: 'Checkout', value: 9_800 },
        { step: 'Bayar', value: 7_200 }
      ],
      growth: Array.from({ length: 6 }, (_, index) => ({
        month: new Date(Date.now() - (5 - index) * 30 * 86_400_000).toISOString().slice(0, 7),
        members: 38_000 + index * 2_100,
        churn: 3.2 - index * 0.2
      })),
      cohort: [
        { cohort: '2026-06', size: 4_200, m1: 62, m2: 48, m3: 39 },
        { cohort: '2026-07', size: 4_800, m1: 66, m2: 51, m3: 41 },
        { cohort: '2026-08', size: 5_100, m1: 64, m2: 50, m3: 0 },
        { cohort: '2026-09', size: 5_600, m1: 68, m2: 0, m3: 0 }
      ],
      referrals: [
        { id: 'ref-1', name: 'Ajak Teman', invites: 1_820, converted: 640, active: true },
        { id: 'ref-2', name: 'Keluarga Kizuna', invites: 420, converted: 210, active: false }
      ],
      flash: { title: 'Matcha latte 50% · 14.00–16.00', until: `${day()}T16:00:00.000Z`, active: true },
      budget: { total: 75_000_000, spent: 46_500_000 }
    };
  }

  /* --------------------------- board access --------------------------- */

  private firstOutlet(code?: string) {
    return code ?? outlets[0]!.code;
  }

  board(code: string) {
    const state = this.stateFor(code);
    const outlet = outlets.find((o) => o.code === state.code)!;
    const totals = this.cashTotals(state);
    const sales = state.menuSales;
    const revenue = sales.reduce((sum, row) => sum + row.revenue, 0);
    const cogs = sales.reduce((sum, row) => sum + row.cost, 0);
    const wasteCost = state.waste.reduce((sum, row) => sum + row.cost, 0);
    const tips = sales.reduce((sum, row) => sum + row.tip, 0);
    const taxRate = this.central.config.tax;
    const serviceRate = this.central.config.service;
    const tax = Math.round((revenue * taxRate) / (100 + taxRate));
    const service = Math.round((revenue * serviceRate) / (100 + serviceRate));
    const menuAnalytics = state.menuSales.reduce<Record<string, { menuId: string; name: string; qty: number; revenue: number; cost: number; margin: number }>>((acc, row) => {
      const item = acc[row.menuId] ?? { menuId: row.menuId, name: row.name, qty: 0, revenue: 0, cost: 0, margin: 0 };
      item.qty += row.qty;
      item.revenue += row.revenue;
      item.cost += row.cost;
      item.margin = item.revenue - item.cost;
      acc[row.menuId] = item;
      return acc;
    }, {});
    const menuReport = menus
      .map((menu) => menuAnalytics[menu.id] ?? { menuId: menu.id, name: menu.name.id, qty: 0, revenue: 0, cost: 0, margin: 0 })
      .sort((a, b) => b.revenue - a.revenue);
    const hourly = Array.from({ length: 16 }, (_, index) => {
      const hour = 8 + index;
      const rows = sales.filter((row) => row.hour === hour);
      return { hour, orders: rows.length, revenue: rows.reduce((sum, row) => sum + row.revenue, 0) };
    });
    const byTable = Object.values(
      sales.reduce<Record<string, { table: string; orders: number; revenue: number; guests: number }>>((acc, row) => {
        const item = acc[row.table] ?? { table: row.table, orders: 0, revenue: 0, guests: 0 };
        item.orders += 1;
        item.revenue += row.revenue;
        item.guests += row.guests;
        acc[row.table] = item;
        return acc;
      }, {})
    ).sort((a, b) => b.revenue - a.revenue);
    const waiterPerf = Object.values(
      sales.reduce<Record<string, { waiter: string; orders: number; revenue: number; tips: number; guests: number }>>((acc, row) => {
        const item = acc[row.waiter] ?? { waiter: row.waiter, orders: 0, revenue: 0, tips: 0, guests: 0 };
        item.orders += 1;
        item.revenue += row.revenue;
        item.tips += row.tip;
        item.guests += row.guests;
        acc[row.waiter] = item;
        return acc;
      }, {})
    ).sort((a, b) => b.revenue - a.revenue);
    const settlement = ['Tunai', 'QRIS', 'Kartu kredit', 'E-wallet', 'Virtual Account'].map((method) => ({
      method,
      amount: sales.filter((row) => row.method === method).reduce((sum, row) => sum + row.revenue, 0)
    }));
    const variance = state.ingredients.map((ing) => {
      const actual = state.movements.filter((row) => row.ingredientId === ing.id && row.type === 'sale').reduce((sum, row) => sum + row.qty, 0);
      const theory = menuSalesTheory(sales, state.code, ing.id);
      return { ingredientId: ing.id, name: ing.name, unit: ing.unit, actual: Number(actual.toFixed(2)), theory: Number(theory.toFixed(2)), diff: Number((actual - theory).toFixed(2)) };
    });
    const daysAgo = (value: string) => Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 86_400_000));
    const supplierAging = state.purchaseOrders
      .filter((po) => !['received', 'rejected'].includes(po.status))
      .map((po) => {
        const supplier = state.suppliers.find((item) => item.id === po.supplierId);
        const amount = po.items.reduce((sum, item) => sum + item.qty * item.price, 0);
        return { code: po.code, supplier: supplier?.name ?? po.supplierId, amount, status: po.status, ageDays: daysAgo(po.createdAt), invoice: po.invoice ?? null };
      });
    return {
      outlet: { code: outlet.code, name: outlet.name, mall: outlet.mall, city: outlet.city, floor: outlet.floor, phone: outlet.phone },
      tables: state.tables,
      pos: state.pos,
      kds: { tickets: state.tickets, soldOut: state.soldOut, handover: state.handover, prep: state.prep },
      inventory: {
        ingredients: state.ingredients,
        suppliers: state.suppliers,
        purchaseOrders: state.purchaseOrders,
        waste: state.waste,
        transfers: state.transfers,
        movements: state.movements.slice(-60).reverse(),
        budget: state.budget,
        recipes: allRecipes(state.code),
        customRecipes: customRecipeIds(state.code)
      },
      cash: { session: state.cash, history: state.cashHistory, totals },
      approvals: state.approvals,
      logbook: state.logbook,
      announcements: state.announcements,
      assets: state.assets,
      checklist: state.checklist,
      complaints: state.complaints,
      schedule: state.schedule,
      staff: state.staff,
      sales: state.sales,
      notifications: state.notifications,
      reservations: state.reservations,
      tempLogs: state.tempLogs,
      batches: state.batches,
      menuSales: state.menuSales.slice(-200).reverse(),
      reviews: state.reviews,
      target: state.target,
      reports: {
        menu: menuReport,
        hourly,
        byTable,
        waiterPerf,
        settlement,
        variance,
        supplierAging,
        finance: {
          revenue,
          cogs,
          grossMargin: revenue - cogs,
          wasteCost,
          tips,
          tax,
          service,
          profit: revenue - cogs - wasteCost - tax - service
        },
        prepTime: this.prepTimeReport(state)
      },
      totals: {
        revenueToday: state.sales[state.sales.length - 1]?.revenue ?? 0,
        ordersToday: state.sales[state.sales.length - 1]?.orders ?? 0,
        openOrders: state.pos.filter((order) => !['paid', 'void'].includes(order.status)).length,
        lowStock: state.ingredients.filter((item) => item.qty <= item.min).length,
        pendingApprovals: state.approvals.filter((item) => item.status === 'pending').length
      }
    };
  }

  centralBoard() {
    const state = this.central;
    return {
      masterMenu: state.masterMenu,
      outletSettings: state.outletSettings,
      kpis: state.kpis,
      trend: state.trend,
      alerts: state.alerts,
      audit: state.audit,
      sessions: state.sessions,
      bookmarks: state.bookmarks,
      comments: state.comments,
      broadcast: state.broadcast,
      config: state.config,
      kpiApprovals: state.kpiApprovals,
      kpiTargets: state.kpiTargets,
      rbac: state.rbac.map((row) => ({ role: row.role, modules: row.modules.map((key) => moduleLabel(key)) })),
      consolidation: state.kpis.map((kpi) => {
        const target = state.kpiTargets.find((row) => row.code === kpi.code);
        return {
          code: kpi.code,
          name: kpi.name,
          city: kpi.city,
          revenue: kpi.revenue,
          target: target?.revenue ?? 0,
          achieve: target?.revenue ? Math.round((kpi.revenue / target.revenue) * 100) : 0,
          orders: kpi.orders,
          rating: kpi.rating,
          manager: kpi.manager
        };
      }),
      poApprovals: [...this.outletStates.values()].flatMap((outletState) =>
        outletState.approvals
          .filter((row) => row.type === 'po' && row.status === 'pending')
          .map((row) => ({ id: row.id, title: row.title, detail: row.detail, amount: row.amount ?? 0, outletCode: outletState.code, at: row.at }))
      ),
      customers: {
        members: state.segments.reduce((sum, row) => sum + row.members, 0),
        repeatRate: state.cohort.length ? Math.round(state.cohort.reduce((sum, row) => sum + row.m2, 0) / state.cohort.length) : 0,
        churn: state.growth.length ? state.growth[state.growth.length - 1]!.churn : 0,
        avgSpend: state.kpis.length ? Math.round(state.trend.reduce((sum, row) => sum + row.revenue, 0) / Math.max(1, state.trend.reduce((sum, row) => sum + row.orders, 0))) : 0,
        cohorts: state.cohort,
        segments: state.segments
      },
      employees: state.employees,
      applicants: state.applicants,
      jobs: state.jobs,
      interviews: state.interviews,
      trainings: state.trainings,
      contracts: state.contracts,
      warnings: state.warnings,
      payslips: state.payslips,
      campaigns: state.campaigns,
      promos: state.promos,
      content: state.content,
      reviews: state.reviews,
      segments: state.segments,
      events: state.events,
      calendar: state.calendar,
      funnel: state.funnel,
      growth: state.growth,
      cohort: state.cohort,
      referrals: state.referrals,
      flash: state.flash,
      budget: state.budget,
      totals: {
        revenueMonth: state.kpis.reduce((sum, row) => sum + row.revenue * 30, 0),
        outlets: state.kpis.length,
        employees: state.employees.length,
        activeCampaigns: state.campaigns.filter((row) => row.status === 'running').length,
        pendingReviews: state.reviews.filter((row) => row.status === 'pending').length,
        criticalAlerts: state.alerts.filter((row) => !row.ack && row.level === 'critical').length,
        payrollNet: state.payslips.reduce((sum, row) => sum + row.net, 0),
        members: state.segments[0]?.members ?? 0
      }
    };
  }

  private prepTimeReport(state: OutletState) {
    const rows = state.tickets
      .filter((ticket) => ticket.readyAt)
      .map((ticket) => ({
        station: ticket.station,
        table: ticket.table,
        minutes: Math.max(0, Math.round((new Date(ticket.readyAt!).getTime() - new Date(ticket.createdAt).getTime()) / 60_000)),
        late: new Date(ticket.readyAt!).getTime() - new Date(ticket.createdAt).getTime() > 20 * 60_000
      }));
    const byStation = Object.values(
      rows.reduce<Record<string, { station: string; tickets: number; late: number; avgMinutes: number; total: number }>>((acc, row) => {
        const item = acc[row.station] ?? { station: row.station, tickets: 0, late: 0, avgMinutes: 0, total: 0 };
        item.tickets += 1;
        item.late += row.late ? 1 : 0;
        item.total += row.minutes;
        item.avgMinutes = Math.round(item.total / item.tickets);
        acc[row.station] = item;
        return acc;
      }, {})
    );
    return { rows, byStation, avgAll: rows.length ? Math.round(rows.reduce((sum, row) => sum + row.minutes, 0) / rows.length) : 0 };
  }

  private cashTotals(state: OutletState) {
    const movements = state.cash.movements;
    const sales = movements.filter((row) => row.type === 'sale').reduce((sum, row) => sum + row.amount, 0);
    const tips = movements.filter((row) => row.type === 'tip').reduce((sum, row) => sum + row.amount, 0);
    const cashIn = movements.filter((row) => row.type === 'in').reduce((sum, row) => sum + row.amount, 0);
    const cashOut = movements.filter((row) => row.type === 'out').reduce((sum, row) => sum + row.amount, 0);
    const refunds = movements.filter((row) => row.type === 'refund').reduce((sum, row) => sum + row.amount, 0);
    const cashSales = movements.filter((row) => row.type === 'sale' && row.method === 'Tunai').reduce((sum, row) => sum + row.amount, 0);
    const expected = state.cash.status === 'open' ? state.cash.float + cashSales + cashIn - cashOut - refunds : state.cash.float + cashSales + cashIn - cashOut - refunds;
    return { sales, tips, cashIn, cashOut, refunds, expected, counted: state.cash.counted };
  }

  /* ------------------------------- actions ------------------------------ */

  private totalOf(order: PosOrder) {
    const lines = order.lines.map((line) => ({ price: line.unitPrice, qty: line.qty }));
    const totals = calcTotals({ lines, promoValid: false, usePoints: false });
    let discount = 0;
    if (order.discount?.approved) {
      discount = order.discount.kind === 'percent' ? Math.round((totals.total * order.discount.value) / 100) : order.discount.value;
    }
    return { ...totals, discount, total: Math.max(0, totals.total - discount) + (order.tip ?? 0) };
  }

  private tableState(state: OutletState, table: string) {
    const row = state.tables.find((item) => item.id === table);
    if (!row) throw new BadRequestException('Meja tidak ditemukan');
    return row;
  }

  private orderForTable(state: OutletState, table: string) {
    const order = state.pos.find((item) => item.table === table && !['paid', 'void'].includes(item.status));
    if (!order) throw new BadRequestException('Tidak ada pesanan aktif di meja ini');
    return order;
  }

  private log(state: OutletState, user: SessionUser, tag: string, text: string) {
    state.logbook.unshift({ id: uid(), at: iso(), by: user.sub, tag, text });
  }

  private notify(state: OutletState, title: string, body: string) {
    state.notifications.unshift({ id: uid(), at: iso(), title, body, read: false, scope: 'outlet' });
  }

  private approval(state: OutletState, type: Approval['type'], title: string, detail: string, amount: number | null, requestedBy: string, ref?: string) {
    state.approvals.unshift({ id: uid(), type, title, detail, amount, requestedBy, at: iso(), status: 'pending', ref });
  }

  private priceOf(supplier: Supplier | undefined, ingredient: Ingredient) {
    return supplier?.prices[ingredient.id] ?? ingredient.price;
  }

  private applyOutlet(code: string, action: string, body: Record<string, unknown>, user: SessionUser): string {
    const state = this.stateFor(code);
    switch (action) {
      /* ------------------------- POS & tables ------------------------- */
      case 'table.status': {
        const table = this.tableState(state, str(body.table));
        table.status = str(body.status, 'empty') as TableStatus;
        if (table.status === 'empty' || table.status === 'cleaning') {
          table.server = null;
          table.since = null;
        }
        return `Status ${table.label} → ${table.status}`;
      }
      case 'pos.open': {
        const table = this.tableState(state, str(body.table));
        const existing = state.pos.find((item) => item.table === table.id && !['paid', 'void'].includes(item.status));
        if (existing) throw new BadRequestException('Meja ini masih punya pesanan aktif');
        const guests = Math.max(1, num(body.guests, table.seats));
        const order: PosOrder = {
          id: `POS-${OUTLET_SHORT(code)}-${Math.floor(1000 + Math.random() * 9000)}`,
          table: table.id,
          guests,
          waiter: user.sub,
          openedAt: iso(),
          lines: [],
          status: 'open'
        };
        state.pos.unshift(order);
        table.status = 'ordering';
        table.server = user.sub;
        table.since = iso();
        return `Order ${order.id} dibuka untuk ${table.label}`;
      }
      case 'pos.addLine': {
        const order = this.orderForTable(state, str(body.table));
        const menu = menus.find((item) => item.id === str(body.menuId));
        if (!menu) throw new BadRequestException('Menu tidak ditemukan');
        if (state.soldOut.includes(menu.id)) throw new BadRequestException('Menu sedang habis di outlet ini');
        const portion = str(body.portion, 'regular') === 'large' ? 'large' : 'regular';
        const addons = list<{ name?: unknown; price?: unknown }>(body.addons).map((row) => ({ name: str(row.name), price: num(row.price) }));
        const unitPrice = Math.round(menu.price * (portion === 'large' ? 1.3 : 1) + addons.reduce((sum, row) => sum + row.price, 0));
        order.lines.push({
          id: uid(),
          menuId: menu.id,
          name: menu.name.id,
          unitPrice,
          qty: Math.max(1, num(body.qty, 1)),
          guest: Math.max(1, num(body.guest, 1)),
          portion,
          spice: str(body.spice, 'sedang'),
          addons,
          note: str(body.note),
          allergy: bool(body.allergy),
          station: MENU_STATION[menu.cat] ?? 'Grill',
          ready: false
        });
        if (order.status === 'sent') order.status = 'open';
        return `${menu.name.id} ditambahkan ke ${order.table}`;
      }
      case 'pos.line.qty': {
        const order = this.orderForTable(state, str(body.table));
        const line = order.lines.find((item) => item.id === str(body.lineId));
        if (!line) throw new BadRequestException('Item tidak ditemukan');
        line.qty = Math.max(0, num(body.qty, line.qty));
        order.lines = order.lines.filter((item) => item.qty > 0);
        return 'Jumlah item diperbarui';
      }
      case 'pos.line.guest': {
        const order = this.orderForTable(state, str(body.table));
        const line = order.lines.find((item) => item.id === str(body.lineId));
        if (!line) throw new BadRequestException('Item tidak ditemukan');
        line.guest = Math.max(1, num(body.guest, line.guest));
        return `Item dipindah ke tamu ${line.guest}`;
      }
      case 'pos.line.remove': {
        const order = this.orderForTable(state, str(body.table));
        const line = order.lines.find((item) => item.id === str(body.lineId));
        if (!line) throw new BadRequestException('Item tidak ditemukan');
        if (line.ready) {
          this.approval(state, 'void', `Void ${line.name}`, `Sudah dimasak · ${order.table}`, line.unitPrice * line.qty, user.sub, order.id);
          return 'Void item sudah dimasak diajukan ke manajer';
        }
        order.lines = order.lines.filter((item) => item.id !== line.id);
        return `${line.name} dihapus`;
      }
      case 'pos.send': {
        const order = this.orderForTable(state, str(body.table));
        if (!order.lines.length) throw new BadRequestException('Belum ada item');
        const stations = new Map<string, PosLine[]>();
        for (const line of order.lines) {
          if (line.ready) continue;
          const bucket = stations.get(line.station) ?? [];
          bucket.push(line);
          stations.set(line.station, bucket);
        }
        for (const [station, lines] of stations) {
          const ticket: Ticket = {
            id: `TKT-${OUTLET_SHORT(code)}-${Math.floor(100 + Math.random() * 900)}`,
            orderId: order.id,
            table: order.table,
            station,
            createdAt: iso(),
            status: 'queued',
            cook: null,
            items: lines.map((line) => ({ lineId: line.id, menuId: line.menuId, name: line.name, qty: line.qty, note: line.note, allergy: line.allergy, ready: false }))
          };
          state.tickets.unshift(ticket);
        }
        order.status = 'sent';
        this.notify(state, `Pesanan ${order.table} dikirim ke dapur`, `${order.lines.length} item · ${order.id}`);
        return `Pesanan ${order.table} dikirim ke dapur`;
      }
      case 'pos.move': {
        const order = this.orderForTable(state, str(body.table));
        const target = this.tableState(state, str(body.to));
        const occupied = state.pos.some((item) => item.table === target.id && !['paid', 'void'].includes(item.status));
        if (occupied) throw new BadRequestException('Meja tujuan sedang dipakai');
        const source = this.tableState(state, order.table);
        order.table = target.id;
        source.status = 'empty';
        source.server = null;
        target.status = 'ordering';
        target.server = user.sub;
        target.since = order.openedAt;
        return `Pesanan dipindah ke ${target.label}`;
      }
      case 'pos.merge': {
        const target = this.orderForTable(state, str(body.to));
        const source = this.orderForTable(state, str(body.table));
        if (target.id === source.id) throw new BadRequestException('Pilih dua meja berbeda');
        target.lines.push(...source.lines);
        target.guests += source.guests;
        source.status = 'void';
        this.tableState(state, source.table).status = 'empty';
        this.tableState(state, target.table).status = 'ordering';
        return `${source.table} digabung ke ${target.table}`;
      }
      case 'pos.discount': {
        const order = this.orderForTable(state, str(body.table));
        const kind = str(body.kind, 'percent') === 'amount' ? 'amount' : 'percent';
        const value = Math.max(0, num(body.value));
        const reason = str(body.reason, 'Diskon manual');
        if (value === 0) throw new BadRequestException('Nilai diskon tidak valid');
        if (kind === 'percent' && value > 10) {
          this.approval(state, 'discount', `Diskon ${value}% · ${order.table}`, reason, null, user.sub, order.id);
          return 'Diskon di atas 10% diajukan ke manajer';
        }
        order.discount = { kind, value, reason, approved: kind === 'amount' ? value <= 50_000 : true };
        return `Diskon ${kind === 'percent' ? `${value}%` : `Rp ${value}`} diterapkan`;
      }
      case 'pos.handToCashier': {
        const order = this.orderForTable(state, str(body.table));
        order.status = 'ready_pay';
        this.tableState(state, order.table).status = 'ready_pay';
        this.notify(state, `${order.table} siap bayar`, `Total ${this.totalOf(order).total}`);
        return `${order.table} diserahkan ke kasir`;
      }
      case 'pos.void': {
        const order = this.orderForTable(state, str(body.table));
        order.status = 'void';
        const table = this.tableState(state, order.table);
        table.status = 'cleaning';
        this.log(state, user, 'void', `Void ${order.id} · ${str(body.reason, 'tanpa alasan')}`);
        return `Pesanan ${order.id} dibatalkan`;
      }
      case 'pos.pay': {
        const order = this.orderForTable(state, str(body.table));
        const method = str(body.method, 'Tunai');
        const tip = Math.max(0, num(body.tip, 0));
        order.tip = tip;
        const total = this.totalOf(order).total;
        const paid = Math.max(num(body.cash, total), total);
        order.status = 'paid';
        order.paymentMethod = method;
        order.paidAt = iso();
        this.deductStock(state, order);
        this.recordPaidSale(order, user);
        this.recordMenuSales(state, order, method);
        const table = this.tableState(state, order.table);
        table.status = 'cleaning';
        table.server = null;
        state.cash.movements.push({ id: uid(), type: 'sale', label: `Pesanan ${order.id}`, amount: total - tip, method, at: iso(), ref: order.id });
        if (tip > 0) state.cash.movements.push({ id: uid(), type: 'tip', label: 'Tip tim outlet', amount: tip, method: 'Tunai', at: iso(), ref: order.id });
        this.log(state, user, 'kasir', `${order.table} dibayar ${method} · total ${total} · kembalian ${Math.max(0, paid - total)}`);
        return `Pembayaran ${method} diterima · kembalian Rp ${Math.max(0, paid - total).toLocaleString('id-ID')}`;
      }
      case 'pos.invoice': {
        const order = this.orderForTable(state, str(body.table));
        this.log(state, user, 'kasir', `Invoice korporat untuk ${order.table} · ${str(body.company, 'Tanpa nama')}`);
        return 'Invoice korporat dibuat (lokal)';
      }

      /* ------------------------------- KDS ------------------------------- */
      case 'kds.claim': {
        const ticket = state.tickets.find((item) => item.id === str(body.ticketId));
        if (!ticket) throw new BadRequestException('Tiket tidak ditemukan');
        ticket.cook = user.sub;
        ticket.status = 'cooking';
        return `Tiket ${ticket.table} diklaim`;
      }
      case 'kds.itemReady': {
        const ticket = state.tickets.find((item) => item.id === str(body.ticketId));
        if (!ticket) throw new BadRequestException('Tiket tidak ditemukan');
        const item = ticket.items.find((row) => row.lineId === str(body.lineId));
        if (!item) throw new BadRequestException('Item tidak ditemukan');
        item.ready = bool(body.ready, true);
        const allReady = ticket.items.every((row) => row.ready);
        ticket.status = allReady ? 'ready' : 'cooking';
        if (allReady && !ticket.readyAt) ticket.readyAt = iso();
        if (allReady) this.notify(state, `Hidangan siap · ${ticket.table}`, `${ticket.station} siap diantar`);
        return `${item.name} ${item.ready ? 'siap' : 'kembali dimasak'}`;
      }
      case 'kds.ready': {
        const ticket = state.tickets.find((item) => item.id === str(body.ticketId));
        if (!ticket) throw new BadRequestException('Tiket tidak ditemukan');
        ticket.status = 'ready';
        ticket.items.forEach((row) => (row.ready = true));
        ticket.readyAt = iso();
        this.notify(state, `Hidangan siap · ${ticket.table}`, `${ticket.station} siap diantar`);
        return `Tiket ${ticket.table} siap`;
      }
      case 'kds.served': {
        const ticket = state.tickets.find((item) => item.id === str(body.ticketId));
        if (!ticket) throw new BadRequestException('Tiket tidak ditemukan');
        ticket.status = 'served';
        ticket.servedAt = iso();
        if (!ticket.readyAt) ticket.readyAt = iso();
        return `Tiket ${ticket.table} ditandai terantar`;
      }
      case 'kds.recall': {
        const ticket = state.tickets.find((item) => item.id === str(body.ticketId));
        if (!ticket) throw new BadRequestException('Tiket tidak ditemukan');
        ticket.status = 'cooking';
        ticket.items.forEach((row) => (row.ready = false));
        return `Tiket ${ticket.table} ditarik kembali`;
      }
      case 'kds.soldOut': {
        const menuId = str(body.menuId);
        const soldOut = bool(body.soldOut, true);
        if (!menus.some((menu) => menu.id === menuId)) throw new BadRequestException('Menu tidak ditemukan');
        state.soldOut = soldOut ? [...new Set([...state.soldOut, menuId])] : state.soldOut.filter((id) => id !== menuId);
        return soldOut ? 'Menu ditandai habis di POS & online' : 'Menu diaktifkan kembali';
      }
      case 'kds.handover': {
        state.handover = str(body.note);
        this.log(state, user, 'dapur', state.handover);
        return 'Catatan serah terima shift disimpan';
      }
      case 'kds.prepToggle': {
        const item = state.prep.find((row) => row.label === str(body.label));
        if (!item) throw new BadRequestException('Item prep tidak ditemukan');
        item.done = !item.done;
        return `${item.label} ${item.done ? 'selesai' : 'belum'}`;
      }
      case 'kds.requestStock': {
        this.notify(state, 'Permintaan bahan dari dapur', `${str(body.ingredient)} × ${num(body.qty, 1)}`);
        this.log(state, user, 'dapur', `Request bahan ${str(body.ingredient)} × ${num(body.qty, 1)}`);
        return 'Permintaan bahan dikirim ke inventory';
      }

      /* ---------------------------- inventory ---------------------------- */
      case 'inv.adjust': {
        const ing = state.ingredients.find((item) => item.id === str(body.ingredientId));
        if (!ing) throw new BadRequestException('Bahan tidak ditemukan');
        const qty = num(body.qty);
        ing.qty = Math.max(0, ing.qty + qty);
        state.movements.unshift({ id: uid(), ingredientId: ing.id, name: ing.name, qty, type: 'adjust', reason: str(body.reason, 'Penyesuaian'), at: iso() });
        return `${ing.name} disesuaikan ${qty > 0 ? '+' : ''}${qty} ${ing.unit}`;
      }
      case 'inv.recipe.set': {
        const menuId = str(body.menuId);
        const menu = menus.find((item) => item.id === menuId);
        if (!menu) throw new BadRequestException('Menu tidak ditemukan');
        const rawLines = Array.isArray(body.lines) ? (body.lines as Record<string, unknown>[]) : [];
        const lines: RecipeLine[] = rawLines.map((line) => {
          const ingredientId = str(line.ingredientId);
          const ingredient = state.ingredients.find((item) => item.id === ingredientId);
          if (!ingredient) throw new BadRequestException(`Bahan ${ingredientId} tidak ada di outlet ini`);
          const qty = Math.round(num(line.qty) * 1000) / 1000;
          if (qty <= 0) throw new BadRequestException(`Jumlah ${ingredient.name} harus lebih dari 0`);
          if (qty > 5) throw new BadRequestException(`Jumlah ${ingredient.name} terlalu besar`);
          return { ingredientId, qty };
        });
        if (lines.length === 0) throw new BadRequestException('Resep butuh minimal satu bahan');
        const unique = new Set(lines.map((line) => line.ingredientId));
        if (unique.size !== lines.length) throw new BadRequestException('Bahan tidak boleh dobel dalam satu resep');
        setRecipe(state.code, menuId, lines);
        state.logbook.unshift({
          id: uid(),
          at: iso(),
          by: user.sub,
          tag: 'stok',
          text: `Resep ${menu.name.id} diubah: ${lines.map((line) => `${line.ingredientId} ${line.qty}`).join(', ')}`
        });
        return `Resep ${menu.name.id} disimpan (${lines.length} bahan).`;
      }
      case 'inv.recipe.reset': {
        const menuId = str(body.menuId);
        const menu = menus.find((item) => item.id === menuId);
        if (!menu) throw new BadRequestException('Menu tidak ditemukan');
        resetRecipe(state.code, menuId);
        return `Resep ${menu.name.id} kembali ke nilai bawaan.`;
      }
      case 'inv.waste': {
        const ing = state.ingredients.find((item) => item.id === str(body.ingredientId));
        if (!ing) throw new BadRequestException('Bahan tidak ditemukan');
        const qty = Math.max(0, num(body.qty, 1));
        ing.qty = Math.max(0, ing.qty - qty);
        const cost = Math.round(qty * ing.price);
        state.waste.unshift({ id: uid(), ingredientId: ing.id, name: ing.name, qty, unit: ing.unit, reason: str(body.reason, 'Waste'), cost, at: iso(), by: user.sub });
        state.movements.unshift({ id: uid(), ingredientId: ing.id, name: ing.name, qty: -qty, type: 'waste', reason: str(body.reason, 'Waste'), at: iso() });
        return `Waste ${ing.name} ${qty} ${ing.unit} dicatat`;
      }
      case 'inv.supplier.save': {
        const id = str(body.id);
        const existing = state.suppliers.find((item) => item.id === id);
        const payload = {
          name: str(body.name, 'Supplier baru'),
          contact: str(body.contact),
          halalCert: bool(body.halalCert, true),
          certExpiry: str(body.certExpiry, day(-365)),
          score: Math.max(0, Math.min(100, num(body.score, 80))),
          leadDays: Math.max(1, num(body.leadDays, 2))
        };
        if (existing) {
          Object.assign(existing, payload);
          return `${existing.name} diperbarui`;
        }
        state.suppliers.push({ id: `sup-${uid()}`, prices: {}, ...payload });
        return `${payload.name} ditambahkan`;
      }
      case 'inv.supplier.delete': {
        state.suppliers = state.suppliers.filter((item) => item.id !== str(body.id));
        return 'Supplier dihapus';
      }
      case 'inv.po.create': {
        const supplier = state.suppliers.find((item) => item.id === str(body.supplierId)) ?? state.suppliers[0];
        if (!supplier) throw new BadRequestException('Supplier belum ada');
        const items = list<{ ingredientId?: unknown; qty?: unknown }>(body.items)
          .map((row) => {
            const ing = state.ingredients.find((item) => item.id === str(row.ingredientId));
            if (!ing) return null;
            return { ingredientId: ing.id, name: ing.name, qty: Math.max(1, num(row.qty, 1)), receivedQty: 0, unit: ing.unit, price: this.priceOf(supplier, ing) };
          })
          .filter((row): row is PoItem => Boolean(row));
        if (!items.length) throw new BadRequestException('Tambahkan minimal satu bahan');
        const po: PurchaseOrder = {
          id: `po-${uid()}`,
          code: `PO-${OUTLET_SHORT(code)}-${day().replace(/-/g, '')}-${String(state.purchaseOrders.length + 1).padStart(2, '0')}`,
          supplierId: supplier.id,
          items,
          status: 'pending',
          note: str(body.note),
          createdBy: user.sub,
          createdAt: iso()
        };
        const poTotal = items.reduce((sum, row) => sum + row.qty * row.price, 0);
        po.approvalLevel = poTotal > 10_000_000 ? 2 : 1;
        state.purchaseOrders.unshift(po);
        this.approval(state, 'po', `PO ${items.length} bahan · ${supplier.name}`, po.code, poTotal, user.sub, po.id);
        return `PO ${po.code} diajukan (${items.length} bahan)${po.approvalLevel === 2 ? ' · butuh tanda tangan owner karena di atas Rp 10 juta' : ''}`;
      }
      case 'inv.po.status': {
        const po = state.purchaseOrders.find((item) => item.id === str(body.id));
        if (!po) throw new BadRequestException('PO tidak ditemukan');
        po.status = str(body.status, po.status) as PoStatus;
        if (po.status === 'approved') po.approvedBy = user.sub;
        return `PO ${po.code} → ${po.status}`;
      }
      case 'inv.po.receive': {
        const po = state.purchaseOrders.find((item) => item.id === str(body.id));
        if (!po) throw new BadRequestException('PO tidak ditemukan');
        const receipts = list<{ ingredientId?: unknown; qty?: unknown; lot?: unknown; expiredAt?: unknown }>(body.receipts);
        for (const receipt of receipts) {
          const line = po.items.find((item) => item.ingredientId === str(receipt.ingredientId));
          if (!line) continue;
          const qty = Math.max(0, Math.min(line.qty - line.receivedQty, num(receipt.qty)));
          if (!qty) continue;
          line.receivedQty += qty;
          const ing = state.ingredients.find((item) => item.id === line.ingredientId);
          if (ing) {
            ing.qty += qty;
            if (receipt.expiredAt) ing.expiry = str(receipt.expiredAt);
            // HPP otomatis: harga bahan mengikuti harga beli terakhir.
            if (line.price > 0) ing.price = line.price;
            state.movements.unshift({ id: uid(), ingredientId: ing.id, name: ing.name, qty, type: 'in', reason: `Penerimaan ${po.code}`, at: iso() });
            state.batches.unshift({
              id: `bat-${uid()}`,
              ingredientId: ing.id,
              name: ing.name,
              qty,
              unit: ing.unit,
              lot: str(receipt.lot, `${po.code}-${Math.floor(Math.random() * 900 + 100)}`),
              expiry: str(receipt.expiredAt, day(-30)),
              at: iso(),
              poCode: po.code
            });
          }
        }
        po.status = po.items.every((item) => item.receivedQty >= item.qty) ? 'received' : 'partial';
        if (po.status === 'received') po.receivedAt = iso();
        return `Penerimaan ${po.code} disimpan · status ${po.status}`;
      }
      case 'inv.transfer': {
        const ing = state.ingredients.find((item) => item.id === str(body.ingredientId));
        if (!ing) throw new BadRequestException('Bahan tidak ditemukan');
        const qty = Math.max(1, num(body.qty, 1));
        if (ing.qty < qty) throw new BadRequestException('Stok tidak cukup');
        ing.qty -= qty;
        const to = str(body.to, 'KZ-SC').toUpperCase();
        state.transfers.unshift({ id: uid(), ingredientId: ing.id, name: ing.name, qty, unit: ing.unit, from: code, to, status: 'pending', at: iso() });
        state.movements.unshift({ id: uid(), ingredientId: ing.id, name: ing.name, qty: -qty, type: 'transfer', reason: `Transfer ke ${to}`, at: iso() });
        this.approval(state, 'transfer', `Transfer ${ing.name} ${qty} ${ing.unit}`, `${code} → ${to}`, null, user.sub, ing.id);
        return `Transfer ${ing.name} ke ${to} diajukan`;
      }
      case 'inv.budget': {
        state.budget.monthly = Math.max(0, num(body.monthly, state.budget.monthly));
        return 'Budget pembelian diperbarui';
      }

      /* ----------------------------- cashier ----------------------------- */
      case 'cash.open': {
        if (state.cash.status === 'open') throw new BadRequestException('Shift kasir masih terbuka');
        const session: CashSession = {
          id: `CASH-${OUTLET_SHORT(code)}-${day()}-${Math.floor(Math.random() * 90 + 10)}`,
          openedAt: iso(),
          openedBy: user.sub,
          float: Math.max(0, num(body.float, 500_000)),
          status: 'open',
          counted: null,
          closedAt: null,
          note: null,
          movements: []
        };
        state.cash = session;
        return `Kas dibuka · float Rp ${session.float.toLocaleString('id-ID')}`;
      }
      case 'cash.close': {
        if (state.cash.status !== 'open') throw new BadRequestException('Tidak ada shift terbuka');
        const totals = this.cashTotals(state);
        const counted = Math.max(0, num(body.counted, totals.expected));
        state.cash.counted = counted;
        state.cash.status = 'closed';
        state.cash.closedAt = iso();
        state.cash.note = str(body.note);
        state.cashHistory.unshift({ ...state.cash, movements: [...state.cash.movements] });
        this.log(state, user, 'kasir', `Shift ditutup · expected ${totals.expected} · counted ${counted} · selisih ${counted - totals.expected}`);
        return `Shift ditutup · selisih Rp ${(counted - totals.expected).toLocaleString('id-ID')}`;
      }
      case 'cash.movement': {
        if (state.cash.status !== 'open') throw new BadRequestException('Kas belum dibuka');
        const type = str(body.type, 'in') === 'out' ? 'out' : 'in';
        const amount = Math.max(1, num(body.amount));
        state.cash.movements.push({ id: uid(), type, label: str(body.label, type === 'in' ? 'Kas masuk' : 'Kas keluar'), amount, method: 'Tunai', at: iso() });
        return `${type === 'in' ? 'Kas masuk' : 'Kas keluar'} Rp ${amount.toLocaleString('id-ID')} dicatat`;
      }
      case 'cash.void': {
        const order = state.pos.find((item) => item.id === str(body.orderId));
        if (!order) throw new BadRequestException('Pesanan tidak ditemukan');
        order.status = 'void';
        const table = state.tables.find((item) => item.id === order.table);
        if (table) table.status = 'cleaning';
        this.log(state, user, 'void', `${order.id} di-void · ${str(body.reason)}`);
        this.approval(state, 'void', `Void ${order.id}`, str(body.reason), this.totalOf(order).total, user.sub, order.id);
        return `Void ${order.id} diajukan`;
      }
      case 'cash.refund': {
        const amount = Math.max(1, num(body.amount));
        state.cash.movements.push({ id: uid(), type: 'refund', label: str(body.reason, 'Refund'), amount, method: str(body.method, 'Tunai'), at: iso(), ref: str(body.orderId) });
        this.approval(state, 'refund', `Refund Rp ${amount.toLocaleString('id-ID')}`, str(body.reason), amount, user.sub, str(body.orderId));
        return 'Refund diajukan & dicatat';
      }
      case 'cash.shiftNote': {
        if (!state.cash.note) state.cash.note = str(body.note);
        else state.cash.note = `${state.cash.note} · ${str(body.note)}`;
        return 'Catatan shift disimpan';
      }
      case 'cash.splitPay': {
        const order = this.orderForTable(state, str(body.table));
        const parts = list<{ method?: unknown; amount?: unknown }>(body.parts)
          .map((row) => ({ method: str(row.method, 'Tunai'), amount: Math.max(0, num(row.amount, 0)) }))
          .filter((row) => row.amount > 0);
        if (!parts.length) throw new BadRequestException('Isi nominal tiap metode pembayaran');
        const total = this.totalOf(order).total;
        const paidSum = parts.reduce((sum, row) => sum + row.amount, 0);
        if (paidSum < total) throw new BadRequestException(`Nominal kurang Rp ${(total - paidSum).toLocaleString('id-ID')}`);
        order.status = 'paid';
        order.paymentMethod = parts.map((row) => row.method).join(' + ');
        order.paidAt = iso();
        this.deductStock(state, order);
        this.recordPaidSale(order, user);
        this.recordMenuSales(state, order, parts[0]!.method);
        for (const part of parts) {
          state.cash.movements.push({ id: uid(), type: 'sale', label: `Pesanan ${order.id} · ${part.method}`, amount: part.amount, method: part.method, at: iso(), ref: order.id });
        }
        const table = this.tableState(state, order.table);
        table.status = 'cleaning';
        table.server = null;
        this.log(state, user, 'kasir', `${order.table} dibayar campuran: ${parts.map((row) => `${row.method} ${row.amount}`).join(' + ')}`);
        return `Pembayaran campuran diterima · ${parts.length} metode`;
      }
      case 'cash.redeem': {
        const order = this.orderForTable(state, str(body.table));
        const voucher = str(body.voucher).toUpperCase();
        let discount = 0;
        let note = '';
        const promo = this.central.promos.find((row) => row.code.toUpperCase() === voucher && row.active);
        if (promo) {
          const base = this.totalOf(order).total;
          discount += promo.type === 'percent' ? Math.round((base * promo.value) / 100) : promo.type === 'amount' ? promo.value : 0;
          note = `Voucher ${promo.code}`;
        }
        const points = Math.max(0, num(body.points, 0));
        if (points > 0) {
          const value = Math.round(points * (this.central.config.pointsPer / 100));
          discount += value;
          note = note ? `${note} + ${points} poin` : `${points} poin`;
        }
        if (discount <= 0) throw new BadRequestException('Voucher atau poin tidak valid');
        order.discount = { kind: 'amount', value: Math.min(discount, this.central.config.promoMax * 4), reason: note, approved: true };
        return `${note} dipakai · potongan Rp ${discount.toLocaleString('id-ID')}`;
      }
      case 'cash.reprint': {
        const ref = str(body.ref);
        const found = state.cash.movements.find((row) => row.ref === ref) ?? [...state.cashHistory.flatMap((row) => row.movements), ...state.cash.movements].find((row) => row.ref === ref);
        if (!found && !ref) throw new BadRequestException('Isi nomor pesanan');
        this.log(state, user, 'kasir', `Cetak ulang struk ${ref}`);
        return `Struk ${ref} siap dicetak ulang`;
      }
      case 'cash.petty': {
        const amount = Math.max(1, num(body.amount));
        state.cash.movements.push({ id: uid(), type: 'out', label: 'Petty cash', amount, method: 'Tunai', at: iso() });
        return `Petty cash Rp ${amount.toLocaleString('id-ID')} dicatat`;
      }
      case 'cash.deposit': {
        const amount = Math.max(1, num(body.amount));
        state.cash.movements.push({ id: uid(), type: 'out', label: str(body.bank, 'Setoran bank'), amount, method: 'Transfer', at: iso() });
        return `Setoran Rp ${amount.toLocaleString('id-ID')} dicatat`;
      }

      /* --------------------------- waiter extra --------------------------- */
      case 'pos.service': {
        const order = this.orderForTable(state, str(body.table));
        const service = ['takeaway', 'delivery', 'dinein'].includes(str(body.service)) ? (str(body.service) as 'dinein' | 'takeaway' | 'delivery') : 'dinein';
        order.service = service;
        return `Layanan ${order.table} → ${service}`;
      }
      case 'pos.splitPay': {
        const order = this.orderForTable(state, str(body.table));
        const guest = Math.max(1, num(body.guest, 1));
        const lines = order.lines.filter((line) => line.guest === guest);
        if (!lines.length) throw new BadRequestException(`Tamu ${guest} belum punya item`);
        const part = this.totalOf({ ...order, lines });
        const method = str(body.method, 'Tunai');
        order.lines = order.lines.filter((line) => line.guest !== guest);
        if (!order.lines.length) {
          order.status = 'paid';
          order.paidAt = iso();
          const table = this.tableState(state, order.table);
          table.status = 'cleaning';
          table.server = null;
        }
        state.cash.movements.push({ id: uid(), type: 'sale', label: `Split bill ${order.id} · tamu ${guest}`, amount: part.total, method, at: iso(), ref: order.id });
        this.log(state, user, 'kasir', `Split bill tamu ${guest} dibayar ${method} · Rp ${part.total}`);
        return `Bill tamu ${guest} dibayar Rp ${part.total.toLocaleString('id-ID')}`;
      }
      case 'resv.add': {
        const guests = Math.max(1, num(body.guests, 2));
        const table = str(body.table) ? this.tableState(state, str(body.table)) : null;
        state.reservations.unshift({
          id: `resv-${uid()}`,
          name: str(body.name, 'Tamu'),
          phone: str(body.phone),
          table: table?.id ?? null,
          guests,
          at: str(body.at, new Date(Date.now() + 60 * 60_000).toISOString()),
          source: str(body.source, 'walkin') === 'booking' ? 'booking' : 'walkin',
          status: 'waiting',
          note: str(body.note)
        });
        return `Reservasi ${str(body.name, 'Tamu')} dicatat (${guests} tamu)`;
      }
      case 'resv.status': {
        const resv = state.reservations.find((row) => row.id === str(body.id));
        if (!resv) throw new BadRequestException('Reservasi tidak ditemukan');
        resv.status = str(body.status, resv.status) as Reservation['status'];
        if (resv.status === 'seated' && resv.table) {
          const table = this.tableState(state, resv.table);
          table.status = 'seated';
          table.since = iso();
          table.server = user.sub;
        }
        return `${resv.name} → ${resv.status}`;
      }

      /* ---------------------------- chef extra ---------------------------- */
      case 'kds.temp': {
        const temp = num(body.temp, 0);
        const unit = str(body.unit, 'Chiller 1');
        const ok = unit.toLowerCase().includes('freezer') ? temp <= -15 : temp >= 0 && temp <= 5;
        state.tempLogs.unshift({ id: uid(), unit, temp, at: iso(), by: user.sub, ok });
        return `Suhu ${unit} ${temp}°C ${ok ? 'aman' : 'di luar batas'}`;
      }
      case 'kds.waste': {
        const ing = state.ingredients.find((item) => item.id === str(body.ingredientId));
        if (!ing) throw new BadRequestException('Bahan tidak ditemukan');
        const qty = Math.max(0.01, num(body.qty, 1));
        ing.qty = Math.max(0, ing.qty - qty);
        state.waste.unshift({ id: uid(), ingredientId: ing.id, name: ing.name, qty, unit: ing.unit, reason: str(body.reason, 'Waste dapur'), cost: Math.round(qty * ing.price), at: iso(), by: user.sub });
        state.movements.unshift({ id: uid(), ingredientId: ing.id, name: ing.name, qty: -qty, type: 'waste', reason: str(body.reason, 'Waste dapur'), at: iso() });
        return `Waste ${ing.name} ${qty} ${ing.unit} dicatat`;
      }

      /* -------------------------- manager extra --------------------------- */
      case 'report.target': {
        state.target = {
          daily: Math.max(0, num(body.daily, state.target.daily)),
          monthly: Math.max(0, num(body.monthly, state.target.monthly)),
          updatedAt: iso()
        };
        return 'Target outlet disimpan';
      }
      case 'staff.review': {
        const employee = state.staff.find((row) => row.id === str(body.employeeId));
        if (!employee) throw new BadRequestException('Karyawan tidak ditemukan');
        state.reviews.unshift({
          id: `rev-${uid()}`,
          employeeId: employee.id,
          employeeName: employee.name,
          period: day().slice(0, 7),
          score: Math.max(0, Math.min(100, num(body.score, 80))),
          note: str(body.note),
          incentive: Math.max(0, num(body.incentive, 0)),
          by: user.sub,
          at: iso()
        });
        return `Penilaian ${employee.name} disimpan`;
      }
      case 'table.save': {
        const table = this.tableState(state, str(body.table));
        if (body.label) table.label = str(body.label, table.label);
        if (body.zone) table.zone = str(body.zone, table.zone);
        if (body.seats !== undefined) table.seats = Math.max(1, num(body.seats, table.seats));
        return `${table.label} diperbarui`;
      }
      case 'inv.po.invoice': {
        const po = state.purchaseOrders.find((item) => item.id === str(body.id));
        if (!po) throw new BadRequestException('PO tidak ditemukan');
        po.invoice = str(body.invoice);
        return `Invoice ${po.invoice} dilampirkan ke ${po.code}`;
      }

      /* ------------------------- outlet management ------------------------ */
      case 'approval.decide': {
        const approval = state.approvals.find((item) => item.id === str(body.id));
        if (!approval) throw new BadRequestException('Approval tidak ditemukan');
        const decision = str(body.decision, 'approved') === 'rejected' ? 'rejected' : 'approved';
        approval.status = decision;
        approval.decidedBy = user.sub;
        approval.note = str(body.note);
        if (decision === 'approved' && approval.type === 'po' && approval.ref) {
          const po = state.purchaseOrders.find((item) => item.id === approval.ref);
          if (po) {
            po.status = 'approved';
            po.approvedBy = user.sub;
          }
        }
        if (decision === 'approved' && approval.type === 'transfer') {
          const transfer = state.transfers.find((item) => item.status === 'pending');
          if (transfer) transfer.status = 'approved';
        }
        if (decision === 'approved' && approval.type === 'discount' && approval.ref) {
          const percent = Number((approval.title.match(/(\d+)%/) ?? [])[1] ?? 10);
          const order = state.pos.find((item) => item.id === approval.ref);
          if (order) order.discount = { kind: 'percent', value: percent, reason: approval.title, approved: true };
        }
        this.log(state, user, 'approval', `${approval.title} → ${decision}`);
        return `${approval.title} ${decision === 'approved' ? 'disetujui' : 'ditolak'}`;
      }
      case 'logbook.add': {
        this.log(state, user, str(body.tag, 'catatan'), str(body.text, '-'));
        return 'Logbook ditambahkan';
      }
      case 'announcement.add': {
        state.announcements.unshift({ id: uid(), at: iso(), by: user.sub, title: str(body.title, 'Pengumuman'), body: str(body.body) });
        return 'Pengumuman outlet dikirim';
      }
      case 'asset.add': {
        state.assets.unshift({ id: uid(), name: str(body.name, 'Aset baru'), qty: Math.max(1, num(body.qty, 1)), condition: 'baik', note: str(body.note) });
        return 'Aset ditambahkan';
      }
      case 'asset.condition': {
        const asset = state.assets.find((item) => item.id === str(body.id));
        if (!asset) throw new BadRequestException('Aset tidak ditemukan');
        asset.condition = str(body.condition, asset.condition) as Asset['condition'];
        return `${asset.name} → ${asset.condition}`;
      }
      case 'checklist.toggle': {
        const group = str(body.list, 'opening') === 'closing' ? state.checklist.closing : state.checklist.opening;
        const item = group.find((row) => row.label === str(body.label));
        if (!item) throw new BadRequestException('Item checklist tidak ditemukan');
        item.done = !item.done;
        return `${item.label} ${item.done ? 'selesai' : 'dibatalkan'}`;
      }
      case 'complaint.add': {
        state.complaints.unshift({ id: uid(), at: iso(), table: str(body.table, '-'), text: str(body.text), status: 'open', resolution: '', slaMinutes: 0 });
        return 'Komplain dicatat';
      }
      case 'complaint.resolve': {
        const complaint = state.complaints.find((item) => item.id === str(body.id));
        if (!complaint) throw new BadRequestException('Komplain tidak ditemukan');
        complaint.status = 'resolved';
        complaint.resolution = str(body.resolution, 'Selesai');
        complaint.slaMinutes = Math.max(1, Math.round((Date.now() - new Date(complaint.at).getTime()) / 60_000));
        return 'Komplain diselesaikan';
      }
      case 'schedule.add': {
        const employee = state.staff.find((item) => item.id === str(body.employeeId));
        if (!employee) throw new BadRequestException('Karyawan tidak ditemukan');
        const date = str(body.date);
        const shift = str(body.shift, 'pagi') as ScheduleRow['shift'];
        if (state.schedule.some((row) => row.employeeId === employee.id && row.date === date && row.shift === shift)) {
          throw new BadRequestException('Shift ini sudah ada');
        }
        if (state.schedule.some((row) => row.employeeId === employee.id && row.date === date)) {
          throw new BadRequestException('Karyawan sudah punya shift lain di tanggal ini');
        }
        state.schedule.push({ id: `${code}-${employee.id}-${uid()}`, employeeId: employee.id, employeeName: employee.name, role: employee.role, date, shift, published: false });
        return `${employee.name} dijadwalkan ${shift} · ${date}`;
      }
      case 'schedule.remove': {
        state.schedule = state.schedule.filter((row) => row.id !== str(body.id));
        return 'Shift dihapus';
      }
      case 'schedule.publish': {
        state.schedule.forEach((row) => (row.published = true));
        this.notify(state, 'Jadwal mingguan dipublikasikan', 'Seluruh karyawan outlet dapat melihat jadwal.');
        return 'Jadwal dipublikasikan';
      }
      case 'schedule.swap': {
        this.approval(state, 'swap', 'Permintaan tukar shift', str(body.detail, 'Tukar shift antar karyawan'), null, user.sub);
        return 'Permintaan tukar shift diajukan';
      }
      case 'notif.read': {
        const notif = state.notifications.find((item) => item.id === str(body.id));
        if (notif) notif.read = true;
        return 'Notifikasi dibaca';
      }
      case 'notif.readAll': {
        state.notifications.forEach((item) => (item.read = true));
        return 'Semua notifikasi dibaca';
      }
      default:
        throw new BadRequestException(`Aksi ${action} tidak dikenali`);
    }
  }

  private applyCentral(action: string, body: Record<string, unknown>, user: SessionUser): string {
    const state = this.central;
    const role = user.role;
    const ownerOnly = action.startsWith('owner.');
    const hrdOnly = action.startsWith('hrd.');
    const mktOnly = action.startsWith('mkt.');
    if ((ownerOnly && role !== 'owner') || (hrdOnly && role !== 'hrd') || (mktOnly && role !== 'marketing')) {
      throw new ForbiddenException('Aksi ini bukan untuk peran Anda');
    }

    switch (action) {
      case 'owner.menu.update': {
        const menu = state.masterMenu.find((item) => item.id === str(body.id));
        if (!menu) throw new BadRequestException('Menu tidak ditemukan');
        if (body.price !== undefined) menu.price = Math.max(1000, num(body.price, menu.price));
        if (body.active !== undefined) menu.active = bool(body.active, menu.active);
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: `Menu ${menu.name} diperbarui`, scope: 'Master menu' });
        return `${menu.name} diperbarui`;
      }
      case 'owner.priceSync': {
        const menu = state.masterMenu.find((item) => item.id === str(body.id));
        if (!menu) throw new BadRequestException('Menu tidak ditemukan');
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: `Harga ${menu.name} disinkronkan ke 15 outlet`, scope: 'Master menu' });
        return `Harga ${menu.name} disinkronkan ke seluruh outlet`;
      }
      case 'owner.outlet.update': {
        const outlet = state.outletSettings.find((item) => item.code === str(body.code));
        if (!outlet) throw new BadRequestException('Outlet tidak ditemukan');
        if (body.open) outlet.open = str(body.open, outlet.open);
        if (body.close) outlet.close = str(body.close, outlet.close);
        if (body.active !== undefined) outlet.active = bool(body.active, outlet.active);
        return `${outlet.name} diperbarui`;
      }
      case 'owner.broadcast': {
        state.broadcast.unshift({ id: uid(), at: iso(), by: user.sub, title: str(body.title, 'Pengumuman'), body: str(body.body) });
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: 'Broadcast ke seluruh outlet', scope: 'HQ' });
        return 'Broadcast terkirim ke 15 outlet';
      }
      case 'owner.alert.ack': {
        const alert = state.alerts.find((item) => item.id === str(body.id));
        if (!alert) throw new BadRequestException('Alert tidak ditemukan');
        alert.ack = true;
        return 'Alert ditandai selesai';
      }
      case 'owner.comment.add': {
        state.comments.unshift({ id: uid(), at: iso(), by: user.sub, text: str(body.text) });
        return 'Komentar ditambahkan';
      }
      case 'owner.bookmark.add': {
        state.bookmarks.push({ id: uid(), label: str(body.label, 'Tampilan tersimpan') });
        return 'Tampilan disimpan';
      }
      case 'owner.sign': {
        const approvalId = str(body.approvalId);
        const kpi = state.kpiApprovals.find((item) => item.id === approvalId);
        if (kpi) kpi.signed = true;
        const outletApproval = [...this.outletStates.values()].flatMap((item) => item.approvals).find((item) => item.id === approvalId);
        if (outletApproval) outletApproval.signature = user.sub;
        if (!kpi && !outletApproval) throw new BadRequestException('Approval tidak ditemukan');
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: `Tanda tangan digital ${approvalId}`, scope: 'HQ' });
        return 'Tanda tangan digital tersimpan (audit-ready)';
      }
      case 'owner.config': {
        if (body.tax !== undefined) state.config.tax = Math.max(0, Math.min(30, num(body.tax, state.config.tax)));
        if (body.service !== undefined) state.config.service = Math.max(0, Math.min(30, num(body.service, state.config.service)));
        if (body.pointsPer !== undefined) state.config.pointsPer = Math.max(1000, num(body.pointsPer, state.config.pointsPer));
        if (body.promoMax !== undefined) state.config.promoMax = Math.max(0, num(body.promoMax, state.config.promoMax));
        return 'Konfigurasi pajak, service, dan poin diperbarui';
      }
      case 'owner.session.revoke': {
        state.sessions = state.sessions.filter((item) => item.id !== str(body.id));
        return 'Sesi dicabut';
      }
      case 'hrd.applicant.add': {
        const applicant: Applicant = {
          id: `app-${uid()}`,
          name: str(body.name, 'Kandidat baru'),
          role: str(body.role, 'Waiter'),
          outletCode: str(body.outletCode, 'KZ-GI'),
          stage: 'applied',
          appliedAt: day(),
          cv: true
        };
        state.applicants.unshift(applicant);
        return `${applicant.name} masuk pipeline`;
      }
      case 'hrd.applicant.stage': {
        const applicant = state.applicants.find((item) => item.id === str(body.id));
        if (!applicant) throw new BadRequestException('Pelamar tidak ditemukan');
        applicant.stage = str(body.stage, applicant.stage) as Applicant['stage'];
        return `${applicant.name} → ${applicant.stage}`;
      }
      case 'hrd.job.create': {
        state.jobs.unshift({
          id: `job-${uid()}`,
          title: str(body.title, 'Posisi baru'),
          outletCode: str(body.outletCode, 'KZ-GI'),
          quota: Math.max(1, num(body.quota, 1)),
          applicants: 0,
          active: true,
          postedAt: day()
        });
        return 'Lowongan dipublikasikan';
      }
      case 'hrd.job.toggle': {
        const job = state.jobs.find((item) => item.id === str(body.id));
        if (!job) throw new BadRequestException('Lowongan tidak ditemukan');
        job.active = !job.active;
        return `${job.title} ${job.active ? 'dibuka' : 'ditutup'}`;
      }
      case 'hrd.interview.add': {
        const applicant = state.applicants.find((item) => item.id === str(body.applicantId));
        if (!applicant) throw new BadRequestException('Pelamar tidak ditemukan');
        state.interviews.unshift({
          id: `int-${uid()}`,
          applicantId: applicant.id,
          applicantName: applicant.name,
          at: str(body.at, `${day(-1)}T10:00:00.000Z`),
          mode: str(body.mode, 'onsite') === 'online' ? 'online' : 'onsite',
          interviewer: str(body.interviewer, 'HRD')
        });
        return `Interview ${applicant.name} dijadwalkan`;
      }
      case 'hrd.employee.add': {
        const ROLE_PREFIX: Record<string, { prefix: string; label: string }> = {
          waiter: { prefix: 'WTR', label: 'Waiter' },
          kasir: { prefix: 'KSR', label: 'Kasir' },
          chef: { prefix: 'CHF', label: 'Chef' },
          inventory: { prefix: 'INV', label: 'Inventory' },
          manajer: { prefix: 'MGR', label: 'Manajer' },
          finance: { prefix: 'FIN', label: 'Finance' }
        };
        const role = str(body.role, 'waiter');
        const meta = ROLE_PREFIX[role];
        if (!meta) throw new BadRequestException('Peran tidak dikenali. Pilih waiter, kasir, chef, inventory, manajer, atau finance.');

        const outletCode = str(body.outletCode, 'KZ-GI').toUpperCase();
        const outlet = outlets.find((item) => item.code === outletCode);
        if (!outlet) throw new BadRequestException('Outlet tidak ditemukan');
        const short = outletCode.replace('KZ-', '');

        let id = str(body.id, '').toUpperCase();
        if (id) {
          if (!/^KZ-[A-Z]{2,6}-[A-Z]{3}\d{2}$/.test(id)) {
            throw new BadRequestException('Format ID harus KZ-OUTLET-AWALANNN, contoh KZ-GI-WTR12.');
          }
          if (!id.startsWith(`KZ-${short}-${meta.prefix}`)) {
            throw new BadRequestException(`ID untuk ${meta.label} harus memakai awalan KZ-${short}-${meta.prefix}.`);
          }
          if (state.employees.some((item) => item.id === id)) {
            throw new BadRequestException(`ID ${id} sudah dipakai karyawan lain.`);
          }
        } else {
          let next = 1;
          while (state.employees.some((item) => item.id === `KZ-${short}-${meta.prefix}${String(next).padStart(2, '0')}`)) next += 1;
          id = `KZ-${short}-${meta.prefix}${String(next).padStart(2, '0')}`;
        }

        const pin = str(body.pin, '123456');
        if (!/^\d{6}$/.test(pin)) throw new BadRequestException('PIN harus 6 digit angka.');

        const employee: StaffMember = {
          id,
          name: str(body.name, 'Karyawan baru'),
          jabatan: str(body.jabatan, meta.label),
          role: role as StaffRole,
          outletCode,
          status: 'active',
          joinedAt: day(),
          phone: str(body.phone),
          shift: 'pagi',
          baseSalary: Math.max(1_000_000, num(body.baseSalary, 4_800_000))
        };
        this.auth.setStaffPin(employee.id, pin);
        state.employees.unshift(employee);
        this.persistedEmployees.unshift(employee);
        this.savePersistedEmployees();
        state.payslips.unshift({
          id: `slip-${uid()}`,
          employeeId: employee.id,
          employeeName: employee.name,
          outletCode: employee.outletCode,
          period: day().slice(0, 7),
          base: employee.baseSalary,
          allowance: 450_000,
          overtime: 0,
          bonus: 0,
          deduction: 180_000,
          net: employee.baseSalary + 450_000 - 180_000,
          status: 'draft'
        });
        return `${employee.name} ditambahkan sebagai ${employee.jabatan} dengan ID ${employee.id}. Karyawan masuk di /staff/login memakai ID ini dan PIN ${pin}.`;
      }
      case 'hrd.pin.reset': {
        const employee = this.findEmployee(str(body.id));
        if (!employee) throw new BadRequestException('Karyawan tidak ditemukan');
        const pin = String(randomInt(100000, 999999));
        this.auth.setStaffPin(employee.id, pin);
        this.auth.clearPinLock(employee.id);
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: `Reset PIN ${employee.name}`, scope: employee.outletCode });
        return `PIN baru untuk ${employee.name} (${employee.id}): ${pin}. Berikan ke karyawan sekarang, PIN ini tidak ditampilkan lagi.`;
      }
      case 'hrd.employee.update': {
        const employee = state.employees.find((item) => item.id === str(body.id));
        if (!employee) throw new BadRequestException('Karyawan tidak ditemukan');
        if (body.name) employee.name = str(body.name, employee.name);
        if (body.jabatan) employee.jabatan = str(body.jabatan, employee.jabatan);
        if (body.baseSalary !== undefined) employee.baseSalary = Math.max(1_000_000, num(body.baseSalary, employee.baseSalary));
        this.savePersistedEmployees();
        return `${employee.name} diperbarui`;
      }
      case 'hrd.employee.delete': {
        const employee = this.findEmployee(str(body.id));
        if (!employee) throw new BadRequestException('Karyawan tidak ditemukan');
        const key = employee.id.toUpperCase();
        this.persistedEmployees = this.persistedEmployees.filter((item) => item.id.toUpperCase() !== key);
        this.savePersistedEmployees();
        state.employees = state.employees.filter((item) => item.id.toUpperCase() !== key);
        for (const outletState of this.outletStates.values()) {
          outletState.staff = outletState.staff.filter((item) => item.id.toUpperCase() !== key);
          outletState.schedule = outletState.schedule.filter((item) => item.employeeId.toUpperCase() !== key);
          this.persistOutlet(outletState);
        }
        this.auth.removeStaffPin(key);
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: `Hapus akun ${employee.name} (${employee.id})`, scope: employee.outletCode });
        return `Akun ${employee.name} (${employee.id}) dihapus. PIN-nya juga dihapus.`;
      }
      case 'hrd.employee.offboard': {
        const employee = this.findEmployee(str(body.id));
        if (!employee) throw new BadRequestException('Karyawan tidak ditemukan');
        employee.status = 'offboarded';
        this.savePersistedEmployees();
        // PIN ikut dihapus supaya akun lama tidak meninggalkan data dan tidak bisa dipakai login.
        this.auth.removeStaffPin(employee.id);
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: `Offboarding ${employee.name}`, scope: employee.outletCode });
        return `${employee.name} dinonaktifkan`;
      }
      case 'hrd.training.toggle': {
        const training = state.trainings.find((item) => item.id === str(body.id));
        if (!training) throw new BadRequestException('Pelatihan tidak ditemukan');
        training.done = !training.done;
        return `${training.name} ${training.done ? 'selesai' : 'dibuka kembali'}`;
      }
      case 'hrd.contract.renew': {
        const contract = state.contracts.find((item) => item.id === str(body.id));
        if (!contract) throw new BadRequestException('Kontrak tidak ditemukan');
        contract.until = str(body.until, day(-365));
        contract.status = 'active';
        return `Kontrak ${contract.employeeName} diperpanjang`;
      }
      case 'hrd.warning.add': {
        const employee = state.employees.find((item) => item.id === str(body.employeeId));
        if (!employee) throw new BadRequestException('Karyawan tidak ditemukan');
        state.warnings.unshift({ id: `warn-${uid()}`, employeeId: employee.id, employeeName: employee.name, type: str(body.type, 'Teguran'), note: str(body.note), at: day() });
        return `Surat ${str(body.type, 'teguran')} untuk ${employee.name} dibuat`;
      }
      case 'hrd.payroll.generate': {
        const period = str(body.period, day().slice(0, 7));
        const rows = state.employees.filter((employee) => employee.status === 'active').slice(0, 30).map((employee) => {
          const allowance = 450_000;
          const overtime = Math.round(Math.random() * 400_000);
          const bonus = Math.round(Math.random() * 600_000);
          const deduction = 180_000;
          return {
            id: `slip-${uid()}`,
            employeeId: employee.id,
            employeeName: employee.name,
            outletCode: employee.outletCode,
            period,
            base: employee.baseSalary,
            allowance,
            overtime,
            bonus,
            deduction,
            net: employee.baseSalary + allowance + overtime + bonus - deduction,
            status: 'draft' as const
          };
        });
        state.payslips = [...rows, ...state.payslips.filter((item) => item.period !== period)];
        return `Payroll ${period} dibuat untuk ${rows.length} karyawan`;
      }
      case 'hrd.payroll.finalize': {
        state.payslips.forEach((item) => (item.status = 'final'));
        return 'Seluruh slip gaji difinalisasi';
      }
      case 'mkt.campaign.add': {
        state.campaigns.unshift({
          id: `cmp-${uid()}`,
          name: str(body.name, 'Kampanye baru'),
          channel: str(body.channel, 'Beranda'),
          segment: str(body.segment, 'Semua member'),
          status: 'draft',
          reach: 0,
          redemption: 0,
          spend: 0,
          budget: Math.max(0, num(body.budget, 5_000_000)),
          from: day(),
          to: day(-14),
          variants: [],
          abWinner: null
        });
        return 'Kampanye dibuat sebagai draft';
      }
      case 'mkt.campaign.status': {
        const campaign = state.campaigns.find((item) => item.id === str(body.id));
        if (!campaign) throw new BadRequestException('Kampanye tidak ditemukan');
        campaign.status = str(body.status, campaign.status) as Campaign['status'];
        return `${campaign.name} → ${campaign.status}`;
      }
      case 'mkt.campaign.duplicate': {
        const campaign = state.campaigns.find((item) => item.id === str(body.id));
        if (!campaign) throw new BadRequestException('Kampanye tidak ditemukan');
        state.campaigns.unshift({ ...campaign, id: `cmp-${uid()}`, name: `${campaign.name} (salinan)`, status: 'draft', reach: 0, redemption: 0, spend: 0, abWinner: null });
        return `${campaign.name} diduplikasi`;
      }
      case 'mkt.campaign.budget': {
        const campaign = state.campaigns.find((item) => item.id === str(body.id));
        if (!campaign) throw new BadRequestException('Kampanye tidak ditemukan');
        campaign.budget = Math.max(0, num(body.budget, campaign.budget));
        campaign.spend = Math.max(0, num(body.spend, campaign.spend));
        return 'Budget kampanye diperbarui';
      }
      case 'mkt.promo.add': {
        const code = str(body.code, `KIZUNA${Math.floor(Math.random() * 900 + 100)}`).toUpperCase();
        state.promos.unshift({
          id: `pr-${uid()}`,
          code,
          type: str(body.type, 'percent') as PromoCode['type'],
          value: Math.max(0, num(body.value, 10)),
          target: str(body.target, 'Semua outlet'),
          quota: Math.max(1, num(body.quota, 1000)),
          used: 0,
          active: true,
          until: str(body.until, day(-30))
        });
        return `Kode ${code} dibuat`;
      }
      case 'mkt.promo.toggle': {
        const promo = state.promos.find((item) => item.id === str(body.id));
        if (!promo) throw new BadRequestException('Promo tidak ditemukan');
        promo.active = !promo.active;
        return `${promo.code} ${promo.active ? 'aktif' : 'nonaktif'}`;
      }
      case 'mkt.promo.generate': {
        const count = Math.max(1, Math.min(50, num(body.count, 10)));
        const prefix = str(body.prefix, 'KZN').toUpperCase();
        for (let i = 0; i < count; i += 1) {
          state.promos.unshift({
            id: `pr-${uid()}`,
            code: `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
            type: 'percent',
            value: Math.max(1, num(body.value, 10)),
            target: str(body.target, 'Semua outlet'),
            quota: Math.max(1, num(body.quotaPerCode, 1)),
            used: 0,
            active: true,
            until: str(body.until, day(-30))
          });
        }
        return `${count} kode promo dibuat`;
      }
      case 'mkt.review.moderate': {
        const review = state.reviews.find((item) => item.id === str(body.id));
        if (!review) throw new BadRequestException('Ulasan tidak ditemukan');
        review.status = str(body.status, 'approved') as ReviewRow['status'];
        return `Ulasan ${review.name} → ${review.status}`;
      }
      case 'mkt.review.reply': {
        const review = state.reviews.find((item) => item.id === str(body.id));
        if (!review) throw new BadRequestException('Ulasan tidak ditemukan');
        review.reply = str(body.text);
        return `Balasan untuk ${review.name} disimpan`;
      }
      case 'mkt.content.save': {
        const block = state.content.find((item) => item.id === str(body.id));
        if (!block) throw new BadRequestException('Konten tidak ditemukan');
        block.value = str(body.value, block.value);
        return `${block.label} disimpan`;
      }
      case 'mkt.content.publish': {
        const block = state.content.find((item) => item.id === str(body.id));
        if (!block) throw new BadRequestException('Konten tidak ditemukan');
        block.published = bool(body.published, !block.published);
        return `${block.label} ${block.published ? 'dipublikasikan' : 'ditarik'}`;
      }
      case 'mkt.event.add': {
        state.events.unshift({
          id: `ev-${uid()}`,
          title: str(body.title, 'Event baru'),
          outletCode: str(body.outletCode, 'KZ-GI'),
          date: str(body.date, day(-7)),
          quota: Math.max(1, num(body.quota, 30)),
          booked: 0
        });
        return 'Event ditambahkan';
      }
      case 'mkt.event.book': {
        const event = state.events.find((item) => item.id === str(body.id));
        if (!event) throw new BadRequestException('Event tidak ditemukan');
        event.booked = Math.min(event.quota, event.booked + Math.max(1, num(body.qty, 1)));
        return `Booking ${event.title}: ${event.booked}/${event.quota}`;
      }
      case 'mkt.referral.toggle': {
        const referral = state.referrals.find((item) => item.id === str(body.id));
        if (!referral) throw new BadRequestException('Program referral tidak ditemukan');
        referral.active = !referral.active;
        return `${referral.name} ${referral.active ? 'aktif' : 'nonaktif'}`;
      }
      case 'mkt.budget': {
        state.budget.spent = Math.max(0, num(body.spent, state.budget.spent));
        state.budget.total = Math.max(1, num(body.total, state.budget.total));
        return 'Realisasi budget diperbarui';
      }
      case 'mkt.flash': {
        state.flash = { title: str(body.title, state.flash.title), until: str(body.until, state.flash.until), active: bool(body.active, true) };
        return 'Flash promo diperbarui';
      }
      case 'mkt.calendar.add': {
        state.calendar.unshift({ id: `cal-${uid()}`, date: str(body.date, day()), title: str(body.title, 'Konten baru'), channel: str(body.channel, 'Instagram') });
        return 'Konten masuk kalender';
      }
      case 'mkt.ab.setWinner': {
        const campaign = state.campaigns.find((item) => item.id === str(body.id));
        if (!campaign) throw new BadRequestException('Kampanye tidak ditemukan');
        campaign.abWinner = str(body.variant, 'A');
        return `Varian ${campaign.abWinner} ditetapkan sebagai pemenang`;
      }
      case 'owner.kpiTarget': {
        const code = str(body.code).toUpperCase();
        const row = state.kpiTargets.find((item) => item.code === code);
        if (!row) throw new BadRequestException('Outlet tidak ditemukan');
        row.revenue = Math.max(0, num(body.revenue, row.revenue));
        row.orders = Math.max(0, num(body.orders, row.orders));
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: `Target ${code} → ${row.revenue}`, scope: code });
        return `Target ${code} disimpan`;
      }
      case 'owner.po.sign': {
        const id = str(body.id);
        let approved = '';
        for (const outletState of this.outletStates.values()) {
          const approval = outletState.approvals.find((item) => item.id === id && item.type === 'po');
          if (!approval) continue;
          approval.status = 'approved';
          approval.decidedBy = user.sub;
          approval.signature = user.sub;
          const po = outletState.purchaseOrders.find((item) => item.id === approval.ref);
          if (po) {
            po.status = 'approved';
            po.approvedBy = user.sub;
            approved = `${po.code} · ${outletState.code}`;
          } else {
            approved = `${approval.title} · ${outletState.code}`;
          }
        }
        if (!approved) throw new BadRequestException('Approval PO tidak ditemukan');
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: `Tanda tangan PO ${approved}`, scope: 'HQ' });
        return `PO ${approved} ditandatangani owner`;
      }
      case 'owner.permission.set': {
        const role = str(body.role);
        const modules = normalizeModules(body.modules);
        const row = state.rbac.find((item) => item.role === role);
        if (!row) throw new BadRequestException('Peran tidak ditemukan');
        row.modules = modules;
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: `Izin peran ${role} diubah`, scope: 'HQ' });
        return `Izin peran ${role} disimpan (${modules.length} modul)`;
      }
      case 'hrd.payslip.tax': {
        const period = str(body.period, day().slice(0, 7));
        const rows = state.payslips.filter((item) => item.period === period);
        if (!rows.length) throw new BadRequestException('Belum ada slip untuk periode ini');
        for (const slip of rows) {
          slip.bpjs = Math.round(slip.base * 0.04);
          const taxable = Math.max(0, slip.base + slip.allowance + slip.overtime + slip.bonus - slip.bpjs);
          slip.pph21 = Math.round(taxable * 0.05);
          slip.net = Math.max(0, slip.base + slip.allowance + slip.overtime + slip.bonus - slip.deduction - slip.bpjs - slip.pph21);
        }
        return `PPh 21 dan BPJS ${period} dihitung untuk ${rows.length} slip`;
      }
      case 'hrd.payslip.send': {
        const period = str(body.period, day().slice(0, 7));
        const rows = state.payslips.filter((item) => item.period === period);
        if (!rows.length) throw new BadRequestException('Belum ada slip untuk periode ini');
        const sentAt = iso();
        rows.forEach((slip) => (slip.sentAt = sentAt));
        // Portal staf membaca toko yang sama, jadi slip ini langsung muncul di halaman slip gaji karyawan.
        const published = publishSlips(
          rows.map((slip) => ({
            id: slip.id,
            employeeId: slip.employeeId,
            employeeName: slip.employeeName,
            outletCode: slip.outletCode,
            period: slip.period,
            base: slip.base,
            allowance: slip.allowance,
            overtime: slip.overtime,
            bonus: slip.bonus,
            deduction: slip.deduction,
            pph21: slip.pph21 ?? 0,
            bpjs: slip.bpjs ?? 0,
            net: slip.net,
            sentAt
          }))
        );
        return `${published} slip gaji ${period} dikirim ke portal staf`;
      }
      case 'hrd.review.add': {
        const employee = state.employees.find((item) => item.id === str(body.employeeId));
        if (!employee) throw new BadRequestException('Karyawan tidak ditemukan');
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: `Evaluasi kinerja ${employee.name} · skor ${num(body.score, 80)}`, scope: employee.outletCode });
        return `Evaluasi ${employee.name} dicatat`;
      }
      case 'hrd.mutation': {
        const employee = state.employees.find((item) => item.id === str(body.employeeId));
        if (!employee) throw new BadRequestException('Karyawan tidak ditemukan');
        const before = `${employee.jabatan} · ${employee.outletCode}`;
        if (body.jabatan) employee.jabatan = str(body.jabatan, employee.jabatan);
        if (body.outletCode) employee.outletCode = str(body.outletCode, employee.outletCode).toUpperCase();
        this.savePersistedEmployees();
        state.audit.unshift({ id: uid(), at: iso(), actor: user.sub, action: `Mutasi ${employee.name}: ${before} → ${employee.jabatan} · ${employee.outletCode}`, scope: employee.outletCode });
        return `${employee.name} dimutasi ke ${employee.jabatan} · ${employee.outletCode}`;
      }
      case 'hrd.contract.doc': {
        const contract = state.contracts.find((item) => item.id === str(body.id));
        if (!contract) throw new BadRequestException('Kontrak tidak ditemukan');
        contract.doc = str(body.doc);
        return `Dokumen ${contract.doc} dilampirkan`;
      }
      case 'hrd.certificate': {
        state.trainings.unshift({ id: `trn-${uid()}`, name: str(body.name, 'Sertifikasi baru'), category: str(body.category, 'Halal'), attendees: 0, done: false });
        return 'Sertifikasi dicatat beserta masa berlakunya';
      }

      default:
        throw new BadRequestException(`Aksi ${action} tidak dikenali`);
    }
  }

  /* ------------------------------ entrypoints ----------------------------- */

  performOutlet(code: string, action: string, body: Record<string, unknown>, user: SessionUser) {
    const normalized = code.toUpperCase();
    const outlet = outlets.find((item) => item.code === normalized);
    if (!outlet) throw new BadRequestException('Outlet tidak ditemukan');

    const centralRole = ['owner', 'hrd', 'marketing'].includes(user.role);
    if (centralRole) throw new ForbiddenException('Portal pusat hanya dapat melihat outlet (read-only)');
    if (!user.outletCode || user.outletCode.toUpperCase() !== normalized) {
      throw new ForbiddenException('Anda hanya dapat mengubah outlet sendiri');
    }

    const role = user.role;
    const prefix = Object.keys(ACTION_MODULE).find((key) => action.startsWith(key));
    if (!prefix) throw new BadRequestException(`Aksi ${action} tidak dikenali`);
    const module = ACTION_MODULE[prefix]!;
    if (!this.permissionKeys(role).includes(module)) {
      throw new ForbiddenException(`Peran ${role} tidak punya izin modul ${moduleLabel(module)}`);
    }
    if (action.startsWith('schedule.') && !['add', 'remove', 'publish', 'swap'].some((verb) => action === `schedule.${verb}`)) {
      throw new BadRequestException('Aksi jadwal tidak dikenali');
    }

    const message = this.applyOutlet(normalized, action, body, user);
    this.persistOutlet(this.stateFor(normalized));
    return message;
  }

  performCentral(action: string, body: Record<string, unknown>, user: SessionUser) {
    if (!['owner', 'hrd', 'marketing'].includes(user.role)) {
      throw new ForbiddenException('Portal pusat khusus owner, HRD, dan marketing');
    }
    if (!user.outletCode) throw new ForbiddenException('Sesi pusat tidak valid');
    const message = this.applyCentral(action, body, user);
    this.persistCentral();
    // Sebagian aksi pusat ikut mengubah approval outlet, jadi simpan juga state outlet.
    for (const state of this.outletStates.values()) this.persistOutlet(state);
    return message;
  }

  get firstOutletCode() {
    return this.firstOutlet();
  }
}

@Controller('ops')
export class OpsController {
  constructor(
    private readonly ops: OpsService,
    private readonly auth: AuthService
  ) {}

  private staff(req: CookieRequest): SessionUser {
    const user = this.auth.session(requestCookie(req, ACCESS_COOKIE));
    if (user.kind !== 'staff') throw new ForbiddenException('Khusus karyawan');
    return user;
  }

  @Get('permissions/me')
  myPermissions(@Req() req: CookieRequest) {
    const user = this.staff(req);
    return { role: user.role, modules: this.ops.permissionKeys(user.role) };
  }

  @Get('outlet/:code/board')
  board(@Param('code') code: string, @Req() req: CookieRequest) {
    const user = this.staff(req);
    const centralRole = ['owner', 'hrd', 'marketing'].includes(user.role);
    if (!centralRole && user.outletCode?.toUpperCase() !== code.toUpperCase()) {
      throw new ForbiddenException('Anda hanya dapat melihat outlet sendiri');
    }
    return this.ops.board(code.toUpperCase());
  }

  @Post('outlet/:code/action')
  action(@Param('code') code: string, @Body() body: Record<string, unknown>, @Req() req: CookieRequest) {
    const user = this.staff(req);
    return { ok: true, message: this.ops.performOutlet(code, str(body.action), body, user) };
  }

  @Get('hq/board')
  hqBoard(@Req() req: CookieRequest) {
    const user = this.staff(req);
    if (!['owner', 'hrd', 'marketing'].includes(user.role)) {
      throw new ForbiddenException('Dashboard pusat hanya untuk owner, HRD, dan marketing');
    }
    return this.ops.centralBoard();
  }

  @Post('hq/action')
  hqAction(@Body() body: Record<string, unknown>, @Req() req: CookieRequest) {
    const user = this.staff(req);
    return { ok: true, message: this.ops.performCentral(str(body.action), body, user) };
  }
}

@Module({ imports: [AuthModule, OrdersModule, OutletBridgeModule], controllers: [OpsController], providers: [OpsService], exports: [OpsService] })
export class OpsModule {}
