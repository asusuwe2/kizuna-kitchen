export type TableStatus = 'empty' | 'seated' | 'ordering' | 'ready_pay' | 'cleaning';
export type TicketStatus = 'queued' | 'cooking' | 'ready' | 'served';
export type PoStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'shipped' | 'partial' | 'received';

export interface RestaurantTable {
  id: string;
  label: string;
  zone: string;
  seats: number;
  status: TableStatus;
  since: string | null;
  server: string | null;
}

export interface PosLine {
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

export interface PosOrder {
  id: string;
  table: string;
  guests: number;
  waiter: string;
  openedAt: string;
  status: 'open' | 'sent' | 'ready_pay' | 'paid' | 'void';
  lines: PosLine[];
  service?: 'dinein' | 'takeaway' | 'delivery';
  paymentMethod?: string;
  paidAt?: string;
  tip?: number;
  discount?: { kind: 'percent' | 'amount'; value: number; reason: string; approved: boolean };
}

export interface Ticket {
  id: string;
  orderId: string;
  table: string;
  station: string;
  createdAt: string;
  status: TicketStatus;
  cook: string | null;
  readyAt?: string | null;
  servedAt?: string | null;
  items: { lineId: string; menuId?: string; name: string; qty: number; note: string; allergy: boolean; ready: boolean }[];
}

export interface Ingredient {
  id: string;
  name: string;
  unit: string;
  qty: number;
  min: number;
  price: number;
  expiry: string | null;
  halalCert: boolean;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  halalCert: boolean;
  certExpiry: string;
  score: number;
  leadDays: number;
  prices: Record<string, number>;
}

export interface PoItem {
  ingredientId: string;
  name: string;
  qty: number;
  receivedQty: number;
  unit: string;
  price: number;
}

export interface PurchaseOrder {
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

export interface ReservationRow {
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

export interface BatchRow {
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

export interface StaffReviewRow {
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

export interface TempLogRow {
  id: string;
  unit: string;
  temp: number;
  at: string;
  by: string;
  ok: boolean;
}

export interface OutletReports {
  menu: { menuId: string; name: string; qty: number; revenue: number; cost: number; margin: number }[];
  hourly: { hour: number; orders: number; revenue: number }[];
  byTable: { table: string; orders: number; revenue: number; guests: number }[];
  waiterPerf: { waiter: string; orders: number; revenue: number; tips: number; guests: number }[];
  settlement: { method: string; amount: number }[];
  variance: { ingredientId: string; name: string; unit: string; actual: number; theory: number; diff: number }[];
  supplierAging: { code: string; supplier: string; amount: number; status: string; ageDays: number; invoice: string | null }[];
  finance: { revenue: number; cogs: number; grossMargin: number; wasteCost: number; tips: number; tax: number; service: number; profit: number };
  prepTime: { rows: { station: string; table: string; minutes: number; late: boolean }[]; byStation: { station: string; tickets: number; late: number; avgMinutes: number; total: number }[]; avgAll: number };
}

export interface CashMovement {
  id: string;
  type: 'sale' | 'in' | 'out' | 'refund' | 'tip';
  label: string;
  amount: number;
  method: string;
  at: string;
  ref?: string;
}

export interface CashSession {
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

export interface Approval {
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
}

export interface StaffMember {
  id: string;
  name: string;
  jabatan: string;
  role: string;
  outletCode: string;
  status: 'active' | 'offboarded';
  joinedAt: string;
  phone: string;
  shift: string;
  baseSalary: number;
}

export interface ScheduleRow {
  id: string;
  employeeId: string;
  employeeName: string;
  role: string;
  date: string;
  shift: 'pagi' | 'siang' | 'malam';
  published: boolean;
}

export interface NotificationRow {
  id: string;
  at: string;
  title: string;
  body: string;
  read: boolean;
}

export interface OutletBoard {
  outlet: { code: string; name: string; mall: string; city: string; floor: string; phone: string };
  tables: RestaurantTable[];
  pos: PosOrder[];
  kds: {
    tickets: Ticket[];
    soldOut: string[];
    handover: string;
    prep: { label: string; done: boolean }[];
  };
  inventory: {
    ingredients: Ingredient[];
    suppliers: Supplier[];
    purchaseOrders: PurchaseOrder[];
    waste: { id: string; name: string; qty: number; unit: string; reason: string; cost: number; at: string; by: string }[];
    transfers: { id: string; name: string; qty: number; unit: string; from: string; to: string; status: string; at: string }[];
    movements: { id: string; name: string; qty: number; type: string; reason: string; at: string }[];
    budget: { monthly: number; used: number };
    recipes: Record<string, { ingredientId: string; qty: number }[]>;
    customRecipes: string[];
  };
  cash: {
    session: CashSession;
    history: CashSession[];
    totals: { sales: number; tips: number; cashIn: number; cashOut: number; refunds: number; expected: number; counted: number | null };
  };
  approvals: Approval[];
  logbook: { id: string; at: string; by: string; tag: string; text: string }[];
  announcements: { id: string; at: string; by: string; title: string; body: string }[];
  assets: { id: string; name: string; qty: number; condition: 'baik' | 'rusak' | 'hilang'; note: string }[];
  checklist: { opening: { label: string; done: boolean }[]; closing: { label: string; done: boolean }[] };
  complaints: { id: string; at: string; table: string; text: string; status: 'open' | 'resolved'; resolution: string; slaMinutes: number }[];
  schedule: ScheduleRow[];
  staff: StaffMember[];
  sales: { day: string; revenue: number; orders: number }[];
  notifications: NotificationRow[];
  reservations: ReservationRow[];
  tempLogs: TempLogRow[];
  batches: BatchRow[];
  menuSales: { id: string; menuId: string; name: string; qty: number; revenue: number; cost: number; table: string; waiter: string; guests: number; method: string; tip: number; hour: number; at: string }[];
  reviews: StaffReviewRow[];
  target: { daily: number; monthly: number; updatedAt: string };
  reports: OutletReports;
  totals: {
    revenueToday: number;
    ordersToday: number;
    openOrders: number;
    lowStock: number;
    pendingApprovals: number;
  };
}

export interface KpiRow {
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

export interface Campaign {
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

export interface PromoCode {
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

export interface ReviewRow {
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

export interface CentralBoard {
  masterMenu: { id: string; name: string; category: string; price: number; active: boolean; popular: boolean }[];
  outletSettings: { code: string; name: string; open: string; close: string; active: boolean }[];
  kpis: KpiRow[];
  trend: { day: string; revenue: number; orders: number }[];
  alerts: { id: string; level: 'critical' | 'warning' | 'info'; title: string; body: string; ack: boolean }[];
  audit: { id: string; at: string; actor: string; action: string; scope: string }[];
  sessions: { id: string; actor: string; device: string; city: string; at: string }[];
  bookmarks: { id: string; label: string }[];
  comments: { id: string; by: string; text: string; at: string }[];
  broadcast: { id: string; at: string; by: string; title: string; body: string }[];
  config: { tax: number; service: number; pointsPer: number; promoMax: number };
  kpiApprovals: { id: string; title: string; amount: number; signed: boolean }[];
  kpiTargets: { code: string; revenue: number; orders: number }[];
  poApprovals: { id: string; title: string; detail: string; amount: number; outletCode: string; at: string }[];
  consolidation: { code: string; name: string; city: string; revenue: number; target: number; achieve: number; orders: number; rating: number; manager: string }[];
  customers: {
    members: number;
    repeatRate: number;
    churn: number;
    avgSpend: number;
    cohorts: { cohort: string; size: number; m1: number; m2: number; m3: number }[];
    segments: { id: string; name: string; members: number; rule: string }[];
  };
  rbac: { role: string; modules: string[] }[];
  employees: StaffMember[];
  applicants: { id: string; name: string; role: string; outletCode: string; stage: string; appliedAt: string; cv: boolean }[];
  jobs: { id: string; title: string; outletCode: string; quota: number; applicants: number; active: boolean; postedAt: string }[];
  interviews: { id: string; applicantId: string; applicantName: string; at: string; mode: string; interviewer: string }[];
  trainings: { id: string; name: string; category: string; attendees: number; done: boolean }[];
  contracts: { id: string; employeeId: string; employeeName: string; outletCode: string; until: string; status: 'active' | 'expiring'; doc?: string | null }[];
  warnings: { id: string; employeeId: string; employeeName: string; type: string; note: string; at: string }[];
  payslips: {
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
  }[];
  campaigns: Campaign[];
  promos: PromoCode[];
  content: { id: string; key: string; label: string; value: string; published: boolean }[];
  reviews: ReviewRow[];
  segments: { id: string; name: string; members: number; rule: string }[];
  events: { id: string; title: string; outletCode: string; date: string; quota: number; booked: number }[];
  calendar: { id: string; date: string; title: string; channel: string }[];
  funnel: { step: string; value: number }[];
  growth: { month: string; members: number; churn: number }[];
  cohort: { cohort: string; size: number; m1: number; m2: number; m3: number }[];
  referrals: { id: string; name: string; invites: number; converted: number; active: boolean }[];
  flash: { title: string; until: string; active: boolean };
  budget: { total: number; spent: number };
  totals: {
    revenueMonth: number;
    outlets: number;
    employees: number;
    activeCampaigns: number;
    pendingReviews: number;
    criticalAlerts: number;
    payrollNet: number;
    members: number;
  };
}
