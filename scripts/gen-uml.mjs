/**
 * Generator XMI 2.1 untuk Enterprise Architect (EA 16+).
 * Import di EA: Publish > Model Exchange > Import > XMI File, pilih tipe UML 2.1.
 *
 * Output di docs/uml/:
 *   01-usecase-kizuna.xmi    (Use Case diagram, 14 aktor, 96 use case)
 *   02-activity-kizuna.xmi   (6 Activity diagram dengan swimlane)
 *   03-sequence-kizuna.xmi   (6 Sequence diagram dengan combined fragment)
 *   04-class-kizuna.xmi      (Class diagram 34 kelas domain + relasi)
 *
 * Jalankan: bun scripts/gen-uml.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ACTIVITIES, SEQUENCES, USE_CASES } from './uml-content.mjs';

const OUT = 'docs/uml';
const NOW = '2026-12-13 20:00:00';
const AUTHOR = 'Kizuna';
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '&#10;')
    .replace(/\r/g, '');

let uid = 0;
let localDiagram = 0;
const hex = (n = 8) => (++uid).toString(16).toUpperCase().padStart(n, '0');
const gid = (p = 'EAID') => `${p}_${hex()}_${hex(4)}_${hex(4)}_${hex(4)}_${hex(12)}`;
let local = 100;
const lid = () => ++local;

/* ---------------- Konstanta style EA ---------------- */
const STYLE1 =
  'ShowPrivate=1;ShowProtected=1;ShowPublic=1;HideRelationships=0;Locked=0;Border=1;HighlightForeign=1;PackageContents=1;SequenceNotes=0;ScalePrintImage=0;PPgs.cx=0;PPgs.cy=0;DocSize.cx=795;DocSize.cy=1138;ShowDetails=0;Orientation=P;Zoom=100;ShowTags=0;OpParams=1;VisibleAttributeDetail=0;ShowOpRetType=1;ShowIcons=1;CollabNums=0;HideProps=0;ShowReqs=0;ShowCons=0;PaperSize=9;HideParents=0;UseAlias=0;HideAtts=0;HideOps=0;HideStereo=0;HideElemStereo=0;ShowTests=0;ShowMaint=0;ConnectorNotation=UML 2.1;ExplicitNavigability=0;ShowShape=1;AllDockable=0;AdvancedElementProps=1;AdvancedFeatureProps=1;AdvancedConnectorProps=1;m_bElementClassifier=1;SPT=1;ShowNotes=0;SuppressBrackets=0;SuppConnectorLabels=0;PrintPageHeadFoot=0;ShowAsList=0;';
const STYLE2 =
  'ExcludeRTF=0;DocAll=0;HideQuals=0;AttPkg=1;ShowTests=0;ShowMaint=0;SuppressFOC=1;MatrixActive=0;SwimlanesActive=1;KanbanActive=0;MatrixLineWidth=1;MatrixLineClr=0;MatrixLocked=0;TConnectorNotation=UML 2.1;TExplicitNavigability=0;AdvancedElementProps=1;AdvancedFeatureProps=1;AdvancedConnectorProps=1;m_bElementClassifier=1;SPT=1;MDGDgm=;STBLDgm=;ShowNotes=0;VisibleAttributeDetail=0;ShowOpRetType=1;SuppressBrackets=0;SuppConnectorLabels=0;PrintPageHeadFoot=0;ShowAsList=0;SuppressedCompartments=;Theme=:119;SaveTag=6F49BC35;';
const SWIMLANES =
  'locked=false;orientation=0;width=0;inbar=false;names=false;color=-1;bold=false;fcol=0;tcol=-1;ofCol=-1;ufCol=-1;hl=0;ufh=0;hh=0;cls=0;bw=0;hli=0;SwimlaneFont=lfh:-10,lfw:0,lfi:0,lfu:0,lfs:0,lfface:Calibri,lfe:0,lfo:0,lfchar:1,lfop:0,lfcp:0,lfq:0,lfpf=0,lfWidth=0;';
const MATRIX = 'locked=false;matrixactive=false;swimlanesactive=true;kanbanactive=false;width=1;clrLine=0;';
const APPEAR = 'BackColor=-1;BorderColor=-1;BorderWidth=-1;FontColor=-1;VSwimLanes=1;HSwimLanes=1;BorderStyle=0;';

/* ---------------- Bahan model ---------------- */
const modelParts = [];
const elements = [];
const connectors = [];
const diagrams = [];

/* ---------------- Paket ---------------- */
function addPackage(id, name, parentId, parentName) {
  modelParts.push(
    `<packagedElement xmi:type="uml:Package" xmi:id="${id}" name="${esc(name)}" visibility="public"/>`
  );
  elements.push(
    `<element xmi:idref="${id}" xmi:type="uml:Package" name="${esc(name)}" scope="public">` +
      `<model package2="${id}" package="${parentId}" tpos="0" ea_localid="${lid()}" ea_eleType="package"/>` +
      `<properties isSpecification="false" sType="Package" nType="0" scope="public"/>` +
      `<project author="${AUTHOR}" version="1.0" phase="1.0" created="${NOW}" modified="${NOW}" complexity="1" status="Proposed"/>` +
      `<code gentype="Java"/><style appearance="${APPEAR}"/><tags/><xrefs/>` +
      `<extendedProperties tagged="0" package_name="${esc(parentName)}"/><packageproperties version="1.0"/><paths/>` +
      `<times created="${NOW}" modified="${NOW}"/>` +
      `<flags iscontrolled="FALSE" isprotected="FALSE" usedtd="FALSE" logxml="FALSE" packageFlags="isModel=1;VICON=2;"/>` +
      `</element>`
  );
  return id;
}

/* ---------------- Elemen ---------------- */
function addElement({ id, name, umlType, sType, pkg, pkgName, notes = '', attrs = [], ops = [], extraProps = '', modelExtra = '' }) {
  const a = attrs
    .map((at) => {
      const aid = gid();
      const type = at.type || 'String';
      return (
        `<ownedAttribute xmi:type="uml:Property" xmi:id="${aid}" name="${esc(at.name)}" visibility="private" isStatic="false" isReadOnly="false" isDerived="false" isOrdered="false" isUnique="true" isDerivedUnion="false">` +
        `<lowerValue xmi:type="uml:LiteralInteger" xmi:id="${gid('EAID_LI')}" value="1"/>` +
        `<upperValue xmi:type="uml:LiteralInteger" xmi:id="${gid('EAID_LI')}" value="1"/>` +
        `<type xmi:idref="EAJava_${type}"/>` +
        (at.note ? `<documentation value="${esc(at.note)}"/>` : '') +
        `</ownedAttribute>`
      );
    })
    .join('');
  const modelOps = ops
    .map(
      (op) =>
        `<ownedOperation xmi:type="uml:Operation" xmi:id="${gid()}" name="${esc(op.n)}" visibility="public">` +
        (op.params || [])
          .map((p) => `<ownedParameter xmi:type="uml:Parameter" xmi:id="${gid()}" name="${esc(p)}" visibility="public"/>`)
          .join('') +
        `</ownedOperation>`
    )
    .join('');
  modelParts.push(
    `<packagedElement xmi:type="${umlType}" xmi:id="${id}" name="${esc(name)}" visibility="public">${a}${modelOps}${modelExtra}</packagedElement>`
  );

  const extAttrs = attrs.length
    ? `<attributes>${attrs
        .map(
          (at) =>
            `<attribute xmi:idref="${gid()}" name="${esc(at.name)}" scope="Private"><documentation/><model ea_localid="${lid()}" ea_guid="{${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}}"/><properties type="${esc(at.type || 'String')}" collection="false" static="0" duplicates="0" changeability="changeable"/><coords ordered="0"/><containment containment="Not Specified" position="0"/><stereotype/><bounds lower="1" upper="1"/><options/><style/><styleex value="volatile=0;"/><tags/><xrefs/></attribute>`
        )
        .join('')}</attributes>`
    : '';

  const extOps = ops.length
    ? `<operations>${ops
        .map(
          (op) =>
            `<operation xmi:idref="${gid()}" name="${esc(op.n)}" scope="Public">` +
            `<documentation/>` +
            `<model ea_localid="${lid()}" ea_guid="{${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}}"/>` +
            `<properties type="${esc(op.ret || 'void')}" static="0" const="0" pure="0" isRoot="false" isLeaf="false" isAbstract="false"/>` +
            `<stereotype/>` +
            `<parameters>${(op.params || [])
              .map(
                (p, pi) =>
                  `<parameter xmi:idref="${gid()}" name="${esc(p)}" dir="in">` +
                  `<documentation/><model ea_localid="${lid()}" ea_guid="{${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}}"/>` +
                  `<properties type="${esc(op.types?.[pi] || 'String')}" const="0"/><style/><tags/><xrefs/></parameter>`
              )
              .join('')}</parameters>` +
            `<style/><tags/><xrefs/></operation>`
        )
        .join('')}</operations>`
    : '';

  elements.push(
    `<element xmi:idref="${id}" xmi:type="${umlType}" name="${esc(name)}" scope="public">` +
      `<model package="${pkg}" tpos="0" ea_localid="${lid()}" ea_eleType="element"/>` +
      `<properties isSpecification="false" sType="${sType}" nType="0" scope="public"${notes ? ` documentation="${esc(notes)}"` : ''}${extraProps}/>` +
      `<project author="${AUTHOR}" version="1.0" phase="1.0" created="${NOW}" modified="${NOW}" complexity="1" status="Proposed"/>` +
      `<code gentype="&lt;none&gt;"/><style appearance="${APPEAR}"/><tags/><xrefs/>` +
      `<extendedProperties tagged="0" package_name="${esc(pkgName)}"/>` +
      `${extAttrs}` +
      `${extOps}` +
      `</element>`
  );
}

/* ---------------- Konektor ---------------- */
function addConnector({ id, from, to, fromName, fromType, toName, toType, eaType, name = '', lb = '', rb = '', seqno = 0, extra = '' }) {
  const role = (mult, agg) =>
    `<role visibility="Public" targetScope="instance"/>` +
    `<type${mult ? ` multiplicity="${esc(mult)}"` : ''}${agg ? ` aggregation="${agg}"` : ' aggregation="none"'} containment="Unspecified"/>` +
    `<constraints/>` +
    `<modifiers isOrdered="false" changeable="none" isNavigable="false"/>` +
    `<style value="Union=0;Derived=0;AllowDuplicates=0;Owned=0;Navigable=Non-Navigable;"/>` +
    `<documentation/><xrefs/><tags/>`;

  connectors.push(
    `<connector xmi:idref="${id}">` +
      `<source xmi:idref="${from}"><model ea_localid="${lid()}" type="${fromType}" name="${esc(fromName)}"/>${role(lb)}</source>` +
      `<target xmi:idref="${to}"><model ea_localid="${lid()}" type="${toType}" name="${esc(toName)}"/>${role(rb)}</target>` +
      `<model ea_localid="${lid()}"/>` +
      `<properties name="${esc(name)}" ea_type="${eaType}" direction="Unspecified"/>` +
      `<modifiers isRoot="false" isLeaf="false"/><parameterSubstitutions/><documentation/>` +
      `<appearance linemode="3" linecolor="-1" linewidth="0" seqno="${seqno}" headStyle="0" lineStyle="0"/>` +
      `<labels${lb ? ` lb="${esc(lb)}"` : ''}${rb ? ` rb="${esc(rb)}"` : ''}${name && eaType === 'Sequence' ? ` mt="${esc(name)}"` : ''}/>` +
      `<extendedProperties virtualInheritance="0"${extra}/><style/><xrefs/><tags/>` +
      `</connector>`
  );
}

/* ---------------- Diagram ---------------- */
function addDiagram({ id, name, type, pkg, items, links }) {
  const localID = ++localDiagram;
  const els = items
    .map(
      (it, i) =>
        `<element geometry="Left=${it.x};Top=${it.y};Right=${it.x + it.w};Bottom=${it.y + it.h};" subject="${it.id}" seqno="${i + 1}" style="DUID=${hex()};"/>`
    )
    .join('\n');
  const conns = links
    .map((l) => `<element geometry="${l.geometry || 'SX=0;SY=0;EX=0;EY=0;EDGE=1;Path=;'}" subject="${l.id}" style="DUID=${hex()};${l.hidden ? 'Hidden=1;' : ''}"/>`)
    .join('\n');

  diagrams.push(
    `<diagram xmi:id="${id}">` +
      `<model package="${pkg}" localID="${localID}" owner="${pkg}"/>` +
      `<properties name="${esc(name)}" type="${type}"/>` +
      `<project author="${AUTHOR}" version="1.0" created="${NOW}" modified="${NOW}"/>` +
      `<style1 value="${STYLE1}"/><style2 value="${STYLE2}"/>` +
      `<swimlanes value="${SWIMLANES}"/><matrixitems value="${MATRIX}"/>` +
      `<extendedProperties/><elements>${els}${conns ? '\n' + conns : ''}</elements>` +
      `</diagram>`
  );
}

/* ---------------- Bungkus XMI ---------------- */
const PRIMITIVES = ['String', 'Integer', 'Boolean', 'DateTime', 'Decimal', 'UUID', 'Text']
  .map((p) => `<packagedElement xmi:type="uml:PrimitiveType" xmi:id="EAJava_${p}" name="${p}" visibility="public"/>`)
  .join('');

function writeXmi(file, modelName) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<xmi:XMI xmi:version="2.1" xmlns:uml="http://schema.omg.org/spec/UML/2.1" xmlns:xmi="http://schema.omg.org/spec/XMI/2.1">
<xmi:Documentation exporter="Enterprise Architect" exporterVersion="6.5"/>
<uml:Model xmi:type="uml:Model" name="${esc(modelName)}" visibility="public">
${modelParts.join('\n')}
</uml:Model>
<xmi:Extension extender="Enterprise Architect" extenderID="6.5">
<elements>
${elements.join('\n')}
</elements>
<connectors>
${connectors.join('\n')}
</connectors>
<primitivetypes><packagedElement xmi:type="uml:Package" xmi:id="EAPrimitiveTypesPackage" name="EA_PrimitiveTypes_Package" visibility="public">${PRIMITIVES}</packagedElement></primitivetypes>
<profiles/>
<diagrams>
${diagrams.join('\n')}
</diagrams>
</xmi:Extension>
</xmi:XMI>
`;
  writeFileSync(file, xml);
  return { cells: elements.length + connectors.length, size: xml.length };
}

function reset() {
  localDiagram = 0;
  modelParts.length = 0;
  elements.length = 0;
  connectors.length = 0;
  diagrams.length = 0;
}

/* ================================================================== */
/* 1. USE CASE                                                         */
/* ================================================================== */
function buildUseCase() {
  reset();
  const pkg = gid('EAPK');
  const pkgName = '01 Use Case Kizuna Kitchen';
  addPackage(pkg, pkgName, 'EAPK_ROOT', 'Model');

  const W = 250, H = 56, CX = 330, CY = 100, X0 = 300, Y0 = 140;
  const PER_ROW = 5;
  const items = [];
  const groups = [];

  let row = 0;
  USE_CASES.forEach((g) => {
    const startRow = row;
    g.items.forEach((label, i) => {
      const c = i % PER_ROW;
      const r = startRow + Math.floor(i / PER_ROW);
      const x = X0 + c * CX;
      const y = Y0 + r * CY;
      const id = gid();
      addElement({ id, name: label, umlType: 'uml:UseCase', sType: 'UseCase', pkg, pkgName });
      items.push({ id, x, y, w: W, h: H, label, actor: g.actor });
      groups.push({ actor: g.actor, x, y, id });
    });
    row = startRow + Math.ceil(g.items.length / PER_ROW);
  });

  const maxY = Y0 + row * CY;
  const maxX = X0 + 4 * CX + W;

  /* batas sistem */
  const boundaryId = gid();
  addElement({ id: boundaryId, name: 'Sistem Kizuna Kitchen', umlType: 'uml:Class', sType: 'Boundary', pkg, pkgName });
  items.push({ id: boundaryId, x: X0 - 80, y: Y0 - 70, w: maxX - X0 + 160, h: maxY - Y0 + 80 });

  /* aktor */
  const left = ['Pelanggan', 'Waiter', 'Kasir', 'Chef', 'Inventory', 'Manajer'];
  const right = ['Finance', 'Owner', 'HRD', 'Marketing', 'Staf', 'Midtrans', 'Resend', 'Google OAuth'];
  const actorId = {};
  const placeActors = (names, x) => {
    names.forEach((name) => {
      const rows = groups.filter((g) => g.actor === name);
      const cy = rows.length ? (rows[0].y + rows[rows.length - 1].y) / 2 : Y0;
      const id = gid();
      addElement({ id, name, umlType: 'uml:Actor', sType: 'Actor', pkg, pkgName });
      actorId[name] = id;
      items.push({ id, x, y: Math.round(cy), w: 90, h: 90 });
    });
  };
  placeActors(left, 60);
  placeActors(right, maxX + 130);

  /* asosiasi aktor - use case */
  const links = [];
  for (const it of items) {
    if (!it.actor || !actorId[it.actor]) continue;
    const id = gid();
    addConnector({
      id,
      from: actorId[it.actor],
      fromName: it.actor,
      fromType: 'Actor',
      to: it.id,
      toName: it.label,
      toType: 'UseCase',
      eaType: 'Association'
    });
    links.push({ id });
  }

  const did = gid('EAID');
  addDiagram({ id: did, name: 'UC-01 Use Case Kizuna Kitchen', type: 'Use Case', pkg, items, links, name2: '' });
  return { file: `${OUT}/01-usecase-kizuna.xmi`, count: items.length, connections: links.length, desc: 'use case' };
}

/* ================================================================== */
/* 2. ACTIVITY                                                         */
/* ================================================================== */
function buildActivity() {
  reset();
  const pkg = gid('EAPK');
  const pkgName = '02 Activity Kizuna Kitchen';
  addPackage(pkg, pkgName, 'EAPK_ROOT', 'Model');

  const LANE_W = 250, NODE_W = 180, NODE_H = 64, X0 = 40, LANE_TOP = 40, Y0 = 160, STEP = 95;
  const summary = [];

  ACTIVITIES.forEach((act, ai) => {
    const nodeItems = [];
    const laneItems = [];
    const links = [];
    const nodes = {};

    /* kedalaman tiap node dari node awal (jalur terpanjang) */
    const preds = {};
    act.flows.forEach(([f, t]) => {
      (preds[t] = preds[t] || []).push(f);
    });
    const levelOf = (key, depth = 0) => {
      const p = preds[key] || [];
      if (!p.length || depth > act.nodes.length) return 0;
      return Math.max(...p.map((q) => levelOf(q, depth + 1) + 1));
    };
    const level = {};
    act.nodes.forEach(([key]) => {
      level[key] = levelOf(key);
    });

    /* node aktivitas */
    const occ = {};
    let bottom = Y0;
    act.nodes.forEach(([key, lane, label, kind]) => {
      const id = gid();
      const isStart = kind === 'Initial';
      const isEnd = kind === 'Final';
      const umlType = isStart
        ? 'uml:InitialNode'
        : isEnd
          ? 'uml:ActivityFinalNode'
          : kind === 'Decision'
            ? 'uml:DecisionNode'
            : 'uml:Action';
      const sType = isStart ? 'Initial' : isEnd ? 'Final' : kind === 'Decision' ? 'Decision' : 'Action';
      const name = isStart ? act.lanes[0] : isEnd ? '' : label;
      addElement({ id, name, umlType, sType, pkg, pkgName });

      const w = isStart || isEnd ? 40 : kind === 'Decision' ? 110 : NODE_W;
      const h = isStart || isEnd ? 40 : kind === 'Decision' ? 60 : NODE_H;
      const slot = `${lane}:${level[key]}`;
      occ[slot] = (occ[slot] || 0) + 1;
      const y = Y0 + level[key] * STEP + (occ[slot] - 1) * (NODE_H + 24);
      const x = X0 + lane * LANE_W + Math.round((LANE_W - w) / 2);
      nodes[key] = { id, name: label };
      nodeItems.push({ id, x, y, w, h });
      bottom = Math.max(bottom, y + h);
    });

    /* swimlane: kolom, nama di kepala kolom */
    act.lanes.forEach((lane, li) => {
      const id = gid();
      addElement({ id, name: lane, umlType: 'uml:ActivityPartition', sType: 'ActivityPartition', pkg, pkgName });
      laneItems.push({ id, x: X0 + li * LANE_W, y: LANE_TOP, w: LANE_W, h: bottom - LANE_TOP + 90 });
    });

    /* alur kontrol + label [ya] / [tidak] */
    act.flows.forEach(([from, to, guard]) => {
      const id = gid();
      addConnector({
        id,
        from: nodes[from].id,
        fromName: nodes[from].name,
        fromType: 'Action',
        to: nodes[to].id,
        toName: nodes[to].name,
        toType: 'Action',
        eaType: 'ControlFlow',
        name: guard || ''
      });
      links.push({ id });
    });

    const did = gid('EAID');
    addDiagram({
      id: did,
      name: `AD-0${ai + 1} ${act.name}`,
      type: 'Activity',
      pkg,
      items: [...laneItems, ...nodeItems],
      links
    });
    summary.push({ name: act.name, nodes: act.nodes.length, flows: act.flows.length });
  });

  return { file: `${OUT}/02-activity-kizuna.xmi`, summary, desc: 'activity' };
}

/* ================================================================== */
/* 3. SEQUENCE                                                         */
/* ================================================================== */
function buildSequence() {
  reset();
  const pkg = gid('EAPK');
  const pkgName = '03 Sequence Kizuna Kitchen';
  addPackage(pkg, pkgName, 'EAPK_ROOT', 'Model');

  const GAP = 210, HEAD_W = 90, HEAD_H = 70, ACTOR_H = 100, X0 = 60, TOP = 40, FIRST = 180, STEP = 52;
  const summary = [];

  SEQUENCES.forEach((seq, si) => {
    const headItems = [];
    const fragItems = [];
    const links = [];
    const headId = {};
    const cx = {};
    const actors = new Set(seq.actors || []);
    const msgY = (i) => FIRST + i * STEP;

    /* peserta: aktor (manusia) atau boundary (UI / controller / basis data) */
    seq.lifelines.forEach((name, i) => {
      const isActor = actors.has(name);
      const id = gid();
      headId[name] = id;
      cx[name] = X0 + i * GAP + HEAD_W / 2;
      addElement({
        id,
        name,
        umlType: isActor ? 'uml:Actor' : 'uml:Class',
        sType: isActor ? 'Actor' : 'Boundary',
        pkg,
        pkgName
      });
      headItems.push({ id, x: X0 + i * GAP, y: TOP, w: HEAD_W, h: isActor ? ACTOR_H : HEAD_H });
    });

    /* combined fragment (alt / opt / loop) */
    (seq.fragments || []).forEach((f) => {
      const fromIdx = Math.min(f.from, f.to);
      const toIdx = Math.max(f.from, f.to);
      const involved = seq.messages.slice(fromIdx, toIdx + 1).flatMap(([a, b]) => [a, b]);
      const xs = involved.map((n) => cx[n]);
      const left = Math.round(Math.min(...xs) - HEAD_W / 2 - 25);
      const right = Math.round(Math.max(...xs) + HEAD_W / 2 + 25);
      const id = gid();
      addElement({
        id,
        name: f.guard,
        umlType: 'uml:CombinedFragment',
        sType: 'InteractionFragment',
        pkg,
        pkgName,
        notes: f.note || f.guard,
        extraProps: ` interactionOperator="${(f.op || 'alt').toLowerCase()}"`
      });
      /* EA menaruh pesan mulai y=125 dengan jarak 39 px; fragmen mengikuti itu */
      fragItems.push({
        id,
        x: left,
        y: 125 + fromIdx * 39 - 26,
        w: right - left,
        h: (toIdx - fromIdx) * 39 + 60
      });
    });

    /* pesan: posisi Y nyata, supaya EA menggambar urutan yang benar */
    seq.messages.forEach(([from, to, text], mi) => {
      const id = gid();
      const y = -msgY(mi);
      const self = from === to;
      const sx = Math.round(cx[from]) + (self ? 18 : 0);
      const ex = Math.round(cx[to]) + (self ? 18 : 0);
      addConnector({
        id,
        from: headId[from],
        fromName: from,
        fromType: 'Sequence',
        to: headId[to],
        toName: to,
        toType: 'Sequence',
        eaType: 'Sequence',
        name: text,
        seqno: mi + 1,
        extra: ` sequence_points="PtStartX=${sx};PtStartY=${y};PtEndX=${ex};PtEndY=${y};" privatedata1="Synchronous" privatedata2="retval=void;" privatedata3="Call" privatedata4="0"`
      });
      links.push({ id });
    });

    const did = gid('EAID');
    addDiagram({
      id: did,
      name: `SD-0${si + 1} ${seq.name}`,
      type: 'Sequence',
      pkg,
      items: [...fragItems, ...headItems],
      links
    });
    summary.push({ name: seq.name, lifelines: seq.lifelines.length, messages: seq.messages.length });
  });

  return { file: `${OUT}/03-sequence-kizuna.xmi`, summary, desc: 'sequence' };
}

/* ================================================================== */
/* 4. CLASS                                                            */
/* ================================================================== */
function parseSchema() {
  const src = readFileSync('packages/db/src/schema.ts', 'utf8');
  const tables = [];
  const re = /export const (\w+) = pgTable\(\s*'(\w+)',\s*\{([\s\S]*?)\n\s*\}\s*,?/g;
  let m;
  while ((m = re.exec(src))) {
    const body = m[3];
    const cols = [];
    const colRe = /^\s*(\w+):\s*(\w+)\('([^']+)'(?:\s*,\s*\{([^}]*)\})?\)([^\n]*)$/gm;
    let c;
    while ((c = colRe.exec(body))) {
      const [, prop, kind, name, opts, rest] = c;
      let type = 'String';
      if (kind === 'uuid') type = 'UUID';
      else if (kind === 'text') type = 'Text';
      else if (kind === 'integer') type = 'Integer';
      else if (kind === 'boolean') type = 'Boolean';
      else if (kind === 'timestamp') type = 'DateTime';
      else if (kind === 'numeric') type = 'Decimal';
      else if (kind === 'varchar') type = 'String';
      const fkMatch = rest.match(/references\(\(\)\s*=>\s*(\w+)\./);
      cols.push({
        prop,
        name,
        type,
        pk: /primaryKey\(\)/.test(rest),
        fk: fkMatch ? fkMatch[1] : null,
        unique: /\.unique\(\)/.test(rest),
        length: opts?.match(/length:\s*(\d+)/)?.[1]
      });
    }
    tables.push({ constName: m[1], table: m[2], cols });
  }
  return tables;
}

const CLASS_NAME = {
  roles: 'Role', users: 'User', otp_verifications: 'OtpVerification', notifications: 'Notification',
  audit_logs: 'AuditLog', customer_accounts: 'CustomerAccount', newsletter_subscribers: 'NewsletterSubscriber',
  outlets: 'Outlet', employees: 'Employee', shifts: 'Shift', schedules: 'Schedule', attendance: 'Attendance',
  payrolls: 'Payroll', job_applicants: 'JobApplicant', categories: 'Category', menus: 'Menu',
  ingredients: 'Ingredient', recipe_ingredients: 'RecipeIngredient', chef_profiles: 'ChefProfile',
  suppliers: 'Supplier', outlet_stocks: 'OutletStock', stock_movements: 'StockMovement',
  purchase_orders: 'PurchaseOrder', po_items: 'PoItem', restaurant_tables: 'RestaurantTable',
  reservations: 'Reservation', orders: 'Order', order_items: 'OrderItem', payments: 'Payment',
  kizuna_members: 'KizunaMember', point_transactions: 'PointTransaction', promotions: 'Promotion',
  campaigns: 'Campaign', reviews: 'Review'
};

/* Operasi (method) tiap kelas domain — diambil dari perilaku nyata di kode */
const CLASS_OPS = {
  users: [{ n: 'authenticate', ret: 'Boolean' }, { n: 'updateProfile', ret: 'void' }],
  otp_verifications: [{ n: 'verify', ret: 'Boolean', params: ['code'], types: ['String'] }, { n: 'isExpired', ret: 'Boolean' }],
  notifications: [{ n: 'markRead', ret: 'void' }],
  customer_accounts: [{ n: 'verifyEmail', ret: 'void' }, { n: 'addPoints', ret: 'void', params: ['points'], types: ['Integer'] }],
  outlets: [{ n: 'isOpen', ret: 'Boolean', params: ['now'], types: ['DateTime'] }],
  employees: [{ n: 'clockIn', ret: 'Attendance' }, { n: 'clockOut', ret: 'void' }],
  shifts: [{ n: 'overlaps', ret: 'Boolean', params: ['other'], types: ['Shift'] }],
  schedules: [{ n: 'publish', ret: 'void' }],
  attendance: [{ n: 'isLate', ret: 'Boolean' }],
  payrolls: [{ n: 'computeTax', ret: 'Decimal' }, { n: 'markSent', ret: 'void' }],
  job_applicants: [{ n: 'moveStage', ret: 'void', params: ['stage'], types: ['String'] }],
  menus: [{ n: 'priceFor', ret: 'Integer', params: ['outlet'], types: ['Outlet'] }, { n: 'isAvailableNow', ret: 'Boolean' }],
  ingredients: [{ n: 'isExpiringSoon', ret: 'Boolean', params: ['days'], types: ['Integer'] }],
  recipe_ingredients: [{ n: 'cost', ret: 'Decimal' }],
  suppliers: [{ n: 'performance', ret: 'Decimal' }],
  outlet_stocks: [{ n: 'isBelowMinimum', ret: 'Boolean' }],
  purchase_orders: [{ n: 'needsOwnerSignature', ret: 'Boolean' }, { n: 'receive', ret: 'void', params: ['qty'], types: ['Decimal'] }],
  po_items: [{ n: 'receive', ret: 'void', params: ['qty'], types: ['Decimal'] }],
  restaurant_tables: [{ n: 'assign', ret: 'void' }, { n: 'release', ret: 'void' }],
  reservations: [{ n: 'confirm', ret: 'void' }, { n: 'seat', ret: 'void' }, { n: 'markNoShow', ret: 'void' }],
  orders: [{ n: 'calculateTotals', ret: 'Decimal' }, { n: 'addItem', ret: 'void', params: ['menu', 'qty'], types: ['Menu', 'Integer'] }, { n: 'markPaid', ret: 'void' }, { n: 'cancel', ret: 'void', params: ['reason'], types: ['String'] }],
  order_items: [{ n: 'subtotal', ret: 'Integer' }],
  payments: [{ n: 'verifySignature', ret: 'Boolean' }, { n: 'markPaid', ret: 'void' }],
  kizuna_members: [{ n: 'addPoints', ret: 'void', params: ['points'], types: ['Integer'] }, { n: 'redeem', ret: 'Boolean', params: ['points'], types: ['Integer'] }],
  point_transactions: [{ n: 'isExpired', ret: 'Boolean' }],
  promotions: [{ n: 'isValid', ret: 'Boolean', params: ['now'], types: ['DateTime'] }, { n: 'apply', ret: 'Integer', params: ['total'], types: ['Integer'] }],
  campaigns: [{ n: 'addSpend', ret: 'void', params: ['amount'], types: ['Integer'] }],
  reviews: [{ n: 'moderate', ret: 'void' }]
};

function buildClass() {
  reset();
  const pkg = gid('EAPK');
  const pkgName = '04 Class Diagram Kizuna Kitchen';
  addPackage(pkg, pkgName, 'EAPK_ROOT', 'Model');

  const tables = parseSchema().filter((t) => CLASS_NAME[t.table]);
  const W = 260, X0 = 80, Y0 = 80, GAPX = 360, GAPY = 60, COLS = 6;
  const items = [];
  const links = [];
  const idOf = {};
  const byTable = {};

  /* tinggi tiap kelas */
  const heights = {};
  tables.forEach((t) => {
    const o = CLASS_OPS[t.table]?.length || 0;
    heights[t.table] = 40 + t.cols.length * 18 + (o ? 20 + o * 16 : 0);
  });

  const colY = new Array(COLS).fill(Y0);
  tables.forEach((t, i) => {
    const col = i % COLS;
    const x = X0 + col * GAPX;
    const y = colY[col];
    const id = gid();
    idOf[t.table] = id;
    byTable[t.table] = t;
    addElement({
      id,
      name: CLASS_NAME[t.table],
      umlType: 'uml:Class',
      sType: 'Class',
      pkg,
      pkgName,
      notes: `Tabel ${t.table}`,
      attrs: t.cols.map((c) => ({
        name: `${c.name}${c.pk ? ' «PK»' : c.fk ? ' «FK»' : ''}`,
        type: c.type,
        note: c.pk ? 'Primary key' : c.fk ? `FK ke ${CLASS_NAME[c.fk] || c.fk}` : ''
      })),
      ops: CLASS_OPS[t.table] || []
    });
    items.push({ id, x, y, w: W, h: heights[t.table] });
    colY[col] = y + heights[t.table] + GAPY;
  });

  /* asosiasi dari foreign key */
  for (const t of tables) {
    for (const c of t.cols) {
      if (!c.fk || !idOf[c.fk]) continue;
      const child = byTable[t.table];
      const parent = byTable[c.fk];
      const id = gid();
      const oneSide = c.unique ? '1' : '1';
      const manySide = c.unique ? '1' : '0..*';
      addConnector({
        id,
        from: idOf[c.fk],
        fromName: CLASS_NAME[c.fk],
        fromType: 'Class',
        to: idOf[t.table],
        toName: CLASS_NAME[t.table],
        toType: 'Class',
        eaType: 'Association',
        name: `${c.name}`,
        lb: oneSide,
        rb: manySide
      });
      void child;
      void parent;
      links.push({ id });
    }
  }

  const did = gid('EAID');
  addDiagram({ id: did, name: 'CD-01 Class Diagram Domain Kizuna Kitchen', type: 'Logical', pkg, items, links });
  return { file: `${OUT}/04-class-kizuna.xmi`, classes: tables.length, links: links.length, desc: 'class' };
}

/* ================================================================== */
/* 0. BERKAS UJI KECIL (untuk memastikan diagram ikut terimpor)        */
/* ================================================================== */
function buildMini() {
  reset();
  const pkg = gid('EAPK');
  const pkgName = '00 Uji Impor Diagram';
  addPackage(pkg, pkgName, 'EAPK_ROOT', 'Model');

  const actor = gid();
  addElement({ id: actor, name: 'Pelanggan', umlType: 'uml:Actor', sType: 'Actor', pkg, pkgName });
  const uc1 = gid();
  addElement({ id: uc1, name: 'Uji diagram A', umlType: 'uml:UseCase', sType: 'UseCase', pkg, pkgName });
  const uc2 = gid();
  addElement({ id: uc2, name: 'Uji diagram B', umlType: 'uml:UseCase', sType: 'UseCase', pkg, pkgName });

  const c1 = gid();
  addConnector({ id: c1, from: actor, fromName: 'Pelanggan', fromType: 'Actor', to: uc1, toName: 'Uji diagram A', toType: 'UseCase', eaType: 'Association' });
  const c2 = gid();
  addConnector({ id: c2, from: actor, fromName: 'Pelanggan', fromType: 'Actor', to: uc2, toName: 'Uji diagram B', toType: 'UseCase', eaType: 'Association' });

  addDiagram({
    id: gid('EAID'),
    name: 'UC-00 Uji Impor',
    type: 'Use Case',
    pkg,
    items: [
      { id: actor, x: 60, y: 160, w: 90, h: 90 },
      { id: uc1, x: 300, y: 90, w: 220, h: 56 },
      { id: uc2, x: 300, y: 260, w: 220, h: 56 }
    ],
    links: [{ id: c1 }, { id: c2 }]
  });

  return `${OUT}/00-uji-impor.xmi`;
}

/* ================================================================== */
/* Jalankan                                                            */
/* ================================================================== */
mkdirSync(OUT, { recursive: true });

const miniFile = buildMini();
writeXmi(miniFile, 'Kizuna Kitchen - Uji Impor');
console.log(`${miniFile}: berkas uji (1 diagram kecil)`);

let r = buildUseCase();
let w = writeXmi(r.file, 'Kizuna Kitchen - Use Case');
console.log(`${r.file}: ${w.cells} elemen/konektor, ${r.connections} asosiasi aktor`);

r = buildActivity();
w = writeXmi(r.file, 'Kizuna Kitchen - Activity');
console.log(`${r.file}: ${r.summary.length} activity diagram, ${w.cells} elemen/konektor`);

r = buildSequence();
w = writeXmi(r.file, 'Kizuna Kitchen - Sequence');
console.log(`${r.file}: ${r.summary.length} sequence diagram, ${w.cells} elemen/konektor`);

r = buildClass();
w = writeXmi(r.file, 'Kizuna Kitchen - Class');
console.log(`${r.file}: ${r.classes} kelas, ${r.links} asosiasi`);
