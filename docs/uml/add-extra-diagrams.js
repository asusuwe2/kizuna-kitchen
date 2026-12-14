const { Database } = require('bun:sqlite');
const path = new URL('./kizuna-uml.qea', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const db = new Database(path);
const exists = (name) => Boolean(db.query('select 1 from t_diagram where Name=?').get(name));

const now = '2026-12-14 08:10:00';
let guidSeq = 0x9000;
const guid = () => { const h = (n) => Array.from({length:n},()=>'0123456789ABCDEF'[Math.floor(Math.random()*16)]).join(''); return '{'+h(8)+'-'+h(4)+'-4'+h(3)+'-9'+h(3)+'-'+h(12)+'}'; };
let duidSeq = 0x900000;
const duid = () => (duidSeq++).toString(16).toUpperCase().padStart(8, '0');

const insertRow = (table, row) => {
  const cols = Object.keys(row);
  const sql = `INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`;
  db.query(sql).run(...cols.map((c) => row[c]));
  return row;
};

const tpl = {
  action: db.query("select * from t_object where Object_Type='Action' limit 1").get(),
  decision: db.query("select * from t_object where Object_Type='Decision' limit 1").get(),
  state: db.query("select * from t_object where Object_Type='StateNode' limit 1").get(),
  partition: db.query("select * from t_object where Object_Type='ActivityPartition' limit 1").get(),
  actor: db.query("select * from t_object where Object_Type='Actor' and Package_ID=4 limit 1").get(),
  klass: db.query("select * from t_object where Object_Type='Class' and Package_ID=4 limit 1").get(),
  diagramAct: db.query("select * from t_diagram where Diagram_ID=3").get(),
  diagramSeq: db.query("select * from t_diagram where Diagram_ID=9").get(),
  dobj: db.query('select * from t_diagramobjects where Diagram_ID=3 limit 1').get(),
  link: db.query('select * from t_diagramlinks where DiagramID=3 limit 1').get(),
  flow: db.query("select * from t_connector where Connector_Type='ControlFlow' limit 1").get(),
  msg: db.query("select * from t_connector where Connector_Type='Sequence' limit 1").get()
};

const nextId = (table, col) => (db.query(`select max(${col}) m from ${table}`).get().m || 0) + 1;

function addObject(type, name, pkgId, parentId, ntype) {
  const base = type === 'Action' ? tpl.action : type === 'Decision' ? tpl.decision : type === 'StateNode' ? tpl.state : type === 'ActivityPartition' ? tpl.partition : type === 'Actor' ? tpl.actor : tpl.klass;
  const row = { ...base };
  delete row.Object_ID;
  row.Object_Type = type;
  row.Name = name;
  row.Package_ID = pkgId;
  row.ParentID = parentId || 0;
  row.Diagram_ID = 0;
  row.NType = ntype || 0;
  row.CreatedDate = now;
  row.ModifiedDate = now;
  row.ea_guid = guid();
  insertRow('t_object', row);
  return db.query('select max(Object_ID) id from t_object').get().id;
}

function addConnector(type, from, to, name, seq) {
  const base = type === 'Sequence' ? tpl.msg : tpl.flow;
  const row = { ...base };
  delete row.Connector_ID;
  row.Connector_Type = type;
  row.Name = name || null;
  row.Start_Object_ID = from;
  row.End_Object_ID = to;
  row.SeqNo = seq || 0;
  row.DiagramID = 0;
  row.ea_guid = guid();
  insertRow('t_connector', row);
  return db.query('select max(Connector_ID) id from t_connector').get().id;
}

function addDiagram(name, type, pkgId, cx, cy) {
  const base = type === 'Activity' ? tpl.diagramAct : tpl.diagramSeq;
  const row = { ...base };
  delete row.Diagram_ID;
  row.Name = name;
  row.Diagram_Type = type;
  row.Package_ID = pkgId;
  row.cx = cx;
  row.cy = cy;
  row.CreatedDate = now;
  row.ModifiedDate = now;
  row.ea_guid = guid();
  insertRow('t_diagram', row);
  return db.query('select max(Diagram_ID) id from t_diagram').get().id;
}

function addDiagramObject(diagramId, objectId, left, top, right, bottom, seq, style) {
  const row = { ...tpl.dobj };
  delete row.Instance_ID;
  row.Diagram_ID = diagramId;
  row.Object_ID = objectId;
  row.RectLeft = left;
  row.RectTop = top;
  row.RectRight = right;
  row.RectBottom = bottom;
  row.Sequence = seq;
  row.ObjectStyle = style;
  row.Instance_ID = nextId('t_diagramobjects', 'Instance_ID');
  insertRow('t_diagramobjects', row);
}

function addDiagramLink(diagramId, connectorId) {
  const row = { ...tpl.link };
  row.DiagramID = diagramId;
  row.ConnectorID = connectorId;
  row.Style = 'Mode=3;Color=-1;LWidth=0;';
  row.Instance_ID = connectorId;
  insertRow('t_diagramlinks', row);
}

/* ---------------- activity diagrams ---------------- */
const ACTIVITIES = [
  {
    name: 'AD-07 Login Pelanggan dengan Google',
    lanes: ['Pelanggan', 'Web Pelanggan', 'API Auth', 'Google'],
    nodes: [
      ['Pelanggan', 'Initial', 'Pelanggan'],
      ['Pelanggan', 'Action', 'Buka /id/login'],
      ['Pelanggan', 'Action', 'Tekan Lanjutkan dengan Google'],
      ['Web Pelanggan', 'Action', 'GET /v1/auth/oauth/google'],
      ['API Auth', 'Decision', 'Kunci Google tersedia?'],
      ['API Auth', 'Action', 'Balas 503 dan pesan galat'],
      ['API Auth', 'Action', 'Set cookie state 10 menit'],
      ['Web Pelanggan', 'Action', 'Redirect ke accounts.google.com'],
      ['Pelanggan', 'Action', 'Pilih akun Google'],
      ['Google', 'Action', 'Kembalikan kode ke callback'],
      ['API Auth', 'Action', 'Tukar kode menjadi token'],
      ['API Auth', 'Action', 'Verifikasi id_token lewat JWKS'],
      ['API Auth', 'Decision', 'Email sudah terdaftar?'],
      ['API Auth', 'Action', 'Buat akun pelanggan baru'],
      ['API Auth', 'Action', 'Set cookie sesi httpOnly'],
      ['Web Pelanggan', 'Action', 'Buka halaman /account'],
      ['Web Pelanggan', 'Final', '']
    ],
    flows: [
      [0, 1, ''], [1, 2, ''], [2, 3, ''], [3, 4, ''],
      [4, 5, '[tidak]'], [4, 6, '[ya]'], [6, 7, ''], [7, 8, ''],
      [8, 9, ''], [9, 10, ''], [10, 11, ''], [11, 12, ''],
      [12, 13, '[tidak]'], [12, 14, '[ya]'], [13, 14, ''], [14, 15, ''],
      [15, 16, ''], [5, 16, '']
    ]
  },
  {
    name: 'AD-08 Registrasi Pelanggan & Verifikasi OTP',
    lanes: ['Pelanggan', 'Web Pelanggan', 'API Auth', 'Resend', 'Basis Data'],
    nodes: [
      ['Pelanggan', 'Initial', 'Pelanggan'],
      ['Pelanggan', 'Action', 'Isi nama, email, kata sandi'],
      ['Web Pelanggan', 'Action', 'POST /v1/auth/customer/request-code'],
      ['API Auth', 'Action', 'Buat OTP 6 digit dan hash'],
      ['Basis Data', 'Action', 'Simpan otp_verifications'],
      ['Resend', 'Action', 'Kirim email OTP'],
      ['Pelanggan', 'Action', 'Masukkan kode OTP'],
      ['Web Pelanggan', 'Action', 'POST /v1/auth/customer/register'],
      ['API Auth', 'Decision', 'OTP valid dan belum kedaluwarsa?'],
      ['API Auth', 'Action', 'Tolak 401 dan minta kirim ulang'],
      ['Basis Data', 'Action', 'Simpan akun customer_accounts'],
      ['API Auth', 'Action', 'Set cookie sesi httpOnly'],
      ['Web Pelanggan', 'Action', 'Buka halaman /account'],
      ['Web Pelanggan', 'Final', '']
    ],
    flows: [
      [0, 1, ''], [1, 2, ''], [2, 3, ''], [3, 4, ''], [4, 5, ''],
      [5, 6, ''], [6, 7, ''], [7, 8, ''], [8, 9, '[tidak]'],
      [8, 10, '[ya]'], [10, 11, ''], [11, 12, ''], [12, 13, ''], [9, 6, '']
    ]
  },
  {
    name: 'AD-09 Refund & Void di Kasir',
    lanes: ['Kasir', 'Portal Kasir', 'API Ops', 'Manajer'],
    nodes: [
      ['Kasir', 'Initial', 'Kasir'],
      ['Kasir', 'Action', 'Buka tagihan di modul kasir'],
      ['Kasir', 'Action', 'Pilih Refund atau Void'],
      ['Kasir', 'Action', 'Isi alasan pembatalan'],
      ['Portal Kasir', 'Action', 'POST /v1/ops/outlet/{code}/action'],
      ['API Ops', 'Decision', 'Nilai transaksi di atas Rp 1 juta?'],
      ['Manajer', 'Action', 'Setujui pembatalan'],
      ['API Ops', 'Action', 'Ubah status transaksi'],
      ['API Ops', 'Action', 'Catat audit log'],
      ['Portal Kasir', 'Action', 'Cetak ulang struk'],
      ['Portal Kasir', 'Final', '']
    ],
    flows: [
      [0, 1, ''], [1, 2, ''], [2, 3, ''], [3, 4, ''], [4, 5, ''],
      [5, 6, '[ya]'], [5, 7, '[tidak]'], [6, 7, ''], [7, 8, ''],
      [8, 9, ''], [9, 10, '']
    ]
  },
  {
    name: 'AD-10 Opname Stok & Selisih',
    lanes: ['Inventory', 'Portal Inventory', 'API Ops', 'Basis Data'],
    nodes: [
      ['Inventory', 'Initial', 'Inventory'],
      ['Inventory', 'Action', 'Buka opname outlet'],
      ['Inventory', 'Action', 'Hitung stok fisik'],
      ['Inventory', 'Action', 'Masukkan jumlah aktual'],
      ['Portal Inventory', 'Action', 'POST opname'],
      ['API Ops', 'Action', 'Hitung selisih teori dan aktual'],
      ['API Ops', 'Decision', 'Selisih di atas 2 persen?'],
      ['API Ops', 'Action', 'Buat laporan selisih dan nilai rugi'],
      ['Basis Data', 'Action', 'Sesuaikan outlet_stocks'],
      ['Basis Data', 'Action', 'Catat stock_movements'],
      ['Portal Inventory', 'Action', 'Tampilkan laporan selisih'],
      ['Portal Inventory', 'Final', '']
    ],
    flows: [
      [0, 1, ''], [1, 2, ''], [2, 3, ''], [3, 4, ''], [4, 5, ''],
      [5, 6, ''], [6, 7, '[ya]'], [6, 8, '[tidak]'], [7, 8, ''],
      [8, 9, ''], [9, 10, ''], [10, 11, '']
    ]
  },
  {
    name: 'AD-11 Rekrutmen Kandidat',
    lanes: ['HRD', 'Portal HRD', 'API Ops', 'Resend'],
    nodes: [
      ['HRD', 'Initial', 'HRD'],
      ['HRD', 'Action', 'Buka modul rekrutmen'],
      ['HRD', 'Action', 'Tambah kandidat'],
      ['HRD', 'Action', 'Jadwalkan wawancara'],
      ['Resend', 'Action', 'Kirim email undangan'],
      ['HRD', 'Decision', 'Kandidat lolos wawancara?'],
      ['API Ops', 'Action', 'Tandai kandidat ditolak'],
      ['API Ops', 'Action', 'Buat kontrak dan akun karyawan'],
      ['Resend', 'Action', 'Kirim email onboarding'],
      ['Portal HRD', 'Final', '']
    ],
    flows: [
      [0, 1, ''], [1, 2, ''], [2, 3, ''], [3, 4, ''], [4, 5, ''],
      [5, 6, '[tidak]'], [5, 7, '[ya]'], [7, 8, ''], [6, 9, ''], [8, 9, '']
    ]
  },
  {
    name: 'AD-12 Kampanye & Voucher Marketing',
    lanes: ['Marketing', 'Portal Marketing', 'API Ops', 'Basis Data'],
    nodes: [
      ['Marketing', 'Initial', 'Marketing'],
      ['Marketing', 'Action', 'Buat kampanye baru'],
      ['Marketing', 'Action', 'Tentukan anggaran dan periode'],
      ['Marketing', 'Action', 'Buat voucher dan kuota'],
      ['Portal Marketing', 'Action', 'Aktifkan promo'],
      ['Basis Data', 'Action', 'Simpan campaigns dan promotions'],
      ['API Ops', 'Decision', 'Kuota voucher habis?'],
      ['API Ops', 'Action', 'Nonaktifkan voucher'],
      ['API Ops', 'Action', 'Hitung biaya dan ROAS'],
      ['Portal Marketing', 'Action', 'Tampilkan laporan kampanye'],
      ['Portal Marketing', 'Final', '']
    ],
    flows: [
      [0, 1, ''], [1, 2, ''], [2, 3, ''], [3, 4, ''], [4, 5, ''],
      [5, 6, ''], [6, 7, '[ya]'], [6, 8, '[tidak]'], [7, 8, ''],
      [8, 9, ''], [9, 10, '']
    ]
  }
];

/* ---------------- sequence diagrams ---------------- */
const SEQUENCES = [
  {
    name: 'SD-07 Login Pelanggan dengan Google',
    lifelines: [['Pelanggan', 'Actor'], ['Web Pelanggan', 'Class'], ['Auth Controller', 'Class'], ['Google', 'Class'], ['Basis Data', 'Class']],
    messages: [
      [0, 1, 'tekan Lanjutkan dengan Google'],
      [1, 2, 'GET /v1/auth/oauth/google'],
      [2, 2, 'buat state + cookie 10 menit'],
      [2, 1, '200 { url }'],
      [1, 3, 'redirect authorize'],
      [3, 1, 'callback ?code&state'],
      [1, 2, 'GET /v1/auth/oauth/google/callback'],
      [2, 3, 'POST token'],
      [3, 2, 'id_token'],
      [2, 4, 'cari atau buat akun by email'],
      [2, 1, 'set-cookie sesi + redirect /account']
    ]
  },
  {
    name: 'SD-08 Refund & Void Kasir',
    lifelines: [['Kasir', 'Actor'], ['Portal Kasir', 'Class'], ['Ops Controller', 'Class'], ['Manajer', 'Actor'], ['Basis Data', 'Class']],
    messages: [
      [0, 1, 'pilih refund atau void + alasan'],
      [1, 2, 'POST action refund'],
      [2, 4, 'baca transaksi'],
      [2, 3, 'minta persetujuan (nilai > Rp 1 juta)'],
      [3, 2, 'setujui'],
      [2, 4, 'update status + audit_logs'],
      [2, 1, '200 { status }'],
      [1, 0, 'cetak ulang struk']
    ]
  },
  {
    name: 'SD-09 Opname Stok & Penyesuaian',
    lifelines: [['Inventory', 'Actor'], ['Portal Inventory', 'Class'], ['Ops Controller', 'Class'], ['Basis Data', 'Class']],
    messages: [
      [0, 1, 'isi stok fisik'],
      [1, 2, 'POST opname'],
      [2, 3, 'baca outlet_stocks'],
      [2, 2, 'hitung selisih teori dan aktual'],
      [2, 3, 'update stok + stock_movements'],
      [2, 1, '200 { selisih, nilai }'],
      [1, 0, 'tampilkan laporan selisih']
    ]
  },
  {
    name: 'SD-10 Rekrutmen Kandidat',
    lifelines: [['HRD', 'Actor'], ['Portal HRD', 'Class'], ['Ops Controller', 'Class'], ['Resend', 'Class'], ['Basis Data', 'Class']],
    messages: [
      [0, 1, 'tambah kandidat'],
      [1, 2, 'POST hq action rekrutmen'],
      [2, 4, 'simpan job_applicants'],
      [0, 1, 'jadwalkan wawancara'],
      [1, 2, 'POST action interview'],
      [2, 3, 'kirim email undangan'],
      [0, 1, 'tandai lolos'],
      [1, 2, 'POST action hire'],
      [2, 4, 'buat employees + akun'],
      [2, 1, '200 { employeeId }']
    ]
  },
  {
    name: 'SD-11 Kampanye & Voucher Marketing',
    lifelines: [['Marketing', 'Actor'], ['Portal Marketing', 'Class'], ['Ops Controller', 'Class'], ['Basis Data', 'Class']],
    messages: [
      [0, 1, 'buat kampanye'],
      [1, 2, 'POST hq action campaign.create'],
      [2, 3, 'simpan campaigns'],
      [0, 1, 'buat voucher + kuota'],
      [1, 2, 'POST action promo.create'],
      [2, 3, 'simpan promotions'],
      [0, 1, 'buka biaya dan ROAS'],
      [1, 2, 'GET hq board'],
      [2, 3, 'agregasi biaya dan pemakaian'],
      [2, 1, '200 { roas }']
    ]
  },
  {
    name: 'SD-12 Laporan Konsolidasi Owner',
    lifelines: [['Owner', 'Actor'], ['Konsol Owner', 'Class'], ['Reports Controller', 'Class'], ['Basis Data', 'Class']],
    messages: [
      [0, 1, 'buka konsolidasi'],
      [1, 2, 'GET /v1/reports/outlet/{code}/summary'],
      [2, 3, 'agregasi orders dan payments'],
      [3, 2, 'baris ringkasan'],
      [2, 1, '200 { omzet, pesanan }'],
      [0, 1, 'ubah target KPI'],
      [1, 2, 'POST hq action target.set'],
      [2, 3, 'simpan target'],
      [2, 1, '200 { ok }']
    ]
  }
];

const LANE_W = 250;
const NODE_W = 210;
const NODE_H = 60;
const ROW_GAP = 90;

db.transaction(() => {
  for (const spec of ACTIVITIES) {
    if (exists(spec.name)) { console.log('skip, sudah ada:', spec.name); continue; }
    const rows = spec.nodes.length;
    const height = 120 + rows * ROW_GAP;
    const diagramId = addDiagram(spec.name, 'Activity', 3, spec.lanes.length * LANE_W + 100, height + 120);

    const laneIds = spec.lanes.map((lane, i) => {
      const id = addObject('ActivityPartition', lane, 3, 0);
      addDiagramObject(diagramId, id, 40 + i * LANE_W, -40, 40 + i * LANE_W + LANE_W, -40 - height, i + 1, `DUID=${duid()};Dockable=on;VPartition=1;`);
      return id;
    });

    const nodeIds = spec.nodes.map(([lane, type, text], i) => {
      const laneIndex = spec.lanes.indexOf(lane);
      const objType = type === 'Initial' || type === 'Final' ? 'StateNode' : type;
      const ntype = type === 'Initial' ? 100 : type === 'Final' ? 101 : 0;
      const id = addObject(objType, text, 3, laneIds[laneIndex], ntype);
      const top = -80 - i * ROW_GAP;
      if (type === 'Initial' || type === 'Final') {
        addDiagramObject(diagramId, id, 40 + laneIndex * LANE_W + 95, top, 40 + laneIndex * LANE_W + 115, top - 20, 20 + i, `DUID=${duid()};`);
      } else {
        addDiagramObject(diagramId, id, 40 + laneIndex * LANE_W + 20, top, 40 + laneIndex * LANE_W + 20 + NODE_W, top - NODE_H, 20 + i, `DUID=${duid()};`);
      }
      return id;
    });

    for (const [from, to, label] of spec.flows) {
      const cid = addConnector('ControlFlow', nodeIds[from], nodeIds[to], label, 0);
      addDiagramLink(diagramId, cid);
    }
    console.log('activity', spec.name, 'nodes', nodeIds.length, 'flows', spec.flows.length);
  }

  for (const spec of SEQUENCES) {
    if (exists(spec.name)) { console.log('skip, sudah ada:', spec.name); continue; }
    const diagramId = addDiagram(spec.name, 'Sequence', 4, spec.lifelines.length * 210 + 100, 900);
    const ids = spec.lifelines.map(([name, type], i) => {
      const id = addObject(type, name, 4, 0);
      addDiagramObject(diagramId, id, 60 + i * 210, -40, 150 + i * 210, -110, i + 1, `DUID=${duid()};`);
      return id;
    });
    spec.messages.forEach(([from, to, text], i) => {
      const cid = addConnector('Sequence', ids[from], ids[to], text, i + 1);
      addDiagramLink(diagramId, cid);
    });
    console.log('sequence', spec.name, 'lifelines', ids.length, 'messages', spec.messages.length);
  }
})();

console.log('done. diagrams now:', db.query('select count(*) n from t_diagram').get().n);
db.close();
