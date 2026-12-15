# Laporan Fitur Kizuna Kitchen

Tanggal: 13 Desember 2026
Cakupan: customer, owner, hrd, marketing, dan seluruh peran staf outlet (waiter, kasir, chef, inventory, manajer, finance).

Status: semua fitur di bawah sudah terpasang dan dicek lewat API dan browser. Tidak ada fitur yang masih "belum ada" dari daftar permintaan.

---

## 1. Ringkasan

- 8 peran staf punya portal sendiri. Modul dibatasi per peran di API dan di menu.
- Login staf memakai ID + PIN 6 digit. PIN disimpan sebagai hash scrypt.
- 5 kali PIN salah mengunci ID selama 15 menit.
- HRD bisa membuat, mengubah, memberi PIN baru, melepas, dan menghapus akun.
- Data outlet dan data pusat disimpan di `apps/api/.data/` dan bertahan setelah restart.
- Data absensi, cuti, dan payroll disimpan di `self-service.json`.
- Antarmuka tersedia dalam bahasa Indonesia, Inggris, dan Jepang.

---

## 2. Waiter

Sudah ada:
1. POS & meja: tambah menu, qty, alergi, diskon, kirim ke dapur, pindah dan gabung meja.
2. Daftar tunggu & reservasi: walk-in vs booking, jam datang, jumlah tamu, meja, status duduk/batal/selesai.
3. Notifikasi "Siap diantar sekarang" di POS saat tiket dapur berstatus siap.
4. Jenis layanan per pesanan: dine-in, bungkus, antar.
5. Split bill per tamu. Item tiap tamu ditagih terpisah.
6. Laporan saya: jumlah pesanan, omzet, tip, tamu, dan menu terlaris.
7. Self-service, jadwal, ganti PIN.

Aksi API: `resv.add`, `resv.status`, `pos.service`, `pos.splitPay`.

---

## 3. Kasir

Sudah ada:
1. POS, buka/tutup kas, kas masuk/keluar, refund, void, struk.
2. Pembayaran campuran dua metode dalam satu tagihan (tunai + QRIS, dan lain-lain).
3. Pakai poin member dan kode voucher/promo di layar bayar.
4. Rekap shift berjalan dan cetak ulang struk.
5. Petty cash dan setoran bank.
6. Daftar permintaan void/refund beserta status dan pemutusnya.

Aksi API: `cash.splitPay`, `cash.redeem`, `cash.reprint`, `cash.petty`, `cash.deposit`.

---

## 4. Chef

Sudah ada:
1. Kitchen display: tiket, timer, stasiun, klaim, siap, recall, sold out, request stok, serah terima shift.
2. Resep dan takaran bahan tampil di tiap tiket.
3. Prep list harian dengan centang.
4. Catat waste dapur. Stok langsung berkurang dan biaya dihitung.
5. Log suhu chiller/freezer. Chiller 0–5°C, freezer di bawah -15°C, status aman atau cek.
6. Laporan waktu masak per stasiun dan jumlah tiket terlambat.

Aksi API: `kds.temp`, `kds.waste`, `kds.prepToggle`, `kds.ready`.

---

## 5. Inventory

Sudah ada:
1. Stok & pergerakan, supplier, PO, waste, transfer, opname, resep, budget, penyesuaian.
2. Batch/lot dan tanggal kedaluwarsa untuk setiap penerimaan.
3. Penerimaan PO sebagian. Status PO menjadi `partial` sampai semua barang datang.
4. HPP otomatis: harga bahan mengikuti harga beli terakhir saat PO diterima.
5. Laporan selisih teori vs aktual per bahan.
6. Invoice supplier disimpan di PO, plus penanda PO besar yang butuh owner.
7. Approval PO berjenjang: di atas Rp 10 juta masuk level owner.

Aksi API: `inv.po.receive` (lot, kedaluwarsa, sebagian), `inv.po.invoice`, `inv.po.create` (level approval).

---

## 6. Manajer

Sudah ada:
1. Dashboard, approval, jadwal shift, checklist, logbook, pengumuman, aset, komplain, laporan.
2. Analitik menu: margin per menu, menu tanpa penjualan, ekspor CSV.
3. Laporan per jam (jam sibuk) dan omzet per meja.
4. Penilaian kinerja staf dan insentif.
5. Denah meja bisa diubah: nama dan jumlah kursi.
6. Target harian dan bulanan dengan progres.

Aksi API: `report.target`, `staff.review`, `table.save`.

---

## 7. HRD

Sudah ada:
1. Overview, karyawan (tambah, edit, reset PIN, offboard, hapus), rekrutmen, payroll, disiplin, training & kontrak.
2. Rekap absensi dan lembur per outlet, termasuk jumlah terlambat dan jam lembur.
3. Slip gaji: hitung PPh 21 dan BPJS, kirim slip ke portal staf.
4. Satu alur slip: slip yang dihitung dan dikirim HRD disimpan sebagai data bersama (`apps/api/src/common/payroll.ts`, berkas `published-slips.json`), lalu portal staf membacanya lewat `/self-service/payroll/me`. Slip muncul di panel "Slip gaji saya" dan bisa dicetak. Kirim ulang tidak menggandakan slip.
5. Evaluasi kinerja, mutasi, dan promosi.
6. Dokumen kontrak dan pencatatan sertifikasi.

Aksi API: `hrd.payslip.tax`, `hrd.payslip.send`, `hrd.review.add`, `hrd.mutation`, `hrd.contract.doc`, `hrd.certificate`.

---

## 8. Finance

Ada modul baru "Laporan keuangan". Isinya:
1. Laporan keuangan outlet: penjualan, HPP, margin kotor, waste, pajak, service, tip, laba.
2. Rekonsiliasi kas per shift dan settlement per metode bayar.
3. Persetujuan void, refund, dan PO.
4. Pajak dan service charge per periode.
5. Ekspor jurnal CSV dan umur hutang supplier.
6. Kasir & pembayaran, self-service, jadwal, ganti PIN.

Aksi API: `approval.decide` (kini juga untuk finance).

---

## 9. Owner

Sudah ada:
1. Overview, outlet, menu & harga, akses & audit, approval & TTD, broadcast, alert, bookmark.
2. Konsolidasi semua outlet: omzet, target, capaian, rating, manajer.
3. Target KPI vs realisasi per outlet, bisa diubah.
4. PO di atas Rp 10 juta menunggu tanda tangan owner.
5. Laporan pelanggan: member, pelanggan kembali, churn, rata-rata belanja, kohort, segmen.
6. Izin per peran bisa diubah dari panel.

Aksi API: `owner.kpiTarget`, `owner.po.sign`, `owner.permission.set`.

---

## 10. Customer

Sudah ada: beranda tiga bahasa, menu, chefs, circle, halal, outlets, keranjang, checkout sampai kode pesanan, daftar OTP email, login, riwayat pesanan, akun.

---

## 11. Hasil uji

Skrip slip gaji: `bun scripts/check-payslip.ts` (12 pemeriksaan, semua OK) — HRD membuat payroll, menghitung pajak, mengirim, lalu staf melihat slip yang sama.

Skrip baru: `bun scripts/check-extras.ts` (39 pemeriksaan, semua OK). Isinya reservasi, split bill, pembayaran campuran, poin/voucher, petty cash, setoran, cetak ulang, suhu, waste, batch PO, variance, target, penilaian, izin owner, tanda tangan PO, PPh 21, kirim slip, sertifikat, mutasi.

Skrip lama tetap lolos:
- `test-staff-roles.ts`: 56 pemeriksaan, 0 gagal.
- `test-flow.ts`: 13 langkah, 0 gagal.
- `test-integration.ts`: 14 langkah, 0 gagal.
- `check-pin-change.ts`, `check-offboard-pin.ts`, `check-pin-lock.ts`, `check-roster.ts`: OK.
- `check-recipe.ts`, `check-state-persist.ts`, `check-persist.ts`: OK.

Tes web:
- `bun run test`: 18 tes lolos.
- `bunx playwright test`: 6 tes lolos (desktop dan mobile).
- `bun run build` (web) dan `bun run typecheck` (API dan web) lolos.

Cek browser:
- Waiter: reservasi, split bill, jenis layanan, laporan saya, banner tiket siap.
- Kasir: pembayaran campuran, poin & voucher, rekap & cetak ulang, petty cash, daftar void/refund.
- Chef: resep di tiket, prep list, suhu, waste, waktu masak.
- Inventory: tab batch & selisih, penerimaan & invoice.
- Manajer: analitik menu, staf & target.
- HRD: absensi & lembur, pajak & slip, evaluasi & dokumen.
- Owner: konsolidasi & target, PO & izin, pelanggan.
- Finance: laporan keuangan, rekonsiliasi, persetujuan, jurnal.

---

## 12. Login demo

PIN `123456` untuk semua akun demo:
`KZ-GI-WTR01`, `KZ-GI-KSR01`, `KZ-GI-CHF01`, `KZ-GI-INV01`, `KZ-GI-MGR01`, `KZ-GI-FIN01`, `KZ-HQ-OWN01`, `KZ-HQ-HRD01`.

---

## 13. Catatan teknis

- State baru: `reservations`, `tempLogs`, `batches`, `menuSales`, `reviews`, `target` di outlet; `kpiTargets` dan `poApprovals` di pusat.
- File baru di web: `floor-extras.tsx`, `stock-extras.tsx`, `manager-extras.tsx`, `hq-extras.tsx`, `finance-panel.tsx`.
- Modul finance baru di `staff-shell.tsx`.
- Data demo dikembalikan ke seed setelah pengujian.
