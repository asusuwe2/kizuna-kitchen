/**
 * Buat berkas Enterprise Architect .qea (SQLite) dari XMI di docs/uml/.
 *
 * Cara kerja:
 *  1. Ambil proyek dasar EA (kosong) sekali saja, simpan di folder temp.
 *  2. Bersihkan tabel model.
 *  3. Isi t_package, t_object, t_diagram, t_diagramobjects, t_connector,
 *     t_attribute, t_operation.
 *
 * Jalankan: bun scripts/gen-qea.mjs
 * Hasil:    docs/uml/kizuna-uml.qea
 */
import { Database } from 'bun:sqlite';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const OUT = 'docs/uml/kizuna-uml.qea';
const BASE_URL = 'https://github.com/yasenstar/EA/raw/refs/heads/master/Sparx/Project_Sample.qea';
const CACHE = join(tmpdir(), 'ea-base-sample.qea');

const FILES = [
  'docs/uml/01-usecase-kizuna.xmi',
  'docs/uml/02-activity-kizuna.xmi',
  'docs/uml/03-sequence-kizuna.xmi',
  'docs/uml/04-class-kizuna.xmi'
];

/* ---------------- unduh proyek dasar ---------------- */
if (!existsSync(CACHE) || (await import('node:fs')).statSync(CACHE).size < 100000) {
  console.log('mengunduh proyek dasar EA...');
  const res = await fetch(BASE_URL);
  if (!res.ok) throw new Error(`gagal unduh dasar: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.subarray(0, 6).toString() !== 'SQLite') throw new Error('berkas dasar bukan SQLite');
  await Bun.write(CACHE, buf);
}

/* ---------------- util ---------------- */
const unesc = (s) =>
  String(s)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#10;/g, ' ')
    .replace(/&amp;/g, '&');

let guidSeq = 0;
const hex8 = () => (guidSeq++).toString(16).toUpperCase().padStart(8, '0');
const base = hex8();
const guid = () => `{${base}${(guidSeq++).toString(16).toUpperCase().padStart(4, '0')}-1111-4D3A-9B0C-${hex8()}${hex8()}}`;

/* sType XMI -> Object_Type EA + NType */
const OBJ_TYPE = {
  Actor: ['Actor', 0],
  UseCase: ['UseCase', 0],
  Class: ['Class', 0],
  Boundary: ['Class', 0],
  BoundarySeq: ['Class', 0],
  Action: ['Action', 0],
  Decision: ['Decision', 0],
  Merge: ['Decision', 0],
  Activity: ['Activity', 0],
  ActivityPartition: ['ActivityPartition', 0],
  Sequence: ['Object', 0],
  InteractionFragment: ['InteractionFragment', 0],
  Initial: ['StateNode', 100],
  Final: ['StateNode', 101]
};

/* ---------------- baca XMI ---------------- */
function parse(file) {
  const xml = readFileSync(file, 'utf8');
  const pkgName = unesc(
    (xml.match(/<packagedElement xmi:type="uml:Package" xmi:id="[^"]+" name="([^"]*)"/) || [])[1] ||
      file.replace(/^.*\//, '').replace(/\.xmi$/, '')
  );

  const els = [];
  const elById = new Map();
  const elRe = /<element xmi:idref="([^"]+)" xmi:type="uml:[^"]*" name="([^"]*)" scope="[^"]*">([\s\S]*?)<\/element>/g;
  for (const m of xml.matchAll(elRe)) {
    const [, id, name, body] = m;
    const st = (body.match(/sType="([^"]+)"/) || [])[1] || '';
    if (!st || st === 'Package' || elById.has(id)) continue;

    const attrs = [];
    for (const a of body.matchAll(/<attribute xmi:idref="[^"]*" name="([^"]*)" scope="[^"]*">[\s\S]*?<properties type="([^"]*)"/g)) {
      attrs.push({ name: unesc(a[1]), type: unesc(a[2] || 'String') });
    }
    const ops = [];
    for (const o of body.matchAll(/<operation xmi:idref="[^"]*" name="([^"]*)" scope="[^"]*">[\s\S]*?<properties type="([^"]*)"/g)) {
      ops.push({ name: unesc(o[1]), ret: unesc(o[2] || 'void') });
    }

    const e = { id, name: unesc(name), sType: st, attrs, ops };
    els.push(e);
    elById.set(id, e);
  }

  const cons = [];
  const conById = new Map();
  const conRe = /<connector xmi:idref="([^"]+)">([\s\S]*?)<\/connector>/g;
  for (const m of xml.matchAll(conRe)) {
    const [, id, body] = m;
    const src = (body.match(/<source xmi:idref="([^"]+)"/) || [])[1];
    const dst = (body.match(/<target xmi:idref="([^"]+)"/) || [])[1];
    const type = (body.match(/ea_type="([^"]+)"/) || [])[1] || 'Association';
    const name = unesc((body.match(/<properties name="([^"]*)"/) || [])[1] || '');
    if (!src || !dst) continue;
    const sp = body.match(/sequence_points="PtStartX=(-?\d+);PtStartY=(-?\d+);PtEndX=(-?\d+);PtEndY=(-?\d+);"/);
    const points = sp ? { sx: +sp[1], sy: +sp[2], ex: +sp[3], ey: +sp[4] } : null;
    const c = { id, src, dst, type, name, points };
    cons.push(c);
    conById.set(id, c);
  }

  const diagrams = [];
  for (const m of xml.matchAll(/<diagram xmi:id="[^"]+">([\s\S]*?)<\/diagram>/g)) {
    const body = m[1];
    const pm = body.match(/<properties name="([^"]*)" type="([^"]*)"/) || [];
    const items = [];
    for (const mm of body.matchAll(
      /<element geometry="Left=(-?\d+);Top=(-?\d+);Right=(-?\d+);Bottom=(-?\d+);" subject="([^"]+)" seqno="(\d+)"/g
    )) {
      items.push({ id: mm[5], seq: +mm[6], l: +mm[1], t: +mm[2], r: +mm[3], b: +mm[4] });
    }
    const order = [];
    for (const mm of body.matchAll(/<element geometry="SX=[^"]*" subject="([^"]+)"/g)) order.push(mm[1]);

    const onDiagram = new Set(items.map((i) => i.id));
    const links = [];
    const seen = new Set();
    for (const cid of order) {
      if (seen.has(cid)) continue;
      const c = conById.get(cid);
      if (!c || !onDiagram.has(c.src) || !onDiagram.has(c.dst)) continue;
      seen.add(cid);
      links.push(c);
    }
    diagrams.push({
      name: unesc(pm[1] || 'Diagram'),
      type: unesc(pm[2] || 'Logical'),
      items: items.sort((a, b) => a.seq - b.seq),
      links
    });
  }

  return { pkgName, els, diagrams };
}

/* ---------------- siapkan berkas ---------------- */
copyFileSync(CACHE, OUT);
rmSync(OUT + '-wal', { force: true });
rmSync(OUT + '-shm', { force: true });

const db = new Database(OUT);
db.exec('PRAGMA journal_mode = DELETE;');

/* daftar kolom tiap tabel, supaya insert aman */
const cols = {};
const colOf = (t) => {
  if (!cols[t]) {
    try {
      cols[t] = new Set(db.query(`PRAGMA table_info(${t})`).all().map((c) => c.name));
    } catch {
      cols[t] = new Set();
    }
  }
  return cols[t];
};
const insert = (table, row) => {
  const keys = Object.keys(row).filter((k) => colOf(table).has(k));
  if (!keys.length) return 0;
  const sql = `INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`;
  const info = db.query(sql).run(...keys.map((k) => row[k]));
  return Number(info.lastInsertRowid);
};

/* ---------------- bersihkan model lama ---------------- */
const MODEL_TABLES = [
  't_diagramobjects',
  't_connector',
  't_diagramlinks',
  't_diagram',
  't_attribute',
  't_operation',
  't_operationparams',
  't_objectproperties',
  't_connectortag',
  't_object',
  't_package',
  't_document',
  't_objectfiles',
  't_objectproperties',
  't_attributetag',
  't_operationtag',
  't_taggedvalue',
  't_objectconstraint',
  't_objectscenarios',
  't_objecttests',
  't_rtf'
];
for (const t of MODEL_TABLES) {
  if (colOf(t).size) db.exec(`DELETE FROM ${t}`);
}
try {
  db.exec('DELETE FROM t_xref');
} catch {}

/* ---------------- diagram: tampilan ---------------- */
const DGM_PDATA =
  'HideRel=0;ShowTags=0;ShowReqs=0;ShowCons=0;OpParams=1;ShowSN=0;ScalePI=0;PPgs.cx=1;PPgs.cy=1;PSize=9;ShowIcons=1;SuppCN=0;HideProps=0;HideParents=0;UseAlias=0;HideAtts=0;HideOps=0;HideStereo=0;HideEStereo=0;ShowRec=1;ShowRes=0;ShowShape=1;FormName=;';
const DGM_STYLEEX =
  'ExcludeRTF=0;DocAll=0;HideQuals=0;AttPkg=1;ShowTests=0;ShowMaint=0;SuppressFOC=1;MatrixActive=0;SwimlanesActive=1;KanbanActive=0;MatrixLineWidth=1;MatrixLineClr=0;MatrixLocked=0;TConnectorNotation=UML 2.1;TExplicitNavigability=0;AdvancedElementProps=1;AdvancedFeatureProps=1;AdvancedConnectorProps=1;m_bElementClassifier=1;SPT=1;MDGDgm=;STBLDgm=;ShowNotes=0;VisibleAttributeDetail=0;ShowOpRetType=1;SuppressBrackets=0;SuppConnectorLabels=0;PrintPageHeadFoot=0;ShowAsList=0;SuppressedCompartments=;Theme=:119;SaveTag=E70E3E66;SMLS=1;';
const DGM_LANES =
  'locked=false;orientation=0;width=0;inbar=false;names=false;color=-1;bold=false;fcol=0;tcol=-1;ofCol=-1;ufCol=-1;hl=0;ufh=0;hh=0;cls=0;bw=0;hli=0;bro=0;';

/* ---------------- isi ---------------- */
const NOW = new Date().toISOString().slice(0, 19).replace('T', ' ');
let objId = 100;
let dgmId = 1;

/* paket induk */
const rootGuid = guid();
insert('t_package', {
  Package_ID: 1,
  Name: 'Kizuna Kitchen',
  Parent_ID: 0,
  ea_guid: rootGuid,
  Notes: 'Model UML Kizuna Kitchen. Dibuat dari kode proyek.',
  TPos: 1,
  CreatedDate: NOW,
  ModifiedDate: NOW
});

let pkgId = 1;
let diagramCount = 0;
let elemCount = 0;
let conCount = 0;
let attrCount = 0;
let opCount = 0;

for (const file of FILES) {
  const { pkgName, els, diagrams } = parse(file);
  pkgId++;
  const pkgGuid = guid();
  insert('t_package', {
    Package_ID: pkgId,
    Name: pkgName,
    Parent_ID: 1,
    ea_guid: pkgGuid,
    TPos: pkgId,
    CreatedDate: NOW,
    ModifiedDate: NOW
  });
      insert('t_object', {
      Object_ID: ++objId,
      Object_Type: 'Package',
      Name: pkgName,
      Package_ID: 1,
      ParentID: 0,
      Visibility: 'Public',
      NType: 0,
    ea_guid: pkgGuid,
    TPos: pkgId,
    CreatedDate: NOW,
    ModifiedDate: NOW
  });

  /* elemen */
  const idMap = new Map();
  for (const e of els) {
    const [type, ntype] = OBJ_TYPE[e.sType] || ['Class', 0];
    const oid = ++objId;
    idMap.set(e.id, oid);

    let n = ntype;
    if (e.sType === 'InteractionFragment') {
      const op = (e.name.match(/^\s*(\w+)/) || [])[1] || 'alt';
      n = { alt: 0, opt: 1, par: 3, loop: 4, critical: 5, break: 2 }[op] ?? 0;
    }

    const isSeqBoundary = e.sType === 'Boundary' && pkgName.startsWith('03');
    insert('t_object', {
      Object_ID: oid,
      Object_Type: type,
      Name: e.name,
      Package_ID: pkgId,
      ParentID: 0,
      Visibility: 'Public',
      NType: n,
      Stereotype: isSeqBoundary ? 'boundary' : null,
      Backcolor: -1,
      Bordercolor: -1,
      Fontcolor: -1,
      BorderWidth: -1,
      ea_guid: guid(),
      Scope: 'Public',
      Complexity: '2',
      CreatedDate: NOW,
      ModifiedDate: NOW
    });
    elemCount++;

    e.attrs.forEach((a, i) => {
      insert('t_attribute', {
        Object_ID: oid,
        Name: a.name,
        Type: a.type,
        Scope: 'Private',
        Pos: i,
        ea_guid: guid(),
        LowerBound: '1',
        UpperBound: '1',
        IsStatic: 0,
        IsCollection: 0,
        IsOrdered: 0,
        AllowDuplicates: 0,
        Containment: 'Not Specified'
      });
      attrCount++;
    });

    e.ops.forEach((o, i) => {
      insert('t_operation', {
        Object_ID: oid,
        Name: o.name.replace(/\(.*$/, ''),
        Type: o.ret,
        Scope: 'Public',
        Pos: i,
        ea_guid: guid(),
        IsStatic: 0,
        IsAbstract: 0,
        Code: NOW
      });
      opCount++;
    });
  }

  /* diagram */
  for (const d of diagrams) {
    const did = ++dgmId;
    insert('t_diagram', {
      Diagram_ID: did,
      Package_ID: pkgId,
      ParentID: 0,
      Diagram_Type: d.type,
      Name: d.name,
      Author: 'Kizuna',
      Version: '1.0',
      cx: Math.max(1200, ...d.items.map((i) => i.r)) + 100,
      cy: Math.max(1600, ...d.items.map((i) => i.b)) + 150,
      Scale: 100,
      PDATA: DGM_PDATA,
      StyleEx: DGM_STYLEEX,
      Swimlanes: DGM_LANES,
      ea_guid: guid(),
      CreatedDate: NOW,
      ModifiedDate: NOW
    });

    let seq = 1;
    for (const it of d.items) {
      const oid = idMap.get(it.id);
      if (!oid) continue;
      insert('t_diagramobjects', {
        Diagram_ID: did,
        Object_ID: oid,
        RectTop: -it.t,
        RectLeft: it.l,
        RectRight: it.r,
        RectBottom: -it.b,
        Sequence: seq++,
        ObjectStyle: `DUID=${hex8()};`
      });
    }

    let msg = 0;
    for (const c of d.links) {
      const s = idMap.get(c.src);
      const t = idMap.get(c.dst);
      if (!s || !t) continue;
      const isMsg = c.type === 'Sequence';
      const row = {
        Name: c.name || null,
        Direction: 'Source -> Destination',
        Connector_Type: c.type,
        Start_Object_ID: s,
        End_Object_ID: t,
        SourceContainment: 'Unspecified',
        DestContainment: 'Unspecified',
        SourceAccess: 'Public',
        DestAccess: 'Public',
        SeqNo: isMsg ? ++msg : 0,
        LineColor: -1,
        ea_guid: guid(),
        Notes: null
      };
      if (isMsg) {
        Object.assign(row, {
          PDATA1: 'Synchronous',
          PDATA2: 'retval=void;',
          PDATA3: 'Call',
          PDATA4: '0',
          StateFlags: 'Activation=0;ExtendActivationUp=0;'
        });
      }
      const cid = insert('t_connector', row);
      if (cid) {
        insert('t_diagramlinks', {
          DiagramID: did,
          ConnectorID: cid,
          Geometry: 'SX=0;SY=0;EX=0;EY=0;Path=;',
          Style: 'Hidden=0;',
          Hidden: 0,
          Path: ''
        });
      }
      conCount++;
    }
    diagramCount++;
  }
}

/* urutan autoincrement disamakan dengan isi */
for (const [table, pk] of [
  ['t_object', 'Object_ID'],
  ['t_diagram', 'Diagram_ID'],
  ['t_package', 'Package_ID'],
  ['t_connector', 'Connector_ID'],
  ['t_attribute', 'ID'],
  ['t_operation', 'OperationID'],
  ['t_diagramobjects', 'Instance_ID']
]) {
  if (!colOf(table).has(pk)) continue;
  const max = db.query(`SELECT COALESCE(MAX(${pk}),0) m FROM ${table}`).get().m;
  const row = db.query('SELECT seq FROM sqlite_sequence WHERE name=?').get(table);
  if (row) db.query('UPDATE sqlite_sequence SET seq=? WHERE name=?').run(max, table);
  else db.query('INSERT INTO sqlite_sequence (name, seq) VALUES (?,?)').run(table, max);
}

db.exec('PRAGMA optimize;');
db.exec('VACUUM;');
db.close();

const size = ((await import('node:fs')).statSync(OUT).size / 1024).toFixed(0);
console.log(`${OUT}: ${size} KB`);
console.log(`  ${diagramCount} diagram, ${elemCount} elemen, ${conCount} konektor, ${attrCount} atribut, ${opCount} operasi`);
