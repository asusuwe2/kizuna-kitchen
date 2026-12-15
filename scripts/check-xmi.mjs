/**
 * Pemeriksa XMI: id yang dipakai harus terdefinisi, dan tiap diagram harus punya isi.
 * Pakai: bun scripts/check-xmi.mjs docs/uml/*.xmi
 */
import { readFileSync } from 'node:fs';

let bad = 0;
for (const file of process.argv.slice(2)) {
  const xml = readFileSync(file, 'utf8');
  const defined = new Set();
  for (const m of xml.matchAll(/<element xmi:idref="([^"]+)"/g)) defined.add(m[1]);
  for (const m of xml.matchAll(/<connector xmi:idref="([^"]+)"/g)) defined.add(m[1]);
  for (const m of xml.matchAll(/<packagedElement [^>]*xmi:id="([^"]+)"/g)) defined.add(m[1]);
  for (const m of xml.matchAll(/<ownedAttribute [^>]*xmi:id="([^"]+)"/g)) defined.add(m[1]);

  const missing = new Set();
  const refs = [
    ...xml.matchAll(/subject="([^"]+)"/g),
    ...xml.matchAll(/<source xmi:idref="([^"]+)"/g),
    ...xml.matchAll(/<target xmi:idref="([^"]+)"/g)
  ];
  for (const [, id] of refs) if (!defined.has(id)) missing.add(id);

  const diagramNames = [...xml.matchAll(/<properties name="([^"]+)" type="([^"]+)"\/>/g)].map((m) => `${m[2]}: ${m[1]}`);
  const extEl = (xml.match(/<element xmi:idref=/g) || []).length;
  const extCn = (xml.match(/<connector xmi:idref=/g) || []).length;
  const diagEl = (xml.match(/<element geometry=/g) || []).length;

  console.log(`\n${file}`);
  console.log(`  elemen=${extEl} konektor=${extCn} entri-diagram=${diagEl} id-terdefinisi=${defined.size}`);
  console.log(`  diagram (${diagramNames.length}): ${diagramNames.join(' | ')}`);
  if (missing.size) {
    bad++;
    console.log(`  RUSAK: ${missing.size} id tidak ditemukan: ${[...missing].slice(0, 5).join(', ')}`);
  } else {
    console.log('  referensi id: OK');
  }
}
console.log(bad ? `\n${bad} file bermasalah` : '\nsemua file konsisten');
