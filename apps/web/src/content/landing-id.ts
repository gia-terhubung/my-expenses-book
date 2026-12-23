import type { ShotId } from "./screenshots";

/** All copy of the Indonesian claim page (`/id`). Tone: "kamu", as in the Indonesian store screenshots. */

export const meta = {
  title: "Aplikasi scan struk untuk klaim pengeluaran, gratis",
  description:
    "Foto struk, kumpulkan dalam folder, lalu ekspor laporan PDF atau CSV untuk klaim. Gratis, tanpa akun, tanpa iklan. Struk tersimpan terenkripsi di ponselmu.",
};

export const hero = {
  title: "Foto struk, laporan klaim siap.",
  lead: "Toko, tanggal, dan total terbaca otomatis. Kamu tinggal memeriksa dan menyimpan. Gratis, tanpa akun, tanpa iklan.",
  note: "Untuk ponsel, tablet, dan ponsel lipat dengan Android 8 atau lebih baru.",
  shot: "id-review" as ShotId,
};

export const badges = {
  list: "Pasang aplikasi",
  comingSoonBoth: "Segera hadir di App Store dan Google Play.",
  comingSoonAppStore: "Segera hadir di App Store.",
  comingSoonGooglePlay: "Segera hadir di Google Play.",
  appStoreAlt: "Unduh di App Store",
  googlePlayAlt: "Pasang dari Google Play",
};

export const steps = {
  id: "cara-kerja",
  title: "Dari struk ke laporan, tiga langkah",
  items: [
    { name: "Foto struknya.", body: "Bensin, makan, parkir, atau hotel. Foto dari galeri juga bisa." },
    { name: "Masukkan ke folder.", body: "Satu folder untuk satu perjalanan dinas. Totalnya dihitung otomatis." },
    { name: "Ekspor.", body: "PDF untuk laporan, CSV untuk spreadsheet. Kirim ke kantor lewat aplikasi yang biasa kamu pakai." },
  ],
};

export const local = {
  id: "struk-indonesia",
  title: "Paham struk Indonesia",
  body: "Struk tanpa “Rp” tetap dikenali sebagai rupiah. Kalau total sulit dibaca, aplikasi menandainya “Periksa ini”, jadi kamu tahu angka mana yang perlu dicek.",
};

export const abroad = {
  id: "luar-negeri",
  title: "Struk dari luar negeri?",
  body: "Dinas atau liburan, struk asing dikonversi ke rupiah dengan kurs tanggal pembelian. Jumlah aslinya tetap tercatat di sebelahnya.",
  shot: "id-trip" as ShotId,
};

export const privacyPromise = {
  id: "privasi",
  title: "Strukmu tetap di ponselmu",
  body: "Struk dan fotonya tersimpan terenkripsi di ponselmu, bukan di server kami. Aplikasi juga bisa dikunci dengan sidik jari, wajah, atau PIN ponsel.",
  receipt: {
    heading: "Dikirim ke kami",
    rows: [
      { label: "Foto struk", value: "0" },
      { label: "Jumlah, tanggal, catatan", value: "0" },
      { label: "Akun yang harus dibuat", value: "0" },
      { label: "Iklan", value: "0" },
    ],
    totalLabel: "Total",
    totalValue: "0",
  },
  networkTitle: "Aplikasi online hanya untuk tiga hal",
  network: [
    { name: "Kurs.", body: "Aplikasi mengunduh tabel kurs publik. Permintaannya berisi kode mata uang dan tanggal, bukan data tentang kamu." },
    { name: "Tip.", body: "Kalau kamu membuka kotak tip, Google Play menampilkan harga dan memproses pembayaran. Tip tidak wajib dan tidak membuka fitur apa pun." },
    { name: "Google ML Kit di Android.", body: "Struk dibaca di ponselmu. ML Kit mengirim data diagnostiknya sendiri ke Google, bukan foto atau teks strukmu." },
  ],
  linkLabel: "Baca kebijakan privasi (bahasa Inggris)",
  linkHref: "/privacy",
};

export const closing = {
  id: "coba",
  title: "Coba dengan struk terakhir di dompetmu",
  body: "Gratis, semua fitur terbuka, tanpa akun.",
};
