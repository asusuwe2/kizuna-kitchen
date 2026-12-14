/**
 * Ubah berkas XMI di docs/uml/ menjadi skrip Enterprise Architect (JScript).
 *
 * Skrip hasilnya membuat paket, elemen, dan diagram langsung di dalam EA
 * memakai Automation API. Tidak ada impor XMI, jadi diagram pasti terbentuk.
 *
 * Jalankan: bun scripts/xmi-to-ea-script.mjs
 * Hasil:    docs/uml/build-ea-diagrams.js
 */
import { readFileSync, writeFileSync } from 'node:fs';

const FILES = [
  'docs/uml/01-usecase-kizuna.xmi',
  'docs/uml/02-activity-kizuna.xmi',
  'docs/uml/03-sequence-kizuna.xmi',
  'docs/uml/04-class-kizuna.xmi'
];
const OUT = 'docs/uml/build-ea-diagrams.js';

const unesc = (s) =>
  String(s)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#10;/g, ' ')
    .replace(/&amp;/g, '&');

/* sType XMI -> tipe elemen Automation EA */
const TYPE_MAP = {
  Actor: 'Actor',
  UseCase: 'UseCase',
  Class: 'Class',
  Boundary: 'Class',
  Action: 'Action',
  Decision: 'Decision',
  Merge: 'Decision',
  Activity: 'Activity',
  ActivityPartition: 'ActivityPartition',
  Sequence: 'Object',
  InteractionFragment: 'InteractionFragment'
};

function parse(file) {
  const xml = readFileSync(file, 'utf8');
  const pkgName = unesc(
    (xml.match(/<packagedElement xmi:type="uml:Package" xmi:id="[^"]+" name="([^"]*)"/) || [])[1] ||
      file.replace(/^.*\//, '').replace(/\.xmi$/, '')
  );

  /* elemen */
  const els = [];
  const elById = new Map();
  const elRe = /<element xmi:idref="([^"]+)" xmi:type="uml:[^"]*" name="([^"]*)" scope="[^"]*">([\s\S]*?)<\/element>/g;
  for (const m of xml.matchAll(elRe)) {
    const [, id, name, body] = m;
    const st = (body.match(/sType="([^"]+)"/) || [])[1] || '';
    if (st === 'Package' || !st) continue;
    if (elById.has(id)) continue;
    const e = { id, name: unesc(name), sType: st };
    els.push(e);
    elById.set(id, e);
  }

  /* konektor */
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
    const c = { id, src, dst, type, name };
    cons.push(c);
    conById.set(id, c);
  }

  /* diagram */
  const diagrams = [];
  const dgRe = /<diagram xmi:id="[^"]+">([\s\S]*?)<\/diagram>/g;
  for (const m of xml.matchAll(dgRe)) {
    const body = m[1];
    const pm = body.match(/<properties name="([^"]*)" type="([^"]*)"/) || [];
    const items = [];
    const itemRe = /<element geometry="Left=(-?\d+);Top=(-?\d+);Right=(-?\d+);Bottom=(-?\d+);" subject="([^"]+)" seqno="(\d+)"/g;
    for (const mm of body.matchAll(itemRe)) {
      items.push({ id: mm[5], seq: +mm[6], l: +mm[1], t: +mm[2], r: +mm[3], b: +mm[4] });
    }
    const order = [];
    const linkRe = /<element geometry="SX=[^"]*" subject="([^"]+)"/g;
    for (const mm of body.matchAll(linkRe)) order.push(mm[1]);

    const onDiagram = new Set(items.map((i) => i.id));
    const links = [];
    const seen = new Set();
    for (const cid of order) {
      if (seen.has(cid)) continue;
      const c = conById.get(cid);
      if (!c || !onDiagram.has(c.src) || !onDiagram.has(c.dst)) continue;
      seen.add(cid);
      links.push({ src: c.src, dst: c.dst, type: c.type, name: c.name });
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

/* ---------------- susun data untuk skrip ---------------- */
const model = [];
for (const f of FILES) {
  const { pkgName, els, diagrams } = parse(f);
  model.push({
    pkg: pkgName,
    els: els.map((e) => ({
      id: e.id,
      name: e.name,
      eaType: TYPE_MAP[e.sType] || 'Class',
      sub: e.sType === 'Initial' || e.sType === 'Final' ? e.sType : '',
      /* boundary di diagram sequence: Class + stereotype boundary, sama seperti berkas .qea */
      st: e.sType === 'Boundary' && pkgName.startsWith('03') ? 'boundary' : ''
    })),
    diagrams
  });
}

const JS = (v) => JSON.stringify(v);

const parts = [];
parts.push(`/**
 * Kizuna Kitchen - pembuat diagram UML di Enterprise Architect.
 *
 * CARA PAKAI
 *  1. Buka project EA. Pilih satu Package kosong tempat diagram dibuat.
 *  2. Buka jendela Scripting: ribbon Develop > Scripting (atau Tools > Scripting).
 *  3. Klik kanan di Script Library > Add New Script, beri nama, dan pilih tipe JavaScript.
 *  4. Hapus isi contoh, tempel seluruh isi berkas ini, lalu klik Run (F5).
 *  5. Hasil: package "Kizuna UML" berisi 4 package dan 14 diagram.
 *
 * Tidak butuh impor XMI. Semua dibuat lewat Automation API.
 */
`);

/* data */
parts.push('var MODEL = [');
model.forEach((pg, pi) => {
  const els = pg.els.map((e) => [e.name, e.eaType, e.sub, e.st]);
  parts.push(`{pkg:${JS(pg.pkg)},els:[${els.map((e) => `[${e.map(JS).join(',')}]`).join(',')}],`);
  const elIndex = new Map(pg.els.map((e, i) => [e.id, i]));
  const dgs = pg.diagrams.map((d) => {
    const objs = d.items.map((it) => {
      const e = pg.els.find((x) => x.id === it.id);
      return [e ? e.name : '?', it.l, it.t, it.r, it.b, elIndex.has(it.id) ? elIndex.get(it.id) : -1];
    });
    const links = d.links.map((l) => [elIndex.get(l.src), elIndex.get(l.dst), l.type, l.name]);
    return `{n:${JS(d.name)},t:${JS(d.type)},o:[${objs.map((o) => `[${o.map(JS).join(',')}]`).join(',')}],l:[${links
      .map((l) => `[${l[0]},${l[1]},${JS(l[2])},${JS(l[3])}]`)
      .join(',')}]}`;
  });
  parts.push(`d:[${dgs.join(',')}]}${pi < model.length - 1 ? ',' : ''}`);
});
parts.push('];');
parts.push('');

parts.push(`var log = '';
function say(s) { log += s + '\\n'; Session.Output(s); }

function addElement(pkg, name, type, sub, st) {
  var e = pkg.Elements.AddNew(name, type);
  if (sub == 'Initial') { e.Subtype = 100; }
  if (sub == 'Final') { e.Subtype = 101; }
  if (st) { e.Stereotype = st; }
  if (e.Update()) { return e; }
  // Cadangan: node awal/akhir dibuat sebagai StateNode.
  var e2 = pkg.Elements.AddNew(name, 'StateNode');
  if (sub == 'Initial') { e2.Subtype = 100; }
  if (sub == 'Final') { e2.Subtype = 101; }
  e2.Update();
  return e2;
}

function main() {
  var repo = Repository;
  var target = repo.GetTreeSelectedPackage();

  var root;
  if (target != null) {
    root = target.Packages.AddNew('Kizuna UML', '');
  } else {
    var modelPkg = repo.Models.GetAt(0);
    root = modelPkg.Packages.AddNew('Kizuna UML', '');
  }
  root.Update();
  say('Package induk: ' + root.Name);

  var dibuat = 0, gagal = 0;

  for (var m = 0; m < MODEL.length; m++) {
    var spec = MODEL[m];
    var pkg = root.Packages.AddNew(spec.pkg, '');
    pkg.Update();

    var ids = [];
    for (var i = 0; i < spec.els.length; i++) {
      var d = spec.els[i];
      var e = addElement(pkg, d[0], d[1], d[2], d[3]);
      ids.push(e.ElementID);
    }
    say(spec.pkg + ': ' + ids.length + ' elemen');

    for (var g = 0; g < spec.d.length; g++) {
      var dgSpec = spec.d[g];
      var dg = pkg.Diagrams.AddNew(dgSpec.n, dgSpec.t);
      if (!dg.Update()) { say('GAGAL diagram ' + dgSpec.n + ': ' + dg.GetLastError()); gagal++; continue; }

      var idxOf = {};
      for (var k = 0; k < dgSpec.o.length; k++) {
        var o = dgSpec.o[k];
        if (o[5] < 0) { continue; }
        var doo = dg.DiagramObjects.AddNew('l=' + o[1] + ';r=' + o[3] + ';t=' + o[2] + ';b=' + o[4] + ';', '');
        doo.ElementID = ids[o[5]];
        doo.Update();
        idxOf[o[5]] = ids[o[5]];
      }

      for (var c = 0; c < dgSpec.l.length; c++) {
        var ln = dgSpec.l[c];
        if (idxOf[ln[0]] == null || idxOf[ln[1]] == null) { continue; }
        var src = repo.GetElementByID(idxOf[ln[0]]);
        if (src == null) { continue; }
        var con = src.Connectors.AddNew(ln[3], ln[2]);
        con.SupplierID = idxOf[ln[1]];
        if (ln[2] == 'Sequence') { con.SequenceNo = c + 1; }
        con.Update();
      }

      dg.Update();
      say('  diagram: ' + dgSpec.n + ' (' + dgSpec.t + '), ' + dgSpec.o.length + ' kotak, ' + dgSpec.l.length + ' garis');
      dibuat++;
    }
  }

  say('SELESAI: ' + dibuat + ' diagram dibuat, ' + gagal + ' gagal.');
  say('Pilih package "Kizuna UML" di Browser, lalu tekan F5 dan buka diagramnya.');
}

main();
`);

writeFileSync(OUT, parts.join('\n'), 'utf8');
const size = (parts.join('\n').length / 1024).toFixed(0);
console.log(`${OUT}: ${size} KB, ${model.reduce((a, p) => a + p.diagrams.length, 0)} diagram, ${model.reduce(
  (a, p) => a + p.els.length,
  0
)} elemen`);
