'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangleIcon, DownloadIcon, FlaskConicalIcon, PackageCheckIcon, PlusIcon, TruckIcon } from 'lucide-react';
import { menus, outlets } from '@kizuna/shared';
import { useOutletOps } from './ops-context';
import { Btn, Bar, Empty, Field, Modal, Panel, Pill, SelectInput, Stat, Table, Tabs, TextArea, TextInput, downloadCsv, money } from './kit';
import { InventoryBatches, InventoryReceive, InventoryVariance } from './stock-extras';
import { OpnamePanel } from '@/components/opname-panel';
import type { PurchaseOrder } from './types';
import { useStaff } from '@/stores/staff';

type Tab = 'stock' | 'po' | 'supplier' | 'waste' | 'transfer' | 'opname' | 'budget' | 'recipe' | 'batch' | 'receive';

export function InventoryPanel() {
  const { board, error, reload, act } = useOutletOps();
  const staff = useStaff((state) => state.staff);
  const [tab, setTab] = useState<Tab>('stock');
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustId, setAdjustId] = useState('');
  const [adjustQty, setAdjustQty] = useState(0);
  const [adjustReason, setAdjustReason] = useState('Koreksi stok');
  const [wasteOpen, setWasteOpen] = useState(false);
  const [wasteId, setWasteId] = useState('');
  const [wasteQty, setWasteQty] = useState(1);
  const [wasteReason, setWasteReason] = useState('Rusak');
  const [supplierOpen, setSupplierOpen] = useState(false);
  const [supplierForm, setSupplierForm] = useState({ id: '', name: '', contact: '', halalCert: true, certExpiry: '', score: 80, leadDays: 2 });
  const [poOpen, setPoOpen] = useState(false);
  const [poSupplier, setPoSupplier] = useState('');
  const [poLines, setPoLines] = useState<{ ingredientId: string; qty: number }[]>([]);
  const [poNote, setPoNote] = useState('Restock outlet');
  const [receivePo, setReceivePo] = useState<PurchaseOrder | null>(null);
  const [receiveQty, setReceiveQty] = useState<Record<string, number>>({});
  const [receiveLot, setReceiveLot] = useState<Record<string, string>>({});
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferItem, setTransferItem] = useState('');
  const [transferQty, setTransferQty] = useState(1);
  const [transferTo, setTransferTo] = useState('KZ-SC');
  const [budget, setBudget] = useState(0);
  const [recipeMenu, setRecipeMenu] = useState('');
  const [recipeDraft, setRecipeDraft] = useState<Record<string, number>>({});
  const [recipeNotice, setRecipeNotice] = useState<string | null>(null);
  const [recipeBusy, setRecipeBusy] = useState(false);

  const recipes = board?.inventory.recipes ?? {};
  const recipeIds = Object.keys(recipes);

  useEffect(() => {
    if (!recipeMenu && recipeIds.length) setRecipeMenu(recipeIds[0]!);
  }, [recipeIds, recipeMenu]);

  useEffect(() => {
    const lines = recipes[recipeMenu] ?? [];
    setRecipeDraft(Object.fromEntries(lines.map((line) => [line.ingredientId, line.qty])));
  }, [recipeMenu, board]);

  async function saveRecipe() {
    if (!board || !recipeMenu) return;
    const lines = Object.entries(recipeDraft).map(([ingredientId, qty]) => ({ ingredientId, qty: Number(qty) }));
    if (lines.some((line) => !Number.isFinite(line.qty) || line.qty <= 0)) {
      setRecipeNotice('Isi jumlah lebih dari 0 untuk setiap bahan.');
      return;
    }
    setRecipeBusy(true);
    setRecipeNotice(null);
    const message = await act('inv.recipe.set', { menuId: recipeMenu, lines });
    setRecipeNotice(message ?? 'Resep gagal disimpan. Periksa jumlah bahan.');
    setRecipeBusy(false);
  }

  const lowStock = board?.inventory.ingredients.filter((item) => item.qty <= item.min) ?? [];
  const expiring = board?.inventory.ingredients.filter((item) => item.expiry && new Date(item.expiry).getTime() <= Date.now() + 7 * 86_400_000) ?? [];
  const pendingPo = board?.inventory.purchaseOrders.filter((po) => po.status === 'pending') ?? [];

  const wasteTotal = useMemo(() => board?.inventory.waste.reduce((sum, row) => sum + row.cost, 0) ?? 0, [board]);
  const poValue = useMemo(
    () => board?.inventory.purchaseOrders.reduce((sum, po) => sum + po.items.reduce((inner, item) => inner + item.qty * item.price, 0), 0) ?? 0,
    [board]
  );

  if (!board) {
    if (error) {
      return (
        <div className="space-y-3">
          <Empty title="Gagal memuat inventory" body={error} />
          <div className="flex justify-center">
            <Btn variant="gold" onClick={() => void reload()}>Coba lagi</Btn>
          </div>
        </div>
      );
    }
    return <Empty title="Memuat inventory…" />;
  }

  const canApprove = staff?.role === 'manajer';

  function openPo() {
    if (!board) return;
    setPoSupplier(board.inventory.suppliers[0]?.id ?? '');
    setPoLines([{ ingredientId: board.inventory.ingredients[0]?.id ?? '', qty: 1 }]);
    setPoOpen(true);
  }

  function poTotal(items: { qty: number; price: number }[]) {
    return items.reduce((sum, item) => sum + item.qty * item.price, 0);
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Bahan di bawah minimum" value={lowStock.length} note="Buat PO atau transfer dari outlet lain" tone={lowStock.length ? 'danger' : 'matcha'} />
        <Stat label="Mendekati kedaluwarsa" value={expiring.length} note="≤ 7 hari" tone={expiring.length ? 'gold' : 'default'} />
        <Stat label="PO menunggu approval" value={pendingPo.length} note={`Nilai total ${money(poValue)}`} />
        <Stat label="Waste bulan ini" value={money(wasteTotal)} note="Selisih bahan & alasan tercatat" tone="danger" />
      </div>

      {(lowStock.length > 0 || expiring.length > 0) && (
        <div className="grid gap-2 sm:grid-cols-2">
          {lowStock.length > 0 && (
            <div className="rounded-xl border border-vermilion/35 bg-vermilion/[0.06] px-3 py-2 text-[0.7rem] text-vermilion">
              <p className="flex items-center gap-1.5 font-semibold"><AlertTriangleIcon className="size-3.5" /> Stok kritis</p>
              <p className="mt-1 text-foreground/70">{lowStock.map((item) => `${item.name} ${item.qty}/${item.min} ${item.unit}`).join(' · ')}</p>
            </div>
          )}
          {expiring.length > 0 && (
            <div className="rounded-xl border border-gold/35 bg-gold/[0.06] px-3 py-2 text-[0.7rem] text-gold">
              <p className="font-semibold">Segera kedaluwarsa</p>
              <p className="mt-1 text-foreground/70">{expiring.map((item) => `${item.name} (${item.expiry?.slice(0, 10)})`).join(' · ')}</p>
            </div>
          )}
        </div>
      )}

      <Tabs
        tabs={[
          { id: 'stock', label: 'Stok & pergerakan' },
          { id: 'po', label: 'Purchase order', badge: pendingPo.length },
          { id: 'supplier', label: 'Supplier' },
          { id: 'waste', label: 'Waste' },
          { id: 'transfer', label: 'Transfer' },
          { id: 'opname', label: 'Opname' },
          { id: 'recipe', label: 'Resep menu', badge: board.inventory.customRecipes.length || undefined },
          { id: 'batch', label: 'Batch & selisih' },
          { id: 'receive', label: 'Penerimaan & invoice' },
          { id: 'budget', label: 'Budget' }
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'batch' && (
        <div className="space-y-4">
          <InventoryBatches />
          <InventoryVariance />
        </div>
      )}

      {tab === 'receive' && <InventoryReceive />}

      {tab === 'stock' && (
        <Panel
          title="Stok bahan"
          subtitle={`${board.inventory.ingredients.length} bahan · sertifikat halal melekat pada supplier`}
          actions={
            <>
              <Btn variant="outline" onClick={() => { setAdjustId(board.inventory.ingredients[0]?.id ?? ''); setAdjustQty(0); setAdjustOpen(true); }}>Penyesuaian</Btn>
              <Btn variant="outline" onClick={() => { setWasteId(board.inventory.ingredients[0]?.id ?? ''); setWasteOpen(true); }}>Catat waste</Btn>
              <Btn
                variant="ghost"
                onClick={() =>
                  downloadCsv(
                    `stok-${board.outlet.code}.csv`,
                    ['Bahan', 'Qty', 'Satuan', 'Minimum', 'Kedaluwarsa', 'Harga'],
                    board.inventory.ingredients.map((item) => [item.name, item.qty, item.unit, item.min, item.expiry?.slice(0, 10) ?? '-', item.price])
                  )
                }
              >
                <DownloadIcon className="size-3.5" /> CSV
              </Btn>
            </>
          }
        >
          <Table
            head={['Bahan', 'Stok', 'Minimum', 'Kedaluwarsa', 'Nilai', 'Status']}
            rows={board.inventory.ingredients.map((item) => [
              <span key="name" className="font-medium">{item.name}</span>,
              <span key="qty" className={item.qty <= item.min ? 'text-vermilion' : ''}>{item.qty} {item.unit}</span>,
              `${item.min} ${item.unit}`,
              item.expiry ? item.expiry.slice(0, 10) : '—',
              money(item.qty * item.price),
              <div key="status" className="flex gap-1">
                {item.qty <= item.min ? <Pill tone="danger">Kritis</Pill> : <Pill tone="matcha">Aman</Pill>}
                {item.halalCert && <Pill tone="gold">Halal</Pill>}
              </div>
            ])}
          />
          <div className="mt-5">
            <h3 className="font-serif text-sm">Riwayat pergerakan stok</h3>
            <Table
              className="mt-2"
              head={['Waktu', 'Bahan', 'Qty', 'Jenis', 'Alasan']}
              rows={board.inventory.movements.slice(0, 10).map((row) => [
                new Date(row.at).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
                row.name,
                `${row.qty > 0 ? '+' : ''}${row.qty}`,
                <Pill key="type" tone={row.type === 'in' ? 'matcha' : row.type === 'waste' ? 'danger' : 'muted'}>{row.type}</Pill>,
                row.reason
              ])}
            />
          </div>
        </Panel>
      )}

      {tab === 'po' && (
        <Panel
          title="Purchase order"
          subtitle="PO multi-item dengan status approval, pengiriman, dan penerimaan sebagian"
          actions={<Btn variant="gold" onClick={openPo}><PlusIcon className="size-3.5" /> Buat PO</Btn>}
        >
          <div className="space-y-3">
            {board.inventory.purchaseOrders.map((po) => {
              const supplier = board.inventory.suppliers.find((row) => row.id === po.supplierId);
              const total = poTotal(po.items);
              const remaining = po.items.reduce((sum, item) => sum + (item.qty - item.receivedQty), 0);
              return (
                <div key={po.id} className="rounded-xl border border-foreground/10 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[0.7rem] font-semibold">{po.code}</p>
                      <p className="mt-0.5 text-[0.66rem] text-muted-foreground">{supplier?.name ?? 'Supplier'} · {po.items.length} bahan · {po.note}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Pill tone={po.status === 'received' ? 'matcha' : po.status === 'rejected' ? 'danger' : po.status === 'pending' ? 'gold' : 'lilac'}>{po.status}</Pill>
                      <span className="text-[0.72rem] font-semibold text-gold">{money(total)}</span>
                    </div>
                  </div>
                  <div className="mt-2 grid gap-1 text-[0.66rem] sm:grid-cols-2">
                    {po.items.map((item) => (
                      <p key={item.ingredientId} className="text-muted-foreground">
                        {item.name} · {item.receivedQty}/{item.qty} {item.unit} · {money(item.price)}/{item.unit}
                      </p>
                    ))}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {canApprove && po.status === 'pending' && (
                      <>
                        <Btn size="xs" variant="matcha" onClick={() => void act('inv.po.status', { id: po.id, status: 'approved' })}>Setujui</Btn>
                        <Btn size="xs" variant="danger" onClick={() => void act('inv.po.status', { id: po.id, status: 'rejected' })}>Tolak</Btn>
                      </>
                    )}
                    {po.status === 'approved' && <Btn size="xs" variant="outline" onClick={() => void act('inv.po.status', { id: po.id, status: 'shipped' })}>Tandai dikirim</Btn>}
                    {(po.status === 'approved' || po.status === 'shipped' || po.status === 'partial') && remaining > 0 && (
                      <Btn
                        size="xs"
                        variant="gold"
                        onClick={() => {
                          setReceivePo(po);
                          setReceiveQty(Object.fromEntries(po.items.map((item) => [item.ingredientId, Math.max(0, item.qty - item.receivedQty)])));
                          setReceiveLot(Object.fromEntries(po.items.map((item) => [item.ingredientId, `LOT-${Date.now().toString().slice(-6)}`])));
                        }}
                      >
                        Terima barang
                      </Btn>
                    )}
                    {po.status === 'received' && <Pill tone="muted">Diterima lengkap</Pill>}
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      {tab === 'supplier' && (
        <Panel
          title="Supplier halal"
          subtitle="Skor kinerja, lead time, harga terakhir, dan masa berlaku sertifikat"
          actions={<Btn variant="gold" onClick={() => { setSupplierForm({ id: '', name: '', contact: '', halalCert: true, certExpiry: '', score: 80, leadDays: 2 }); setSupplierOpen(true); }}><PlusIcon className="size-3.5" /> Supplier</Btn>}
        >
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {board.inventory.suppliers.map((supplier) => (
              <div key={supplier.id} className="rounded-xl border border-foreground/10 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-serif text-sm">{supplier.name}</p>
                    <p className="text-[0.62rem] text-muted-foreground">{supplier.contact}</p>
                  </div>
                  {supplier.halalCert ? <Pill tone="gold">Halal</Pill> : <Pill tone="danger">Belum</Pill>}
                </div>
                <div className="mt-2 space-y-1 text-[0.66rem] text-muted-foreground">
                  <p>Skor {supplier.score}/100 · lead {supplier.leadDays} hari</p>
                  <p>Sertifikat s.d. {supplier.certExpiry}</p>
                  <p>{Object.keys(supplier.prices).length} harga bahan tersimpan</p>
                </div>
                <div className="mt-2 flex gap-1.5">
                  <Btn
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      setSupplierForm({
                        id: supplier.id,
                        name: supplier.name,
                        contact: supplier.contact,
                        halalCert: supplier.halalCert,
                        certExpiry: supplier.certExpiry,
                        score: supplier.score,
                        leadDays: supplier.leadDays
                      });
                      setSupplierOpen(true);
                    }}
                  >
                    Edit
                  </Btn>
                  <Btn size="xs" variant="ghost" className="text-vermilion" onClick={() => void act('inv.supplier.delete', { id: supplier.id })}>Hapus</Btn>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'waste' && (
        <Panel title="Waste & selisih" subtitle="Catat bahan rusak, tumpah, atau kedaluwarsa" actions={<Btn variant="gold" onClick={() => setWasteOpen(true)}><PlusIcon className="size-3.5" /> Waste</Btn>}>
          <Table
            head={['Waktu', 'Bahan', 'Qty', 'Alasan', 'Biaya', 'Oleh']}
            rows={board.inventory.waste.map((row) => [
              new Date(row.at).toLocaleDateString('id-ID'),
              row.name,
              `${row.qty} ${row.unit}`,
              row.reason,
              money(row.cost),
              row.by
            ])}
          />
          <p className="mt-2 text-[0.66rem] text-muted-foreground">Total waste tercatat: <span className="text-gold">{money(wasteTotal)}</span></p>
        </Panel>
      )}

      {tab === 'transfer' && (
        <Panel title="Transfer stok antar outlet" subtitle="Diajukan ke manajer, tercatat di movement" actions={<Btn variant="gold" onClick={() => setTransferOpen(true)}><TruckIcon className="size-3.5" /> Transfer</Btn>}>
          <Table
            head={['Waktu', 'Bahan', 'Qty', 'Dari', 'Ke', 'Status']}
            rows={board.inventory.transfers.map((row) => [
              new Date(row.at).toLocaleDateString('id-ID'),
              row.name,
              `${row.qty} ${row.unit}`,
              row.from,
              row.to,
              <Pill key="s" tone={row.status === 'approved' ? 'matcha' : row.status === 'rejected' ? 'danger' : 'gold'}>{row.status}</Pill>
            ])}
          />
        </Panel>
      )}

      {tab === 'opname' && <OpnamePanel outletCode={board.outlet.code} />}

      {tab === 'recipe' && (
        <Panel
          title="Resep per menu"
          subtitle={`Jumlah bahan untuk satu porsi di ${board.outlet.name} (${board.outlet.code}). Perubahan hanya berlaku untuk outlet ini dan tersimpan setelah API restart.`}
        >
          <div className="flex flex-wrap items-end gap-2">
            <div className="w-64">
              <Field label="Menu">
                <SelectInput value={recipeMenu} onChange={(event) => { setRecipeMenu(event.target.value); setRecipeNotice(null); }}>
                  {recipeIds.map((id) => (
                    <option key={id} value={id}>
                      {menus.find((item) => item.id === id)?.name.id ?? id}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            </div>
            <Btn variant="gold" disabled={recipeBusy || !recipeMenu} onClick={() => void saveRecipe()}>
              {recipeBusy ? 'Menyimpan…' : 'Simpan resep'}
            </Btn>
            {recipeMenu && board.inventory.customRecipes.includes(recipeMenu) && (
              <Btn variant="outline" onClick={() => void act('inv.recipe.reset', { menuId: recipeMenu })}>
                Kembalikan bawaan
              </Btn>
            )}
          </div>

          {recipeNotice && (
            <div className="mt-3 rounded-xl border border-[#0f6b5b]/25 bg-[#0f6b5b]/5 px-3 py-2 text-[0.66rem] leading-5">{recipeNotice}</div>
          )}

          <div className="mt-3">
            <Table
              head={['Bahan', 'Jumlah per porsi', 'Satuan', 'Stok sekarang']}
              rows={(recipes[recipeMenu] ?? []).map((line) => {
                const ingredient = board.inventory.ingredients.find((item) => item.id === line.ingredientId);
                return [
                  <span key="n" className="font-medium">{ingredient?.name ?? line.ingredientId}</span>,
                  <TextInput
                    key="q"
                    type="number"
                    min={0.001}
                    max={5}
                    step={0.001}
                    className="h-8 w-24"
                    value={recipeDraft[line.ingredientId] ?? line.qty}
                    onChange={(event) => setRecipeDraft((prev) => ({ ...prev, [line.ingredientId]: Number(event.target.value) }))}
                  />,
                  ingredient?.unit ?? '—',
                  `${ingredient?.qty ?? 0} ${ingredient?.unit ?? ''}`
                ];
              })}
            />
          </div>
          <p className="mt-2 text-[0.6rem] text-muted-foreground">
            {board.inventory.customRecipes.length} menu punya resep ubahan. Menu tanpa resep tetap tidak memotong stok.
          </p>
        </Panel>
      )}

      {tab === 'budget' && (
        <Panel title="Budget pembelian" subtitle="Realisasi bulan ini vs pagu outlet">
          <div className="grid gap-4 sm:grid-cols-[220px_1fr] sm:items-center">
            <div>
              <Stat label="Pagu bulanan" value={money(board.inventory.budget.monthly)} tone="gold" />
              <p className="mt-2 text-[0.66rem] text-muted-foreground">
                Terpakai {money(board.inventory.budget.used)} · sisa {money(board.inventory.budget.monthly - board.inventory.budget.used)}
              </p>
            </div>
            <div>
              <Bar value={board.inventory.budget.used} max={board.inventory.budget.monthly} tone={board.inventory.budget.used / Math.max(1, board.inventory.budget.monthly) > 0.85 ? 'danger' : 'gold'} />
              <div className="mt-3 flex flex-wrap items-end gap-2">
                <Field label="Ubah pagu">
                  <TextInput type="number" value={budget || board.inventory.budget.monthly} onChange={(event) => setBudget(Number(event.target.value))} />
                </Field>
                <Btn variant="outline" onClick={() => void act('inv.budget', { monthly: budget || board.inventory.budget.monthly })}>Simpan</Btn>
              </div>
              <p className="mt-2 text-[0.64rem] text-muted-foreground">Pembelian bulan ini {money(poValue)} dari {board.inventory.purchaseOrders.length} PO.</p>
            </div>
          </div>
        </Panel>
      )}

      {/* adjust modal */}
      <Modal open={adjustOpen} onClose={() => setAdjustOpen(false)} title="Penyesuaian stok">
        <div className="space-y-3">
          <Field label="Bahan">
            <SelectInput value={adjustId} onChange={(event) => setAdjustId(event.target.value)}>
              {board.inventory.ingredients.map((item) => (
                <option key={item.id} value={item.id}>{item.name} · {item.qty} {item.unit}</option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Perubahan qty (boleh negatif)">
            <TextInput type="number" value={adjustQty} onChange={(event) => setAdjustQty(Number(event.target.value))} />
          </Field>
          <Field label="Alasan">
            <TextInput value={adjustReason} onChange={(event) => setAdjustReason(event.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setAdjustOpen(false)}>Batal</Btn>
            <Btn
              variant="gold"
              onClick={() => {
                void act('inv.adjust', { ingredientId: adjustId, qty: adjustQty, reason: adjustReason }).then((message) => {
                  if (message) setAdjustOpen(false);
                });
              }}
            >
              Simpan
            </Btn>
          </div>
        </div>
      </Modal>

      {/* waste modal */}
      <Modal open={wasteOpen} onClose={() => setWasteOpen(false)} title="Catat waste">
        <div className="space-y-3">
          <Field label="Bahan">
            <SelectInput value={wasteId || board.inventory.ingredients[0]?.id} onChange={(event) => setWasteId(event.target.value)}>
              {board.inventory.ingredients.map((item) => (
                <option key={item.id} value={item.id}>{item.name} · {item.qty} {item.unit}</option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Qty">
            <TextInput type="number" min={0.1} step={0.1} value={wasteQty} onChange={(event) => setWasteQty(Number(event.target.value))} />
          </Field>
          <Field label="Alasan">
            <TextArea value={wasteReason} onChange={(event) => setWasteReason(event.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setWasteOpen(false)}>Batal</Btn>
            <Btn
              variant="gold"
              onClick={() => {
                void act('inv.waste', { ingredientId: wasteId || board.inventory.ingredients[0]?.id, qty: wasteQty, reason: wasteReason }).then((message) => {
                  if (message) setWasteOpen(false);
                });
              }}
            >
              Simpan
            </Btn>
          </div>
        </div>
      </Modal>

      {/* supplier modal */}
      <Modal open={supplierOpen} onClose={() => setSupplierOpen(false)} title={supplierForm.id ? 'Edit supplier' : 'Supplier baru'}>
        <div className="space-y-3">
          <Field label="Nama">
            <TextInput value={supplierForm.name} onChange={(event) => setSupplierForm((form) => ({ ...form, name: event.target.value }))} />
          </Field>
          <Field label="Kontak">
            <TextInput value={supplierForm.contact} onChange={(event) => setSupplierForm((form) => ({ ...form, contact: event.target.value }))} placeholder="email / telepon" />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Skor (0–100)">
              <TextInput type="number" min={0} max={100} value={supplierForm.score} onChange={(event) => setSupplierForm((form) => ({ ...form, score: Number(event.target.value) }))} />
            </Field>
            <Field label="Lead time (hari)">
              <TextInput type="number" min={1} value={supplierForm.leadDays} onChange={(event) => setSupplierForm((form) => ({ ...form, leadDays: Number(event.target.value) }))} />
            </Field>
          </div>
          <Field label="Sertifikat halal berlaku s.d.">
            <TextInput type="date" value={supplierForm.certExpiry} onChange={(event) => setSupplierForm((form) => ({ ...form, certExpiry: event.target.value }))} />
          </Field>
          <label className="flex items-center gap-2 text-[0.7rem]">
            <input type="checkbox" checked={supplierForm.halalCert} onChange={(event) => setSupplierForm((form) => ({ ...form, halalCert: event.target.checked }))} className="size-3.5 accent-[var(--gold)]" />
            Sertifikat halal aktif
          </label>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setSupplierOpen(false)}>Batal</Btn>
            <Btn
              variant="gold"
              onClick={() => {
                void act('inv.supplier.save', {
                  id: supplierForm.id || undefined,
                  name: supplierForm.name,
                  contact: supplierForm.contact,
                  halalCert: supplierForm.halalCert,
                  certExpiry: supplierForm.certExpiry,
                  score: supplierForm.score,
                  leadDays: supplierForm.leadDays
                }).then((message) => {
                  if (message) setSupplierOpen(false);
                });
              }}
            >
              Simpan
            </Btn>
          </div>
        </div>
      </Modal>

      {/* PO modal */}
      <Modal open={poOpen} onClose={() => setPoOpen(false)} title="Buat purchase order" wide>
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Supplier">
              <SelectInput value={poSupplier} onChange={(event) => setPoSupplier(event.target.value)}>
                {board.inventory.suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>{supplier.name} · skor {supplier.score}</option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Catatan">
              <TextInput value={poNote} onChange={(event) => setPoNote(event.target.value)} />
            </Field>
          </div>
          <div className="space-y-2">
            {poLines.map((line, index) => (
              <div key={index} className="grid grid-cols-[1fr_90px_60px] items-end gap-2">
                <Field label="Bahan">
                  <SelectInput value={line.ingredientId} onChange={(event) => setPoLines((rows) => rows.map((row, i) => (i === index ? { ...row, ingredientId: event.target.value } : row)))}>
                    {board.inventory.ingredients.map((item) => (
                      <option key={item.id} value={item.id}>{item.name} · sisa {item.qty} {item.unit}</option>
                    ))}
                  </SelectInput>
                </Field>
                <Field label="Qty">
                  <TextInput type="number" min={1} value={line.qty} onChange={(event) => setPoLines((rows) => rows.map((row, i) => (i === index ? { ...row, qty: Number(event.target.value) } : row)))} />
                </Field>
                <Btn variant="ghost" className="text-vermilion" onClick={() => setPoLines((rows) => rows.filter((_, i) => i !== index))}>Hapus</Btn>
              </div>
            ))}
            <Btn variant="outline" onClick={() => setPoLines((rows) => [...rows, { ingredientId: board.inventory.ingredients[0]?.id ?? '', qty: 1 }])}>
              <PlusIcon className="size-3.5" /> Tambah bahan
            </Btn>
          </div>
          <div className="flex items-center justify-between border-t border-foreground/10 pt-2 text-[0.76rem]">
            <span className="text-muted-foreground">Estimasi total</span>
            <span className="font-semibold text-gold">
              {money(
                poLines.reduce((sum, line) => {
                  const supplier = board.inventory.suppliers.find((row) => row.id === poSupplier);
                  const ingredient = board.inventory.ingredients.find((row) => row.id === line.ingredientId);
                  return sum + line.qty * (supplier?.prices[line.ingredientId] ?? ingredient?.price ?? 0);
                }, 0)
              )}
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setPoOpen(false)}>Batal</Btn>
            <Btn
              variant="gold"
              onClick={() => {
                void act('inv.po.create', { supplierId: poSupplier, note: poNote, items: poLines }).then((message) => {
                  if (message) setPoOpen(false);
                });
              }}
            >
              Ajukan PO
            </Btn>
          </div>
        </div>
      </Modal>

      {/* receiving modal */}
      <Modal open={Boolean(receivePo)} onClose={() => setReceivePo(null)} title={`Penerimaan ${receivePo?.code ?? ''}`} wide>
        {receivePo && (
          <div className="space-y-3">
            <p className="text-[0.7rem] text-muted-foreground">Isi jumlah yang benar-benar diterima. Sisa otomatis tetap terbuka untuk pengiriman berikutnya.</p>
            {receivePo.items.map((item) => (
              <div key={item.ingredientId} className="grid gap-2 rounded-xl border border-foreground/10 p-2 sm:grid-cols-[1fr_90px_140px] sm:items-end">
                <div>
                  <p className="text-[0.74rem] font-medium">{item.name}</p>
                  <p className="text-[0.6rem] text-muted-foreground">Dipesan {item.qty} {item.unit} · sudah diterima {item.receivedQty}</p>
                </div>
                <Field label="Qty">
                  <TextInput
                    type="number"
                    min={0}
                    value={receiveQty[item.ingredientId] ?? 0}
                    onChange={(event) => setReceiveQty((rows) => ({ ...rows, [item.ingredientId]: Number(event.target.value) }))}
                  />
                </Field>
                <Field label="Kode lot">
                  <TextInput value={receiveLot[item.ingredientId] ?? ''} onChange={(event) => setReceiveLot((rows) => ({ ...rows, [item.ingredientId]: event.target.value }))} />
                </Field>
              </div>
            ))}
            <div className="flex justify-end gap-2">
              <Btn variant="ghost" onClick={() => setReceivePo(null)}>Batal</Btn>
              <Btn
                variant="gold"
                onClick={() => {
                  const receipts = receivePo.items.map((item) => ({
                    ingredientId: item.ingredientId,
                    qty: receiveQty[item.ingredientId] ?? 0,
                    lot: receiveLot[item.ingredientId] ?? ''
                  }));
                  void act('inv.po.receive', { id: receivePo.id, receipts }).then((message) => {
                    if (message) setReceivePo(null);
                  });
                }}
              >
                <PackageCheckIcon className="size-3.5" /> Simpan penerimaan
              </Btn>
            </div>
          </div>
        )}
      </Modal>

      {/* transfer modal */}
      <Modal open={transferOpen} onClose={() => setTransferOpen(false)} title="Transfer stok antar outlet">
        <div className="space-y-3">
          <Field label="Bahan">
            <SelectInput value={transferItem || board.inventory.ingredients[0]?.id} onChange={(event) => setTransferItem(event.target.value)}>
              {board.inventory.ingredients.map((item) => (
                <option key={item.id} value={item.id}>{item.name} · sisa {item.qty} {item.unit}</option>
              ))}
            </SelectInput>
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Qty">
              <TextInput type="number" min={1} value={transferQty} onChange={(event) => setTransferQty(Number(event.target.value))} />
            </Field>
            <Field label="Outlet tujuan">
              <SelectInput value={transferTo} onChange={(event) => setTransferTo(event.target.value)}>
                {outlets.filter((outlet) => outlet.code !== board.outlet.code).map((outlet) => (
                  <option key={outlet.code} value={outlet.code}>{outlet.name}</option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <Btn variant="ghost" onClick={() => setTransferOpen(false)}>Batal</Btn>
            <Btn
              variant="gold"
              onClick={() => {
                void act('inv.transfer', { ingredientId: transferItem || board.inventory.ingredients[0]?.id, qty: transferQty, to: transferTo }).then((message) => {
                  if (message) setTransferOpen(false);
                });
              }}
            >
              <FlaskConicalIcon className="size-3.5" /> Ajukan transfer
            </Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}
