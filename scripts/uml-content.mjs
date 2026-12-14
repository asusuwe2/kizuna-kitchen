/**
 * Isi diagram UML Kizuna Kitchen (dipakai scripts/gen-uml.mjs).
 * Semua nama aksi, endpoint, dan aturan diambil dari kode proyek ini.
 */

/* ---------------- Use case per aktor ---------------- */
export const USE_CASES = [
  {
    actor: 'Pelanggan',
    items: [
      'Menjelajah beranda 3 bahasa',
      'Melihat katalog menu',
      'Mencari menu',
      'Melihat profil koki',
      'Melihat outlet & peta',
      'Melihat sertifikasi halal',
      'Mengelola keranjang',
      'Checkout pesanan',
      'Memilih tipe pesanan',
      'Membayar via Midtrans Snap',
      'Memantau status pesanan',
      'Membuat reservasi meja',
      'Registrasi akun (OTP email)',
      'Login akun pelanggan',
      'Login dengan Google',
      'Mengelola profil & alergi',
      'Melihat riwayat pesanan',
      'Menulis ulasan',
      'Berlangganan newsletter',
      'Bergabung Kizuna Circle',
      'Menukar poin & voucher'
    ]
  },
  {
    actor: 'Waiter',
    items: [
      'Membuat pesanan di POS',
      'Mengirim pesanan ke dapur',
      'Mengatur jenis layanan',
      'Memindah & menggabung meja',
      'Mengelola daftar tunggu',
      'Mengelola reservasi tamu',
      'Menerima notifikasi tiket siap',
      'Memecah tagihan (split bill)',
      'Melihat laporan penjualan saya'
    ]
  },
  {
    actor: 'Kasir',
    items: [
      'Membuka & menutup kasir',
      'Memproses pembayaran',
      'Memproses pembayaran campuran',
      'Menukar poin & voucher',
      'Memproses refund',
      'Memproses void',
      'Mencetak ulang struk',
      'Melihat rekap shift',
      'Mencatat petty cash',
      'Menyetor kas ke bank'
    ]
  },
  {
    actor: 'Chef',
    items: [
      'Memantau kitchen display',
      'Mengklaim tiket pesanan',
      'Menandai tiket siap',
      'Melihat resep & takaran',
      'Mengisi prep list harian',
      'Mencatat waste dapur',
      'Mencatat suhu chiller/freezer',
      'Menandai menu sold out',
      'Mengajukan permintaan stok',
      'Melakukan serah terima shift'
    ]
  },
  {
    actor: 'Inventory',
    items: [
      'Mengelola stok outlet',
      'Mengelola data supplier',
      'Membuat purchase order',
      'Menerima barang (batch & expired)',
      'Menerima PO sebagian',
      'Menyimpan invoice supplier',
      'Melakukan stok opname',
      'Menyesuaikan stok',
      'Mentransfer stok antar outlet',
      'Melihat laporan selisih stok'
    ]
  },
  {
    actor: 'Manajer',
    items: [
      'Melihat dashboard outlet',
      'Menyetujui void & refund',
      'Menyetujui purchase order',
      'Menyusun jadwal shift',
      'Mengisi checklist & logbook',
      'Membuat pengumuman',
      'Mengelola aset outlet',
      'Menangani komplain pelanggan',
      'Melihat analitik menu',
      'Melihat laporan per jam & meja',
      'Menilai kinerja staf',
      'Mengatur denah meja',
      'Menetapkan target harian'
    ]
  },
  {
    actor: 'Finance',
    items: [
      'Melihat laporan keuangan outlet',
      'Melakukan rekonsiliasi kas',
      'Menyetujui void, refund & PO',
      'Menghitung pajak & service charge',
      'Mengekspor jurnal CSV',
      'Memantau umur hutang supplier'
    ]
  },
  {
    actor: 'Owner',
    items: [
      'Melihat konsolidasi semua outlet',
      'Mengelola outlet & harga menu',
      'Mengelola akses & audit',
      'Menandatangani PO > Rp 10 juta',
      'Mengirim broadcast & alert',
      'Menetapkan target KPI outlet',
      'Melihat laporan pelanggan',
      'Mengubah izin per peran'
    ]
  },
  {
    actor: 'HRD',
    items: [
      'Mengelola data karyawan',
      'Mereset PIN staf',
      'Melakukan offboarding',
      'Mengelola rekrutmen',
      'Melihat rekap absensi & lembur',
      'Menjalankan payroll',
      'Menghitung PPh 21 & BPJS',
      'Mengirim slip gaji',
      'Mencatat pelanggaran disiplin',
      'Mengelola training & kontrak',
      'Mengelola mutasi & promosi'
    ]
  },
  {
    actor: 'Marketing',
    items: [
      'Membuat kampanye',
      'Mengelola promo & voucher',
      'Melihat segmentasi pelanggan',
      'Mengirim newsletter'
    ]
  },
  {
    actor: 'Staf',
    items: [
      'Mencatat presensi masuk',
      'Mencatat presensi pulang',
      'Mengajukan cuti',
      'Melihat slip gaji saya',
      'Mengajukan tukar shift',
      'Mengganti PIN'
    ]
  },
  {
    actor: 'Midtrans',
    items: ['Menerima notifikasi pembayaran']
  },
  {
    actor: 'Resend',
    items: ['Mengirim email OTP & slip']
  },
  {
    actor: 'Google OAuth',
    items: ['Memverifikasi identitas pelanggan']
  }
];

/* ---------------- Activity diagram ---------------- */
export const ACTIVITIES = [
  {
    name: 'Login Staf (ID Karyawan + PIN + OTP)',
    lanes: ['Staf', 'Aplikasi Web', 'API Auth', 'Basis Data'],
    nodes: [
      ['s', 0, 'Awal', 'Initial'],
      ['a1', 0, 'Buka /staff/login', 'Action'],
      ['a2', 0, 'Masukkan ID karyawan & PIN 6 digit', 'Action'],
      ['a3', 1, 'Kirim POST /v1/auth/pin/staff', 'Action'],
      ['a4', 2, 'Cari karyawan & verifikasi PIN (scrypt)', 'Action'],
      ['d1', 2, 'PIN benar?', 'Decision'],
      ['a5', 2, 'Naikkan percobaan gagal', 'Action'],
      ['d2', 2, 'Percobaan >= 5?', 'Decision'],
      ['a6', 2, 'Kunci ID karyawan 15 menit', 'Action'],
      ['a7', 2, 'Buat OTP 6 digit + hash', 'Action'],
      ['a8', 3, 'Simpan otp_verifications', 'Action'],
      ['a9', 2, 'Kirim OTP (Resend / log dev)', 'Action'],
      ['a10', 1, 'Tampilkan form OTP', 'Action'],
      ['a11', 0, 'Masukkan kode OTP', 'Action'],
      ['a12', 2, 'Verifikasi OTP & terbitkan JWT', 'Action'],
      ['a13', 2, 'Set cookie httpOnly kk_access & refresh', 'Action'],
      ['d3', 2, 'Peran HQ?', 'Decision'],
      ['a14', 1, 'Buka portal outlet', 'Action'],
      ['a15', 1, 'Buka portal HQ', 'Action'],
      ['e1', 1, 'Akhir', 'Final']
    ],
    flows: [
      ['s', 'a1', ''], ['a1', 'a2', ''], ['a2', 'a3', ''], ['a3', 'a4', ''],
      ['a4', 'd1', ''], ['d1', 'a5', '[tidak]'], ['d1', 'a7', '[ya]'],
      ['a5', 'd2', ''], ['d2', 'a6', '[ya]'], ['d2', 'a10', '[tidak]\ntampilkan galat'],
      ['a6', 'e1', ''], ['a7', 'a8', ''], ['a8', 'a9', ''], ['a9', 'a10', ''],
      ['a10', 'a11', ''], ['a11', 'a12', ''], ['a12', 'a13', ''], ['a13', 'd3', ''],
      ['d3', 'a14', '[outlet]'], ['d3', 'a15', '[hq]'], ['a14', 'e1', ''], ['a15', 'e1', '']
    ]
  },
  {
    name: 'Checkout Pelanggan & Pembayaran Midtrans',
    lanes: ['Pelanggan', 'Aplikasi Web', 'API Order', 'Midtrans'],
    nodes: [
      ['s', 0, 'Awal', 'Initial'],
      ['a1', 0, 'Pilih menu & tambah ke keranjang', 'Action'],
      ['a2', 0, 'Buka halaman checkout', 'Action'],
      ['a3', 1, 'Kirim POST /v1/orders', 'Action'],
      ['a4', 2, 'Validasi menu, stok, zona antar', 'Action'],
      ['a5', 2, 'Hitung subtotal, pajak, service charge', 'Action'],
      ['d1', 2, 'Voucher / poin dipakai?', 'Decision'],
      ['a6', 2, 'Terapkan diskon & potong poin', 'Action'],
      ['a7', 2, 'Simpan order (pending_payment)', 'Action'],
      ['m1', 1, 'Tampilkan ringkasan & kode pesanan', 'Action'],
      ['a8', 2, 'POST /v1/payments/midtrans/snap', 'Action'],
      ['a9', 3, 'Buat transaksi Snap', 'Action'],
      ['a10', 3, 'Kembalikan redirect_url', 'Action'],
      ['a11', 1, 'Alihkan ke halaman pembayaran', 'Action'],
      ['a12', 0, 'Bayar (QRIS / kartu / VA)', 'Action'],
      ['a13', 3, 'Kirim webhook notifikasi', 'Action'],
      ['a14', 2, 'Verifikasi signature SHA-512 & nominal', 'Action'],
      ['d2', 2, 'Nominal cocok?', 'Decision'],
      ['a15', 2, 'Set order paid & kirim struk', 'Action'],
      ['a16', 1, 'Tampilkan status pesanan', 'Action'],
      ['a17', 2, 'Tandai pembayaran gagal', 'Action'],
      ['e1', 1, 'Akhir', 'Final']
    ],
    flows: [
      ['s', 'a1', ''], ['a1', 'a2', ''], ['a2', 'a3', ''], ['a3', 'a4', ''],
      ['a4', 'a5', ''], ['a5', 'd1', ''], ['d1', 'a6', '[ya]'], ['d1', 'a7', '[tidak]'],
      ['a6', 'a7', ''], ['a7', 'm1', ''], ['m1', 'a8', ''], ['a8', 'a9', ''],
      ['a9', 'a10', ''], ['a10', 'a11', ''], ['a11', 'a12', ''], ['a12', 'a13', ''],
      ['a13', 'a14', ''], ['a14', 'd2', ''], ['d2', 'a15', '[ya]'], ['d2', 'a17', '[tidak]'],
      ['a15', 'a16', ''], ['a17', 'a16', ''], ['a16', 'e1', '']
    ]
  },
  {
    name: 'Alur Pesanan Dapur (POS ke KDS)',
    lanes: ['Waiter', 'API Ops', 'Kitchen Display', 'Chef'],
    nodes: [
      ['s', 0, 'Awal', 'Initial'],
      ['a1', 0, 'Pilih menu, qty, catatan alergi', 'Action'],
      ['a2', 0, 'Kirim pesanan ke dapur', 'Action'],
      ['a3', 1, 'Validasi meja & stok bahan', 'Action'],
      ['a4', 1, 'Buat tiket dapur per stasiun', 'Action'],
      ['a5', 2, 'Tampilkan tiket + timer', 'Action'],
      ['a6', 3, 'Klaim tiket', 'Action'],
      ['a7', 3, 'Tampilkan resep & takaran bahan', 'Action'],
      ['d1', 3, 'Bahan cukup?', 'Decision'],
      ['a8', 3, 'Ajukan permintaan stok', 'Action'],
      ['a9', 3, 'Masak sesuai stasiun', 'Action'],
      ['a10', 3, 'Tandai tiket siap', 'Action'],
      ['a11', 2, 'Kirim notifikasi "siap diantar"', 'Action'],
      ['a12', 0, 'Ambil & antar ke meja', 'Action'],
      ['a13', 1, 'Ubah status order menjadi served', 'Action'],
      ['e1', 0, 'Akhir', 'Final']
    ],
    flows: [
      ['s', 'a1', ''], ['a1', 'a2', ''], ['a2', 'a3', ''], ['a3', 'a4', ''],
      ['a4', 'a5', ''], ['a5', 'a6', ''], ['a6', 'a7', ''], ['a7', 'd1', ''],
      ['d1', 'a8', '[tidak]'], ['d1', 'a9', '[ya]'], ['a8', 'a9', ''],
      ['a9', 'a10', ''], ['a10', 'a11', ''], ['a11', 'a12', ''], ['a12', 'a13', ''],
      ['a13', 'e1', '']
    ]
  },
  {
    name: 'Pengadaan Barang (PO) & Approval Berjenjang',
    lanes: ['Inventory', 'API Ops', 'Manajer', 'Owner', 'Supplier'],
    nodes: [
      ['s', 0, 'Awal', 'Initial'],
      ['a1', 0, 'Cek stok minimum & barang kedaluwarsa', 'Action'],
      ['a2', 0, 'Susun PO (supplier, bahan, qty, harga)', 'Action'],
      ['a3', 1, 'Hitung total & buat PO status draft', 'Action'],
      ['d1', 1, 'Total > Rp 10 juta?', 'Decision'],
      ['a4', 2, 'Manajer menyetujui PO', 'Action'],
      ['a5', 3, 'Owner menandatangani PO', 'Action'],
      ['d2', 3, 'Disetujui?', 'Decision'],
      ['a6', 1, 'Status PO menjadi approved', 'Action'],
      ['a7', 1, 'Kirim PO ke supplier', 'Action'],
      ['a8', 4, 'Supplier mengirim barang & invoice', 'Action'],
      ['a9', 0, 'Terima barang (batch & tanggal expired)', 'Action'],
      ['d3', 1, 'Semua item datang?', 'Decision'],
      ['a10', 1, 'Status PO partial', 'Action'],
      ['a11', 1, 'Perbarui harga bahan (HPP terakhir)', 'Action'],
      ['a12', 1, 'Tambah stok outlet & mutasi', 'Action'],
      ['a13', 0, 'Arsipkan invoice supplier', 'Action'],
      ['a14', 1, 'Status PO received', 'Action'],
      ['e1', 0, 'Akhir', 'Final']
    ],
    flows: [
      ['s', 'a1', ''], ['a1', 'a2', ''], ['a2', 'a3', ''], ['a3', 'd1', ''],
      ['d1', 'a4', '[tidak]'], ['d1', 'a5', '[ya]'], ['a4', 'a6', ''], ['a5', 'd2', ''],
      ['d2', 'a6', '[ya]'], ['d2', 'e1', '[tidak]\ndikembalikan'], ['a6', 'a7', ''],
      ['a7', 'a8', ''], ['a8', 'a9', ''], ['a9', 'd3', ''], ['d3', 'a10', '[belum]'],
      ['a10', 'a9', ''], ['d3', 'a11', '[lengkap]'], ['a11', 'a12', ''], ['a12', 'a13', ''],
      ['a13', 'a14', ''], ['a14', 'e1', '']
    ]
  },
  {
    name: 'Payroll & Pengiriman Slip Gaji',
    lanes: ['HRD', 'API Self-Service', 'Staf'],
    nodes: [
      ['s', 0, 'Awal', 'Initial'],
      ['a1', 0, 'Buka payroll periode berjalan', 'Action'],
      ['a2', 0, 'Tarik absensi & lembur', 'Action'],
      ['a3', 1, 'Hitung gaji pokok, tunjangan, potongan', 'Action'],
      ['a4', 1, 'Hitung PPh 21 & BPJS', 'Action'],
      ['d1', 1, 'Perhitungan sesuai?', 'Decision'],
      ['a5', 0, 'Koreksi komponen gaji', 'Action'],
      ['a6', 1, 'Simpan slip (published-slips)', 'Action'],
      ['a7', 0, 'Kirim slip ke portal staf', 'Action'],
      ['a8', 1, 'Tandai payroll sent', 'Action'],
      ['a9', 2, 'Buka menu Slip gaji saya', 'Action'],
      ['a10', 1, 'Kirim slip dari /self-service/payroll/me', 'Action'],
      ['a11', 2, 'Lihat & cetak slip', 'Action'],
      ['e1', 2, 'Akhir', 'Final']
    ],
    flows: [
      ['s', 'a1', ''], ['a1', 'a2', ''], ['a2', 'a3', ''], ['a3', 'a4', ''],
      ['a4', 'd1', ''], ['d1', 'a5', '[tidak]'], ['a5', 'a3', ''], ['d1', 'a6', '[ya]'],
      ['a6', 'a7', ''], ['a7', 'a8', ''], ['a8', 'a9', ''], ['a9', 'a10', ''],
      ['a10', 'a11', ''], ['a11', 'e1', '']
    ]
  },
  {
    name: 'Reservasi Meja Pelanggan',
    lanes: ['Pelanggan', 'Aplikasi Web', 'API Reservasi', 'Staf Outlet'],
    nodes: [
      ['s', 0, 'Awal', 'Initial'],
      ['a1', 0, 'Pilih outlet, tanggal, jam, jumlah tamu', 'Action'],
      ['a2', 1, 'Kirim POST /v1/reservations', 'Action'],
      ['a3', 2, 'Cek kapasitas meja pada jam itu', 'Action'],
      ['d1', 2, 'Meja tersedia?', 'Decision'],
      ['a4', 2, 'Buat kode reservasi & status confirmed', 'Action'],
      ['a5', 2, 'Pilih meja otomatis', 'Action'],
      ['a6', 1, 'Tampilkan kode & tiket reservasi', 'Action'],
      ['a7', 3, 'Lihat reservasi di portal waiter', 'Action'],
      ['d2', 3, 'Tamu datang?', 'Decision'],
      ['a8', 3, 'Ubah status menjadi seated', 'Action'],
      ['a9', 3, 'Ubah status menjadi no-show', 'Action'],
      ['a10', 2, 'Kirim email konfirmasi (Resend)', 'Action'],
      ['e1', 3, 'Akhir', 'Final']
    ],
    flows: [
      ['s', 'a1', ''], ['a1', 'a2', ''], ['a2', 'a3', ''], ['a3', 'd1', ''],
      ['d1', 'a4', '[ya]'], ['d1', 'a6', '[tidak]\ntawarkan jam lain'], ['a4', 'a5', ''],
      ['a5', 'a6', ''], ['a6', 'a7', ''], ['a7', 'd2', ''], ['d2', 'a8', '[ya]'],
      ['d2', 'a9', '[tidak]'], ['a8', 'a10', ''], ['a9', 'e1', ''], ['a10', 'e1', '']
    ]
  }
];

/* ---------------- Sequence diagram ---------------- */
export const SEQUENCES = [
  {
    name: 'Login Staf & Penerbitan Sesi',
    lifelines: ['Staf', 'Portal Staf (Next.js)', 'Auth Controller', 'Basis Data', 'Resend'],
    actors: ['Staf'],
    messages: [
      ['Staf', 'Portal Staf (Next.js)', 'masukkan ID karyawan & PIN()'],
      ['Portal Staf (Next.js)', 'Auth Controller', 'POST /v1/auth/pin/staff (alt: PIN salah < 5x)'],
      ['Auth Controller', 'Basis Data', 'verifikasi PIN (scrypt)'],
      ['Auth Controller', 'Auth Controller', 'cek percobaan gagal'],
      ['Auth Controller', 'Portal Staf (Next.js)', '200 { needOtp: true }'],
      ['Portal Staf (Next.js)', 'Auth Controller', 'POST /v1/auth/otp/verify'],
      ['Auth Controller', 'Basis Data', 'simpan & cek OTP'],
      ['Auth Controller', 'Resend', 'kirim email OTP'],
      ['Auth Controller', 'Portal Staf (Next.js)', 'set-cookie kk_access, kk_refresh'],
      ['Portal Staf (Next.js)', 'Staf', 'buka portal sesuai peran']
    ]
  },
  {
    name: 'Checkout Pelanggan & Webhook Midtrans',
    lifelines: ['Pelanggan', 'Web Pelanggan', 'Order Controller', 'Basis Data', 'Midtrans'],
    actors: ['Pelanggan'],
    messages: [
      ['Pelanggan', 'Web Pelanggan', 'klik "Bayar"'],
      ['Web Pelanggan', 'Order Controller', 'POST /v1/orders'],
      ['Order Controller', 'Basis Data', 'insert orders + order_items'],
      ['Order Controller', 'Web Pelanggan', '201 { orderId, code }'],
      ['Web Pelanggan', 'Order Controller', 'POST /v1/payments/midtrans/snap'],
      ['Order Controller', 'Midtrans', 'buat transaksi Snap'],
      ['Midtrans', 'Order Controller', 'redirect_url, token'],
      ['Order Controller', 'Web Pelanggan', '200 { redirectUrl }'],
      ['Web Pelanggan', 'Pelanggan', 'alihkan ke halaman Snap'],
      ['Pelanggan', 'Midtrans', 'bayar QRIS / kartu / VA'],
      ['Midtrans', 'Order Controller', 'POST /v1/payments/midtrans/webhook (alt: signature salah → 400)'],
      ['Order Controller', 'Order Controller', 'verifikasi signature SHA-512'],
      ['Order Controller', 'Basis Data', 'update payments & orders = paid'],
      ['Web Pelanggan', 'Order Controller', 'GET /v1/orders/{id}/status (loop tiap 5 detik sampai paid)'],
      ['Order Controller', 'Web Pelanggan', 'status paid + kode pesanan']
    ]
  },
  {
    name: 'Pesanan POS ke Kitchen Display',
    lifelines: ['Waiter', 'Portal Outlet', 'Ops Controller', 'Kitchen Display', 'Chef'],
    actors: ['Waiter', 'Chef'],
    messages: [
      ['Waiter', 'Portal Outlet', 'tambah menu & qty'],
      ['Waiter', 'Portal Outlet', 'kirim ke dapur'],
      ['Portal Outlet', 'Ops Controller', 'POST /v1/ops/outlet/{code}/action (pos.send)'],
      ['Ops Controller', 'Ops Controller', 'validasi stok bahan (resep)'],
      ['Ops Controller', 'Kitchen Display', 'socket: tiket baru (opt: bahan kurang)'],
      ['Kitchen Display', 'Chef', 'tampilkan tiket + timer'],
      ['Chef', 'Kitchen Display', 'klaim tiket'],
      ['Chef', 'Kitchen Display', 'tandai siap'],
      ['Kitchen Display', 'Ops Controller', 'action kds.ready'],
      ['Ops Controller', 'Portal Outlet', 'socket: pesanan siap diantar'],
      ['Portal Outlet', 'Waiter', 'banner "Siap diantar"'],
      ['Waiter', 'Ops Controller', 'action pos.served'],
      ['Ops Controller', 'Ops Controller', 'ubah status order = served']
    ]
  },
  {
    name: 'Approval Purchase Order Berjenjang',
    lifelines: ['Staf Inventory', 'Portal Outlet', 'Ops Controller', 'Manajer', 'Owner'],
    actors: ['Staf Inventory', 'Manajer', 'Owner'],
    messages: [
      ['Staf Inventory', 'Portal Outlet', 'susun PO & kirim'],
      ['Portal Outlet', 'Ops Controller', 'action inv.po.create'],
      ['Ops Controller', 'Ops Controller', 'hitung total PO'],
      ['Ops Controller', 'Portal Outlet', 'PO status draft'],
      ['Manajer', 'Portal Outlet', 'setujui PO'],
      ['Portal Outlet', 'Ops Controller', 'action approval.decide (alt: total ≤ Rp 10 juta)'],
      ['Ops Controller', 'Owner', 'notifikasi PO > Rp 10 juta'],
      ['Owner', 'Portal Outlet', 'tanda tangan PO'],
      ['Portal Outlet', 'Ops Controller', 'action owner.po.sign'],
      ['Ops Controller', 'Ops Controller', 'status PO = approved'],
      ['Ops Controller', 'Staf Inventory', 'PO siap dikirim ke supplier']
    ]
  },
  {
    name: 'Registrasi Pelanggan dengan OTP Email',
    lifelines: ['Pelanggan', 'Web Pelanggan', 'Customer Auth', 'Basis Data', 'Resend'],
    actors: ['Pelanggan'],
    messages: [
      ['Pelanggan', 'Web Pelanggan', 'isi email & minta kode'],
      ['Web Pelanggan', 'Customer Auth', 'POST /v1/auth/customer/request-code'],
      ['Customer Auth', 'Basis Data', 'simpan otp_verifications (hash)'],
      ['Customer Auth', 'Resend', 'kirim email 6 digit'],
      ['Resend', 'Pelanggan', 'email OTP'],
      ['Pelanggan', 'Web Pelanggan', 'masukkan kode OTP'],
      ['Web Pelanggan', 'Customer Auth', 'POST /v1/auth/customer/register (alt: OTP salah / kedaluwarsa → 401)'],
      ['Customer Auth', 'Basis Data', 'verifikasi OTP & insert customer_accounts'],
      ['Customer Auth', 'Web Pelanggan', 'set-cookie kk_access'],
      ['Web Pelanggan', 'Pelanggan', 'buka halaman akun']
    ]
  },
  {
    name: 'Kirim Slip Gaji ke Portal Staf',
    lifelines: ['HRD', 'Portal HQ', 'Self-Service Controller', 'Basis Data', 'Staf'],
    actors: ['HRD', 'Staf'],
    messages: [
      ['HRD', 'Portal HQ', 'jalankan payroll periode'],
      ['Portal HQ', 'Self-Service Controller', 'POST /v1/self-service/payroll/runs'],
      ['Self-Service Controller', 'Basis Data', 'simpan payrolls'],
      ['HRD', 'Portal HQ', 'hitung PPh 21 & BPJS'],
      ['Portal HQ', 'Self-Service Controller', 'POST /v1/self-service/payroll/tax'],
      ['Self-Service Controller', 'Portal HQ', 'nominal pajak & BPJS'],
      ['HRD', 'Portal HQ', 'kirim slip'],
      ['Portal HQ', 'Self-Service Controller', 'POST /v1/self-service/payroll/send (opt: kirim ulang tidak gandakan slip)'],
      ['Self-Service Controller', 'Basis Data', 'simpan published-slips.json'],
      ['Staf', 'Self-Service Controller', 'GET /v1/self-service/payroll/me'],
      ['Self-Service Controller', 'Staf', 'slip gaji (dapat dicetak)']
    ]
  }
];
