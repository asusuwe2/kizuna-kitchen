/**
 * Generator diagram draw.io untuk Kizuna Kitchen.
 * Sumber data: packages/db/src/schema.ts (34 tabel).
 * Output:
 *   docs/diagram/01-erd-kizuna.drawio              (Chen: entitas, atribut, relasi)
 *   docs/diagram/02-transformasi-erd-ke-lrs.drawio (atribut masuk ke entitas + relasi)
 *   docs/diagram/03-lrs-kizuna.drawio              (tabel LRS, PK/FK, kardinalitas)
 *
 * Jalankan: bun scripts/gen-diagrams.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = 'docs/diagram';

/* ------------------------------------------------------------------ */
/* 1. Data tabel (kolom: [nama, 'PK'|'FK'|''])                         */
/* ------------------------------------------------------------------ */
const TABLES = [
  { n: 'roles', c: [['id', 'PK'], ['code'], ['name'], ['description']] },
  { n: 'users', c: [['id', 'PK'], ['role_id', 'FK'], ['email'], ['full_name'], ['phone'], ['avatar_url'], ['locale'], ['is_active'], ['deleted_at'], ['created_at'], ['updated_at']] },
  { n: 'otp_verifications', c: [['id', 'PK'], ['identifier'], ['code_hash'], ['purpose'], ['attempts'], ['expires_at'], ['consumed_at'], ['created_at']] },
  { n: 'notifications', c: [['id', 'PK'], ['user_id', 'FK'], ['type'], ['title'], ['body'], ['channel'], ['read_at'], ['created_at']] },
  { n: 'audit_logs', c: [['id', 'PK'], ['actor_user_id', 'FK'], ['action'], ['entity'], ['entity_id'], ['metadata'], ['ip_address'], ['created_at']] },
  { n: 'customer_accounts', c: [['id', 'PK'], ['member_code'], ['username'], ['email'], ['password_hash'], ['name'], ['phone'], ['birthday'], ['city'], ['address'], ['allergies'], ['spice'], ['points'], ['stamps'], ['joined_at'], ['email_verified_at'], ['created_at'], ['updated_at']] },
  { n: 'newsletter_subscribers', c: [['id', 'PK'], ['email'], ['subscribed_at']] },
  { n: 'outlets', c: [['id', 'PK'], ['code'], ['name'], ['mall'], ['city'], ['floor'], ['phone'], ['maps_embed_url'], ['open_time'], ['close_time'], ['created_at'], ['updated_at']] },
  { n: 'employees', c: [['id', 'PK'], ['user_id', 'FK'], ['outlet_id', 'FK'], ['kode_karyawan'], ['full_name'], ['jabatan'], ['role'], ['join_date'], ['is_active'], ['created_at'], ['updated_at']] },
  { n: 'shifts', c: [['id', 'PK'], ['name'], ['start_time'], ['end_time'], ['duration_hours']] },
  { n: 'schedules', c: [['id', 'PK'], ['employee_id', 'FK'], ['outlet_id', 'FK'], ['shift_id', 'FK'], ['work_date'], ['published_at'], ['created_at'], ['updated_at']] },
  { n: 'attendance', c: [['id', 'PK'], ['employee_id', 'FK'], ['outlet_id', 'FK'], ['schedule_id', 'FK'], ['date'], ['check_in_at'], ['check_out_at'], ['check_in_lat'], ['check_in_lng'], ['status'], ['created_at'], ['updated_at']] },
  { n: 'payrolls', c: [['id', 'PK'], ['employee_id', 'FK'], ['outlet_id', 'FK'], ['period'], ['gaji_pokok'], ['tunjangan'], ['potongan'], ['total_bersih'], ['sent_at'], ['created_at'], ['updated_at']] },
  { n: 'job_applicants', c: [['id', 'PK'], ['outlet_id', 'FK'], ['full_name'], ['email'], ['phone'], ['position'], ['cv_url'], ['stage'], ['notes'], ['created_at'], ['updated_at']] },
  { n: 'categories', c: [['id', 'PK'], ['slug'], ['name_id'], ['name_en'], ['name_ja'], ['sort_order']] },
  { n: 'menus', c: [['id', 'PK'], ['category_id', 'FK'], ['slug'], ['name_id'], ['name_en'], ['name_ja'], ['description_id'], ['description_en'], ['description_ja'], ['price'], ['image_url'], ['is_halal'], ['is_vegetarian'], ['is_available'], ['spicy_level'], ['calories'], ['created_at'], ['updated_at']] },
  { n: 'ingredients', c: [['id', 'PK'], ['name'], ['unit'], ['halal_cert_expiry'], ['created_at'], ['updated_at']] },
  { n: 'recipe_ingredients', c: [['menu_id', 'PK'], ['ingredient_id', 'PK'], ['quantity'], ['unit']] },
  { n: 'chef_profiles', c: [['id', 'PK'], ['employee_id', 'FK'], ['speciality'], ['years_experience'], ['signature_menu_id', 'FK'], ['bio'], ['photo_url'], ['created_at'], ['updated_at']] },
  { n: 'suppliers', c: [['id', 'PK'], ['name'], ['contact_name'], ['phone'], ['halal_cert_number'], ['halal_cert_expiry'], ['performance_score'], ['created_at'], ['updated_at']] },
  { n: 'outlet_stocks', c: [['id', 'PK'], ['outlet_id', 'FK'], ['ingredient_id', 'FK'], ['quantity'], ['minimum_quantity'], ['expiry_date'], ['created_at'], ['updated_at']] },
  { n: 'stock_movements', c: [['id', 'PK'], ['outlet_id', 'FK'], ['ingredient_id', 'FK'], ['type'], ['quantity'], ['reference'], ['created_by', 'FK'], ['created_at']] },
  { n: 'purchase_orders', c: [['id', 'PK'], ['outlet_id', 'FK'], ['supplier_id', 'FK'], ['requested_by', 'FK'], ['approved_by', 'FK'], ['status'], ['total'], ['expected_at'], ['approved_at'], ['created_at'], ['updated_at']] },
  { n: 'po_items', c: [['purchase_order_id', 'PK'], ['ingredient_id', 'PK'], ['quantity'], ['unit_price'], ['received_quantity']] },
  { n: 'restaurant_tables', c: [['id', 'PK'], ['outlet_id', 'FK'], ['code'], ['capacity'], ['status'], ['qr_token'], ['created_at'], ['updated_at']] },
  { n: 'reservations', c: [['id', 'PK'], ['code'], ['outlet_id', 'FK'], ['user_id', 'FK'], ['table_id', 'FK'], ['guest_name'], ['guest_email'], ['guest_phone'], ['reserved_at'], ['party_size'], ['status'], ['created_at'], ['updated_at']] },
  { n: 'orders', c: [['id', 'PK'], ['code'], ['outlet_id', 'FK'], ['user_id', 'FK'], ['employee_id', 'FK'], ['table_id', 'FK'], ['order_type'], ['status'], ['subtotal'], ['tax'], ['service_charge'], ['discount'], ['total'], ['notes'], ['payment_method'], ['payment_type'], ['created_at'], ['updated_at']] },
  { n: 'order_items', c: [['id', 'PK'], ['order_id', 'FK'], ['menu_id', 'FK'], ['quantity'], ['unit_price'], ['notes'], ['status'], ['created_at']] },
  { n: 'payments', c: [['id', 'PK'], ['order_id', 'FK'], ['method'], ['provider'], ['midtrans_id'], ['amount'], ['status'], ['paid_at'], ['raw_notification'], ['created_at'], ['updated_at']] },
  { n: 'kizuna_members', c: [['id', 'PK'], ['user_id', 'FK'], ['member_code'], ['tier'], ['points_balance'], ['stamps'], ['joined_at'], ['created_at'], ['updated_at']] },
  { n: 'point_transactions', c: [['id', 'PK'], ['member_id', 'FK'], ['order_id', 'FK'], ['type'], ['points'], ['description'], ['expires_at'], ['created_at']] },
  { n: 'promotions', c: [['id', 'PK'], ['code'], ['name'], ['discount_type'], ['discount_value'], ['max_discount'], ['min_spend'], ['starts_at'], ['ends_at'], ['quota'], ['used_count'], ['is_active'], ['created_at'], ['updated_at']] },
  { n: 'campaigns', c: [['id', 'PK'], ['name'], ['channel'], ['status'], ['budget'], ['spend'], ['starts_at'], ['ends_at'], ['created_by', 'FK'], ['created_at'], ['updated_at']] },
  { n: 'reviews', c: [['id', 'PK'], ['outlet_id', 'FK'], ['menu_id', 'FK'], ['user_id', 'FK'], ['order_id', 'FK'], ['rating'], ['comment'], ['photo_url'], ['is_moderated'], ['created_at']] }
];

const T = Object.fromEntries(TABLES.map((t) => [t.n, t]));

/* ------------------------------------------------------------------ */
/* 2. Relasi Chen: a -(la)- [nama] -(lb)- b                            */
/*    attrs: atribut relasi (untuk M:N / tabel asosiatif)              */
/* ------------------------------------------------------------------ */
const RELS = [
  { a: 'roles', b: 'users', n: 'dimiliki', la: '1', lb: 'N' },
  { a: 'users', b: 'employees', n: 'terhubung', la: '1', lb: '1' },
  { a: 'users', b: 'notifications', n: 'menerima', la: '1', lb: 'N' },
  { a: 'users', b: 'audit_logs', n: 'melakukan', la: '1', lb: 'N' },
  { a: 'users', b: 'campaigns', n: 'membuat', la: '1', lb: 'N' },
  { a: 'users', b: 'kizuna_members', n: 'menjadi anggota', la: '1', lb: '1' },
  { a: 'users', b: 'orders', n: 'memesan', la: '1', lb: 'N' },
  { a: 'users', b: 'reservations', n: 'membuat reservasi', la: '1', lb: 'N' },
  { a: 'users', b: 'reviews', n: 'menulis', la: '1', lb: 'N' },
  { a: 'outlets', b: 'employees', n: 'mempekerjakan', la: '1', lb: 'N' },
  { a: 'outlets', b: 'schedules', n: 'menyusun jadwal', la: '1', lb: 'N' },
  { a: 'outlets', b: 'attendance', n: 'mencatat absensi', la: '1', lb: 'N' },
  { a: 'outlets', b: 'payrolls', n: 'membayar gaji', la: '1', lb: 'N' },
  { a: 'outlets', b: 'job_applicants', n: 'menerima lamaran', la: '1', lb: 'N' },
  { a: 'outlets', b: 'outlet_stocks', n: 'menyimpan stok', la: '1', lb: 'N' },
  { a: 'outlets', b: 'stock_movements', n: 'mencatat mutasi', la: '1', lb: 'N' },
  { a: 'outlets', b: 'purchase_orders', n: 'mengajukan PO', la: '1', lb: 'N' },
  { a: 'outlets', b: 'restaurant_tables', n: 'memiliki meja', la: '1', lb: 'N' },
  { a: 'outlets', b: 'reservations', n: 'menerima reservasi', la: '1', lb: 'N' },
  { a: 'outlets', b: 'orders', n: 'melayani', la: '1', lb: 'N' },
  { a: 'outlets', b: 'reviews', n: 'mendapat ulasan', la: '1', lb: 'N' },
  { a: 'employees', b: 'schedules', n: 'dijadwalkan', la: '1', lb: 'N' },
  { a: 'shifts', b: 'schedules', n: 'mengisi', la: '1', lb: 'N' },
  { a: 'employees', b: 'attendance', n: 'absen', la: '1', lb: 'N' },
  { a: 'schedules', b: 'attendance', n: 'menjadi dasar', la: '1', lb: 'N' },
  { a: 'employees', b: 'payrolls', n: 'menerima gaji', la: '1', lb: 'N' },
  { a: 'employees', b: 'chef_profiles', n: 'memiliki profil koki', la: '1', lb: '1' },
  { a: 'menus', b: 'chef_profiles', n: 'menu andalan', la: '1', lb: 'N' },
  { a: 'categories', b: 'menus', n: 'mengelompokkan', la: '1', lb: 'N' },
  { a: 'menus', b: 'ingredients', n: 'mengandung', la: 'M', lb: 'N', attrs: ['quantity', 'unit'] },
  { a: 'suppliers', b: 'purchase_orders', n: 'memasok', la: '1', lb: 'N' },
  { a: 'purchase_orders', b: 'ingredients', n: 'berisi', la: 'M', lb: 'N', attrs: ['quantity', 'unit_price', 'received_quantity'] },
  { a: 'restaurant_tables', b: 'reservations', n: 'dipesan', la: '1', lb: 'N' },
  { a: 'restaurant_tables', b: 'orders', n: 'dipakai', la: '1', lb: 'N' },
  { a: 'orders', b: 'order_items', n: 'berisi', la: '1', lb: 'N' },
  { a: 'menus', b: 'order_items', n: 'tercatat pada', la: '1', lb: 'N' },
  { a: 'orders', b: 'payments', n: 'dibayar', la: '1', lb: '1' },
  { a: 'kizuna_members', b: 'point_transactions', n: 'mendapat poin', la: '1', lb: 'N' },
  { a: 'orders', b: 'point_transactions', n: 'menghasilkan poin', la: '1', lb: 'N' },
  { a: 'menus', b: 'reviews', n: 'diulas', la: '1', lb: 'N' },
  { a: 'orders', b: 'reviews', n: 'dinilai', la: '1', lb: 'N' },
  { a: 'ingredients', b: 'outlet_stocks', n: 'tersedia', la: '1', lb: 'N' },
  { a: 'ingredients', b: 'stock_movements', n: 'bergerak', la: '1', lb: 'N' },
  { a: 'employees', b: 'stock_movements', n: 'mencatat', la: '1', lb: 'N' },
  { a: 'employees', b: 'purchase_orders', n: 'mengajukan', la: '1', lb: 'N' },
  { a: 'employees', b: 'purchase_orders', n: 'menyetujui', la: '1', lb: 'N' },
  { a: 'employees', b: 'orders', n: 'melayani', la: '1', lb: 'N' }
];

/* Tabel asosiatif yang di ERD menjadi relasi M:N (PK gabungan, tanpa id sendiri) */
const ASSOC = new Set(['recipe_ingredients', 'po_items']);
const ERD_ENTITIES = TABLES.filter((t) => !ASSOC.has(t.n));

/* Posisi grid ERD: [kolom, baris] */
const GRID_POS = {
  roles: [0, 0], users: [1, 0], otp_verifications: [2, 0], notifications: [3, 0],
  audit_logs: [4, 0], customer_accounts: [5, 0], newsletter_subscribers: [6, 0],
  kizuna_members: [1, 1], campaigns: [2, 1], promotions: [3, 1], reviews: [4, 1],
  job_applicants: [5, 1], shifts: [6, 1],
  categories: [0, 2], menus: [1, 2], outlets: [3, 2], employees: [4, 2],
  chef_profiles: [5, 2], schedules: [6, 2],
  ingredients: [0, 3], point_transactions: [1, 3], orders: [2, 3], restaurant_tables: [3, 3],
  reservations: [4, 3], attendance: [5, 3], payrolls: [6, 3],
  suppliers: [0, 4], purchase_orders: [1, 4], stock_movements: [2, 4], outlet_stocks: [3, 4],
  order_items: [4, 4], payments: [5, 4]
};

/* Kolom untuk diagram transformasi & LRS */
const COLS = [
  ['roles', 'users', 'otp_verifications', 'notifications', 'audit_logs', 'customer_accounts', 'newsletter_subscribers'],
  ['outlets', 'employees', 'schedules', 'attendance', 'payrolls', 'job_applicants'],
  ['shifts', 'restaurant_tables', 'reservations', 'chef_profiles'],
  ['categories', 'menus', 'ingredients', 'recipe_ingredients'],
  ['suppliers', 'purchase_orders', 'po_items', 'outlet_stocks', 'stock_movements'],
  ['orders', 'order_items', 'payments', 'kizuna_members', 'point_transactions', 'promotions', 'campaigns', 'reviews']
];

/* ------------------------------------------------------------------ */
/* 3. Helper                                                            */
/* ------------------------------------------------------------------ */
let seq = 0;
const nid = (p = 'v') => `${p}${++seq}`;
const r2 = (v) => Math.round(v * 10) / 10;

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '&#10;');
}

const S = {
  entity: 'rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#333333;fontSize=11;fontStyle=1;',
  attr: 'ellipse;whiteSpace=wrap;html=1;fillColor=#FDF6E3;strokeColor=#666666;fontSize=8;',
  reln: 'rhombus;whiteSpace=wrap;html=1;fillColor=#FFF3CD;strokeColor=#B8860B;fontSize=9;fontStyle=1;',
  line: 'endArrow=none;html=1;strokeColor=#333333;rounded=0;',
  lineLabel: 'endArrow=none;html=1;strokeColor=#333333;rounded=0;labelBackgroundColor=#ffffff;fontSize=11;fontStyle=1;',
  caption: 'text;html=1;align=center;verticalAlign=middle;fontSize=16;fontStyle=2;fontColor=#111111;',
  tblHead: 'rounded=0;whiteSpace=wrap;html=1;fillColor=#DDDDDD;strokeColor=#333333;fontSize=10;fontStyle=1;',
  tblBody: 'rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=top;spacingLeft=6;spacingTop=4;spacingRight=4;fillColor=#ffffff;strokeColor=#333333;fontSize=9;',
  tblHeadTr: 'rounded=0;whiteSpace=wrap;html=1;fillColor=#E8F0E8;strokeColor=#333333;fontSize=10;fontStyle=1;',
  tblBodyTr: 'rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=top;spacingLeft=6;spacingTop=4;spacingRight=4;fillColor=#ffffff;strokeColor=#333333;fontSize=9;',
  edgeER: 'edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;startArrow=ERone;startFill=0;endArrow=ERmany;endFill=0;strokeColor=#333333;fontSize=9;exitX=0.5;exitY=0.5;entryX=0.5;entryY=0.5;'
};

const box = (id, value, style, x, y, w, h) =>
  `<mxCell id="${id}" value="${esc(value)}" style="${style}" vertex="1" parent="1">` +
  `<mxGeometry x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" as="geometry"/></mxCell>`;

const link = (id, src, dst, style, value = '') =>
  `<mxCell id="${id}" value="${esc(value)}" style="${style}" edge="1" parent="1" source="${src}" target="${dst}">` +
  `<mxGeometry relative="1" as="geometry"/></mxCell>`;

const edgeLabel = (edgeId, value, x) =>
  `<mxCell id="${edgeId}_l${x > 0 ? 'n' : 'o'}" value="${esc(value)}" style="edgeLabel;html=1;align=center;verticalAlign=middle;resizable=0;points=[];labelBackgroundColor=#ffffff;fontSize=10;fontStyle=1;" vertex="1" connectable="0" parent="${edgeId}">` +
  `<mxGeometry x="${x}" relative="1" as="geometry"><mxPoint as="offset"/></mxGeometry></mxCell>`;

function cellsOf(cells) {
  return cells.join('\n');
}

function mxfile(name, cells, w, h) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="app.diagrams.net" agent="kizuna-diagram-generator" version="24.7.7" type="device">
  <diagram id="${name.replace(/[^a-z0-9]/gi, '')}" name="${name}">
    <mxGraphModel dx="1600" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${Math.ceil(w)}" pageHeight="${Math.ceil(h)}" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
${cellsOf(cells)}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
`;
}

const overlaps = (a, b, pad = 0) =>
  a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;

/* ------------------------------------------------------------------ */
/* 4. Diagram 1 — ERD (Chen)                                           */
/* ------------------------------------------------------------------ */
function buildERD() {
  seq = 0;
  const cells = [];
  const boxes = [];
  const guard = [];
  const DX = 560, DY = 480, OX = 140, OY = 160;
  const EW = 170, EH = 54, AW = 86, AH = 26, DW = 120, DH = 54;

  // entitas + atribut
  const centers = {};
  for (const t of ERD_ENTITIES) {
    const [col, row] = GRID_POS[t.n];
    const cx = OX + col * DX;
    const cy = OY + row * DY;
    centers[t.n] = { x: cx, y: cy };
    const id = nid('e');
    t.id = id;
    cells.push(box(id, t.n.toUpperCase(), S.entity, cx - EW / 2, cy - EH / 2, EW, EH));
    const b = { x: cx - EW / 2, y: cy - EH / 2, w: EW, h: EH, kind: 'entity', name: t.n };
    boxes.push(b);
    guard.push(b);

    const n = t.c.length;
    const R = Math.max(128, (31 * n) / (2 * Math.PI) + 32);
    t.c.forEach(([name, key], i) => {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
      const ax = cx + R * Math.cos(ang);
      const ay = cy + R * Math.sin(ang);
      const aid = nid('a');
      const label = key === 'PK' ? `<u>${name}</u>` : name;
      cells.push(box(aid, label, S.attr, ax - AW / 2, ay - AH / 2, AW, AH));
      cells.push(link(nid('l'), t.id ?? id, aid, S.line));
      guard.push({ x: ax - AW / 2, y: ay - AH / 2, w: AW, h: AH, kind: 'attr', name: `${t.n}.${name}` });
    });
  }

  // relasi
  const diamonds = [];
  const placeDiamond = (a, b) => {
    const A = centers[a], B = centers[b];
    const dx = B.x - A.x, dy = B.y - A.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const px = -uy, py = ux;
    let best = null;
    for (const t of [0.5, 0.44, 0.56, 0.38, 0.62, 0.32, 0.68]) {
      for (const o of [0, 110, -110, 220, -220, 330, -330]) {
        const x = A.x + dx * t + px * o;
        const y = A.y + dy * t + py * o;
        const cand = { x: x - DW / 2, y: y - DH / 2, w: DW, h: DH, kind: 'diamond', name: `${a}-${b}` };
        let clear = Infinity;
        for (const g of guard) {
          const gx = Math.max(g.x - cand.x, 0, cand.x - (g.x + g.w));
          const gy = Math.max(g.y - cand.y, 0, cand.y - (g.y + g.h));
          clear = Math.min(clear, Math.hypot(gx, gy));
        }
        for (const d of diamonds) {
          clear = Math.min(clear, Math.hypot(d.x - cand.x, d.y - cand.y) - DW / 2);
        }
        const score = clear - 0.05 * Math.abs(o) - 0.4 * Math.abs(t - 0.5) * len;
        if (!best || score > best.score) best = { score, cand, clear };
      }
    }
    diamonds.push(best.cand);
    guard.push(best.cand);
    return best.cand;
  };

  for (const rel of RELS) {
    const d = placeDiamond(rel.a, rel.b);
    const did = nid('r');
    cells.push(box(did, rel.n, S.reln, d.x, d.y, d.w, d.h));
    cells.push(link(nid('l'), T[rel.a].id, did, S.lineLabel, rel.la));
    cells.push(link(nid('l'), did, T[rel.b].id, S.lineLabel, rel.lb));
    if (rel.attrs) {
      const n = rel.attrs.length;
      const R = 92;
      rel.attrs.forEach((name, i) => {
        const ang = -Math.PI / 2 + (2 * Math.PI * i) / n + 0.4;
        const ax = d.x + d.w / 2 + R * Math.cos(ang);
        const ay = d.y + d.h / 2 + R * Math.sin(ang);
        const aid = nid('a');
        cells.push(box(aid, `<u>${name}</u>`, S.attr, ax - AW / 2, ay - AH / 2, AW, AH));
        cells.push(link(nid('l'), did, aid, S.line));
        guard.push({ x: ax - AW / 2, y: ay - AH / 2, w: AW, h: AH, kind: 'attr', name: name });
      });
    }
  }

  let maxX = 0, maxY = 0;
  for (const g of guard) { maxX = Math.max(maxX, g.x + g.w); maxY = Math.max(maxY, g.y + g.h); }
  const capY = maxY + 70;
  cells.push(box(nid('t'), 'Gambar 3.3  Entity Relationship Diagram (ERD) Kizuna Kitchen', S.caption, 0, capY, maxX + OX, 40));

  checkOverlap(boxes, 'ERD');
  return { xml: mxfile('ERD Kizuna Kitchen', cells, maxX + 140, capY + 120), boxes: guard };
}

/* ------------------------------------------------------------------ */
/* 5. Tabel bergaya LRS (header + body)                               */
/* ------------------------------------------------------------------ */
function tableShape(t, x, y, w, out) {
  const headId = nid('h');
  const bodyId = nid('b');
  const headH = 26;
  const bodyH = 12 + t.c.length * 15;
  out.push(box(headId, t.n.toUpperCase(), S.tblHead, x, y, w, headH));
  const lines = t.c.map(([name, key]) => (key === 'PK' ? `<u>${name}</u> (PK)` : key === 'FK' ? `${name} (FK)` : name));
  out.push(box(bodyId, lines.join('<br>'), S.tblBody, x, y + headH, w, bodyH));
  const rect = { x, y, w, h: headH + bodyH, kind: 'table', name: t.n };
  return { headId, bodyId, rect, bottom: y + headH + bodyH };
}

/* ------------------------------------------------------------------ */
/* 6. Diagram 2 — Transformasi ERD ke LRS                              */
/* ------------------------------------------------------------------ */
function buildTransform() {
  seq = 0;
  const cells = [];
  const W = 210, COLW = 410, TOP = 90, GAP = 46, HEAD = 26;
  const meta = {};
  const boxes = [];
  const guard = [];
  let maxY = 0;

  COLS.forEach((col, ci) => {
    let y = TOP;
    for (const name of col) {
      const t = T[name];
      const x = 70 + ci * COLW;
      const headId = nid('h');
      const bodyId = nid('b');
      const headH = HEAD;
      const bodyH = 12 + t.c.length * 15;
      cells.push(box(headId, name.toUpperCase(), S.tblHeadTr, x, y, W, headH));
      const lines = t.c.map(([c, k]) => (k === 'PK' ? `<u>${c}</u> (PK)` : k === 'FK' ? `${c} (FK)` : c));
      cells.push(box(bodyId, lines.join('<br>'), S.tblBodyTr, x, y + headH, W, bodyH));
      const rect = { x, y, w: W, h: headH + bodyH, kind: 'table', name };
      meta[name] = { headId, rect, cx: x + W / 2, cy: y + (headH + bodyH) / 2, bottom: y + headH + bodyH };
      boxes.push(rect);
      guard.push(rect);
      y += headH + bodyH + GAP;
    }
    maxY = Math.max(maxY, y);
  });

  const DW = 116, DH = 52;
  const diamonds = [];
  const place = (a, b) => {
    const A = meta[a], B = meta[b];
    let best = null;
    const pts = [];
    for (const t of [0.5, 0.42, 0.58, 0.34, 0.66]) {
      const bx = A.cx + (B.cx - A.cx) * t;
      const by = A.cy + (B.cy - A.cy) * t;
      for (const ox of [0, 90, -90, 170, -170]) {
        for (const oy of [0, 80, -80]) pts.push({ x: bx + ox, y: by + oy });
      }
    }
    for (const p of pts) {
      const cand = { x: p.x - DW / 2, y: p.y - DH / 2, w: DW, h: DH, kind: 'diamond' };
      let clear = Infinity;
      for (const g of guard) {
        const gx = Math.max(g.x - cand.x, 0, cand.x - (g.x + g.w));
        const gy = Math.max(g.y - cand.y, 0, cand.y - (g.y + g.h));
        clear = Math.min(clear, Math.hypot(gx, gy));
      }
      for (const d of diamonds) clear = Math.min(clear, Math.hypot(d.x - cand.x, d.y - cand.y) - DW / 2);
      const score = clear;
      if (!best || score > best.score) best = { score, cand };
    }
    diamonds.push(best.cand);
    guard.push(best.cand);
    return best.cand;
  };

  for (const rel of RELS) {
    const d = place(rel.a, rel.b);
    const did = nid('r');
    cells.push(box(did, rel.n, S.reln, d.x, d.y, d.w, d.h));
    cells.push(link(nid('l'), meta[rel.a].headId, did, S.lineLabel, rel.la));
    cells.push(link(nid('l'), did, meta[rel.b].headId, S.lineLabel, rel.lb));
  }

  let maxX = 0;
  for (const g of guard) maxX = Math.max(maxX, g.x + g.w);
  const capY = maxY + 40;
  cells.push(box(nid('t'), 'Gambar 3.4  Transformasi ERD ke LRS Kizuna Kitchen', S.caption, 0, capY, maxX + 70, 40));
  checkOverlap(boxes, 'Transformasi');
  return { xml: mxfile('Transformasi ERD ke LRS', cells, maxX + 140, capY + 100), boxes: guard };
}

/* ------------------------------------------------------------------ */
/* 7. Diagram 3 — LRS                                                  */
/* ------------------------------------------------------------------ */
function buildLRS() {
  seq = 0;
  const cells = [];
  const W = 210, COLW = 400, TOP = 80, GAP = 50;
  const meta = {};
  const boxes = [];
  let maxY = 0;

  COLS.forEach((col, ci) => {
    let y = TOP;
    for (const name of col) {
      const t = T[name];
      const x = 70 + ci * COLW;
      const res = tableShape(t, x, y, W, cells);
      meta[name] = { headId: res.headId, rect: res.rect };
      boxes.push(res.rect);
      y = res.bottom + GAP;
    }
    maxY = Math.max(maxY, y);
  });

  /* relasi FK: [anak, kolom FK, induk, kardinalitas induk, kardinalitas anak] */
  const FK = [
    ['users', 'role_id', 'roles', '1', 'N'],
    ['employees', 'user_id', 'users', '1', '1'],
    ['notifications', 'user_id', 'users', '1', 'N'],
    ['audit_logs', 'actor_user_id', 'users', '1', 'N'],
    ['campaigns', 'created_by', 'users', '1', 'N'],
    ['kizuna_members', 'user_id', 'users', '1', '1'],
    ['orders', 'user_id', 'users', '1', 'N'],
    ['reservations', 'user_id', 'users', '1', 'N'],
    ['reviews', 'user_id', 'users', '1', 'N'],
    ['employees', 'outlet_id', 'outlets', '1', 'N'],
    ['schedules', 'outlet_id', 'outlets', '1', 'N'],
    ['attendance', 'outlet_id', 'outlets', '1', 'N'],
    ['payrolls', 'outlet_id', 'outlets', '1', 'N'],
    ['job_applicants', 'outlet_id', 'outlets', '1', 'N'],
    ['outlet_stocks', 'outlet_id', 'outlets', '1', 'N'],
    ['stock_movements', 'outlet_id', 'outlets', '1', 'N'],
    ['purchase_orders', 'outlet_id', 'outlets', '1', 'N'],
    ['restaurant_tables', 'outlet_id', 'outlets', '1', 'N'],
    ['reservations', 'outlet_id', 'outlets', '1', 'N'],
    ['orders', 'outlet_id', 'outlets', '1', 'N'],
    ['reviews', 'outlet_id', 'outlets', '1', 'N'],
    ['schedules', 'employee_id', 'employees', '1', 'N'],
    ['attendance', 'employee_id', 'employees', '1', 'N'],
    ['payrolls', 'employee_id', 'employees', '1', 'N'],
    ['orders', 'employee_id', 'employees', '1', 'N'],
    ['stock_movements', 'created_by', 'employees', '1', 'N'],
    ['purchase_orders', 'requested_by', 'employees', '1', 'N'],
    ['purchase_orders', 'approved_by', 'employees', '1', 'N'],
    ['chef_profiles', 'employee_id', 'employees', '1', '1'],
    ['schedules', 'shift_id', 'shifts', '1', 'N'],
    ['attendance', 'schedule_id', 'schedules', '1', 'N'],
    ['menus', 'category_id', 'categories', '1', 'N'],
    ['recipe_ingredients', 'menu_id', 'menus', '1', 'N'],
    ['order_items', 'menu_id', 'menus', '1', 'N'],
    ['reviews', 'menu_id', 'menus', '1', 'N'],
    ['chef_profiles', 'signature_menu_id', 'menus', '1', 'N'],
    ['recipe_ingredients', 'ingredient_id', 'ingredients', '1', 'N'],
    ['outlet_stocks', 'ingredient_id', 'ingredients', '1', 'N'],
    ['stock_movements', 'ingredient_id', 'ingredients', '1', 'N'],
    ['po_items', 'ingredient_id', 'ingredients', '1', 'N'],
    ['purchase_orders', 'supplier_id', 'suppliers', '1', 'N'],
    ['po_items', 'purchase_order_id', 'purchase_orders', '1', 'N'],
    ['reservations', 'table_id', 'restaurant_tables', '1', 'N'],
    ['orders', 'table_id', 'restaurant_tables', '1', 'N'],
    ['order_items', 'order_id', 'orders', '1', 'N'],
    ['payments', 'order_id', 'orders', '1', '1'],
    ['point_transactions', 'order_id', 'orders', '1', 'N'],
    ['reviews', 'order_id', 'orders', '1', 'N'],
    ['point_transactions', 'member_id', 'kizuna_members', '1', 'N']
  ];

  for (const [child, , parent, l1, l2] of FK) {
    const id = nid('ed');
    cells.push(link(id, meta[parent].headId, meta[child].headId, S.edgeER));
    cells.push(edgeLabel(id, l1, -0.85));
    cells.push(edgeLabel(id, l2, 0.85));
  }

  let maxX = 0;
  for (const b of boxes) maxX = Math.max(maxX, b.x + b.w);
  const capY = maxY + 30;
  cells.push(box(nid('t'), 'Gambar 3.5  Logical Record Structure (LRS) Kizuna Kitchen', S.caption, 0, capY, maxX + 70, 40));
  checkOverlap(boxes, 'LRS');
  return { xml: mxfile('LRS Kizuna Kitchen', cells, maxX + 140, capY + 100), boxes };
}

/* ------------------------------------------------------------------ */
/* 8. Pemeriksaan tumpang tindih                                       */
/* ------------------------------------------------------------------ */
function checkOverlap(boxes, label) {
  let n = 0;
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      if (overlaps(boxes[i], boxes[j], 4)) {
        n++;
        if (n <= 12) console.log(`  [${label}] tumpang tindih: ${boxes[i].name} <-> ${boxes[j].name}`);
      }
    }
  }
  console.log(`  [${label}] ${boxes.length} kotak, ${n} pasang tumpang tindih`);
  return n;
}

/* ------------------------------------------------------------------ */
/* 9. Jalankan                                                         */
/* ------------------------------------------------------------------ */
mkdirSync(OUT, { recursive: true });
const erd = buildERD();
const tr = buildTransform();
const lrs = buildLRS();
writeFileSync(`${OUT}/01-erd-kizuna.drawio`, erd.xml);
writeFileSync(`${OUT}/02-transformasi-erd-ke-lrs.drawio`, tr.xml);
writeFileSync(`${OUT}/03-lrs-kizuna.drawio`, lrs.xml);
console.log(`ERD         : ${OUT}/01-erd-kizuna.drawio (${ERD_ENTITIES.length} entitas, ${RELS.length} relasi)`);
console.log(`Transformasi: ${OUT}/02-transformasi-erd-ke-lrs.drawio`);
console.log(`LRS         : ${OUT}/03-lrs-kizuna.drawio (${TABLES.length} tabel)`);
