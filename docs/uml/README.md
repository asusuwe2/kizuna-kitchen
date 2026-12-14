# Diagram UML Kizuna Kitchen (Enterprise Architect)

Tiga cara, dari yang paling langsung:

1. **`kizuna-uml.qea`** — berkas proyek EA siap pakai. Buka langsung, tidak perlu impor.
2. **`build-ea-diagrams.js`** — skrip yang membuat diagram di project EA Anda sendiri.
3. **Berkas XMI** — cara lama, import manual.

## Cara 1: buka `kizuna-uml.qea` (paling langsung)

1. Buka Enterprise Architect.
2. **File > Open Project** (atau `Ctrl+O`).
3. Pilih `docs/uml/kizuna-uml.qea`.
4. Buka package **Kizuna Kitchen**, lalu klik dua kali diagram yang ingin dilihat.

Isi berkas: 4 package, 26 diagram, 450 elemen, 468 konektor, 282 atribut,
44 operasi. Berkas ini basis data SQLite, jadi bisa juga dibuka dengan alat
SQLite biasa.

Rincian diagram: 1 use case, 12 activity, 12 sequence, 1 class.

- Activity: AD-01 login staf, AD-02 checkout Midtrans, AD-03 alur dapur,
  AD-04 PO dan approval, AD-05 payroll, AD-06 reservasi, AD-07 login Google,
  AD-08 registrasi OTP, AD-09 refund dan void, AD-10 opname stok,
  AD-11 rekrutmen, AD-12 kampanye dan voucher.
- Sequence: SD-01 login staf, SD-02 checkout dan webhook, SD-03 POS ke KDS,
  SD-04 approval PO, SD-05 registrasi OTP, SD-06 slip gaji, SD-07 login Google,
  SD-08 refund dan void, SD-09 opname stok, SD-10 rekrutmen,
  SD-11 kampanye dan voucher, SD-12 laporan konsolidasi owner.

Enam activity dan enam sequence tambahan dibuat oleh
`docs/uml/add-extra-diagrams.js`. Skrip itu aman dijalankan berulang: diagram
yang namanya sudah ada akan dilewati.

Berkas dibuat dari proyek dasar EA kosong milik publik, lalu seluruh isiannya
diganti dengan model Kizuna Kitchen. Proyek dasar diunduh saat pembuatan dan
disimpan di folder temp komputer.

Buat ulang dengan `bun scripts/gen-qea.mjs` (memakai XMI yang ada, jadi jalankan
`bun scripts/gen-uml.mjs` dulu bila isinya berubah).

## Cara 2: skrip EA

Berkas `build-ea-diagrams.js` membuat 4 package dan 14 diagram langsung di
dalam EA lewat Automation API. Tidak ada impor, jadi tidak ada risiko format.
Setelah skrip itu, jalankan `bun docs/uml/add-extra-diagrams.js` untuk
menambahkan AD-07 sampai AD-12 dan SD-07 sampai SD-12 (total 26 diagram).

1. Buka project EA. Pilih satu Package kosong di Browser.
2. Buka **Develop > Scripting** (di EA lama: **Tools > Scripting**).
3. Klik kanan **Script Library > Add New Script**. Beri nama, pilih tipe
   **JavaScript**.
4. Hapus isi contoh, tempel seluruh isi `docs/uml/build-ea-diagrams.js`.
5. Klik **Run** (F5).
6. Hasil: package **Kizuna UML** berisi 4 package dan 14 diagram.

Jendela Scripting menampilkan log tiap langkah. Bila ada galat, salin teksnya
ke saya.

## Cara 3: impor XMI

Empat berkas XMI 2.1 untuk diimpor ke Enterprise Architect (EA 16 atau lebih baru).
Isi dibuat dari kode proyek ini: endpoint di `apps/api/src/modules`, tabel di
`packages/db/src/schema.ts`, dan modul di `apps/web/components/staff-shell.tsx`.

| Berkas | Isi |
|---|---|
| `01-usecase-kizuna.xmi` | 1 diagram Use Case: 14 aktor, 111 use case, batas sistem, 111 asosiasi |
| `02-activity-kizuna.xmi` | 6 diagram Activity dengan swimlane vertical (kolom per pelaku), kotak action, decision berlabel [ya]/[tidak], node awal (nama pelaku) dan node akhir: login staf, checkout Midtrans, alur dapur, PO & approval, payroll, reservasi. Enam diagram tambahan (AD-07 sampai AD-12) ada di `kizuna-uml.qea` dan `add-extra-diagrams.js`, belum diekspor ke XMI |
| `03-sequence-kizuna.xmi` | 6 diagram Sequence: aktor manusia digambar sebagai Actor, layar/controller/basis data sebagai Class dengan stereotype «boundary» (bukan lifeline), pesan berurutan dari atas ke bawah. Syarat alternatif (alt/opt/loop) ditulis di label pesan: login, checkout & webhook, POS ke KDS, approval PO, registrasi OTP, kirim slip gaji. Enam diagram tambahan (SD-07 sampai SD-12) ada di `kizuna-uml.qea` dan `add-extra-diagrams.js`, belum diekspor ke XMI |
| `04-class-kizuna.xmi` | 1 diagram Class: 34 kelas domain, atribut bertipe, 44 operasi, 45 asosiasi dengan multiplicity |

## Cara impor

1. Buka proyek EA, klik kanan satu Package di Browser.
2. **Publish > Model Exchange > Import > XMI File** (atau `Ctrl+Alt+I`).
3. Pilih berkas `.xmi`.
4. Pada **XMI Type** pilih **UML 2.1**.
5. Centang **Import Diagrams**.
6. Klik **Import**.

Ulangi untuk keempat berkas. Setiap berkas membuat satu Package baru berisi
elemen dan diagramnya.

## Bila diagram tidak muncul

EA kadang mengimpor elemen tetapi melewati diagram bila berkasnya tidak dikenali
utuh. Lakukan langkah ini berurutan:

1. Impor **`00-uji-impor.xmi`** lebih dulu. Berkas ini kecil: 1 diagram, 1 aktor,
   2 use case. Pastikan **Import Diagrams** dicentang dan **Write Log File** dicentang.
2. Bila diagram uji muncul, impor berkas 01–04 dengan cara yang sama.
3. Bila diagram uji juga tidak muncul, kirimkan berkas log yang dibuat EA:
   `00-uji-impor_import.log` (letaknya di folder yang sama dengan berkas XMI).
   Log itu berisi alasan penolakan, sehingga formatnya bisa diperbaiki tepat.

Penyebab umum yang sudah dihindari di berkas ini:

- Versi penulis disamakan dengan contoh ekspor EA (`exporterVersion="6.5"`).
- Nomor diagram (`localID`) unik di setiap berkas.
- Setiap entri diagram menunjuk id elemen yang benar-benar ada.

## Catatan

- Kelas memakai nama tabel dalam bentuk PascalCase (`orders` menjadi `Order`).
  Atribut bertanda `«PK»` dan `«FK»`.
- Relasi antar tabel dibuat dari foreign key. Sisi induk `1`, sisi anak `0..*`
  (atau `1` bila kolom FK unik, misalnya `employees.user_id`).
- Tata letak sudah diatur. Bila setelah impor ada kotak yang berdesakan, geser
  di EA; modelnya sudah benar.
- Buat ulang berkas XMI dengan `bun scripts/gen-uml.mjs`. Teks dan alur ada di
  `scripts/uml-content.mjs`.
- Buat ulang skrip EA dengan `bun scripts/xmi-to-ea-script.mjs` (membaca XMI,
  jadi jalankan `gen-uml.mjs` dulu bila isinya berubah).
- Periksa konsistensi id dengan `bun scripts/check-xmi.mjs docs/uml/*.xmi`.
