import heroSawahImg from '../assets/images/hero_sawah_panen_1796913950926.jpg';
import heroMusyawarahImg from '../assets/images/hero_musyawarah_desa_1796913951589.jpg';
import kadesPortraitImg from '../assets/images/kades_kantor_modern_1796918893295.jpg';
import proyekIrigasiImg from '../assets/images/proyek_irigasi_1796913951802.jpg';
import balaiDesaImg from '../assets/images/kantor_desa_modern_1796918596904.jpg';

export type RouteView =
  | { page: 'home' }
  | { page: 'detailberita'; slug: string }
  | { page: 'detailkategori'; id: number }
  | { page: 'semuaberita' }
  | { page: 'hasilcari'; kata: string }
  | { page: 'detailmenu'; slug: string }
  | { page: 'album' }
  | { page: 'detailalbum'; id: number }
  | { page: 'detailagenda' }
  | { page: 'lihatdetailagenda'; slug: string }
  | { page: 'play'; id: number }
  | { page: 'hubungi' }
  | { page: 'datapenduduk'; kk?: string }
  | { page: 'admin' };

export interface MenuItem {
  id: number;
  label: string;
  route: RouteView;
  submenus?: { label: string; route: RouteView }[];
}

export interface BeritaItem {
  id: number;
  kategoriId: number;
  kategori: string;
  judul: string;
  slug: string;
  headline: boolean;
  penulis: string;
  hari: string;
  tanggal: string;
  jam: string;
  dibaca: number;
  gambar: string;
  keteranganGambar: string;
  ringkasan: string;
  isi: string[];
  kutipan?: string;
  tag: string[];
}

export interface HalamanStatis {
  id: number;
  judul: string;
  subjudul?: string;
  slug: string;
  tanggal: string;
  penulis: string;
  gambar: string;
  isi: string[];
}

export interface AgendaItem {
  id: number;
  tema: string;
  slug: string;
  tglMulai: string;
  tglSelesai: string;
  day: string;
  monthYear: string;
  tempat: string;
  jam: string;
  pengirim: string;
  deskripsi: string;
}

export interface AlbumItem {
  id: number;
  judul: string;
  slug: string;
  gambar: string;
  tanggal: string;
  hits: number;
  keterangan: string;
  fotos: { id: number; judul: string; keterangan: string; gambar: string }[];
}

export interface VideoItem {
  id: number;
  judul: string;
  slug: string;
  playlist: string;
  tanggal: string;
  dilihat: number;
  penulis: string;
  poster: string;
  keterangan: string;
  durasi: string;
}

export interface PendudukItem {
  id: number;
  noKk: string;
  nik: string;
  nama: string;
  jk: 'Laki-laki' | 'Perempuan';
  tempatLahir: string;
  tglLahir: string;
  agama: string;
  pendidikan: string;
  pekerjaan: string;
  statusNikah: string;
  alamat: string;
  rt: string;
  rw: string;
  dusun: string;
}

export const IMG_HERO_SAWAH = heroSawahImg;
export const IMG_HERO_MUSYAWARAH = heroMusyawarahImg;
export const IMG_KADES = kadesPortraitImg;
export const IMG_IRIGASI = proyekIrigasiImg;
export const IMG_BALAI = balaiDesaImg;

export const IDENTITAS = {
  nama: 'Desa Bogor Selatan',
  kecamatan: 'Kecamatan Caringin, Kabupaten Bogor',
  deskripsi:
    'Portal informasi resmi Pemerintah Desa Bogor Selatan untuk keterbukaan kabar pembangunan, agenda warga, layanan kependudukan, serta aspirasi masyarakat desa.',
  alamat: 'Jl. Raya Mayjen HR. Edi Sukma KM. 18 Kecamatan Caringin Kabupaten Bogor, Jawa Barat 17630',
  telp: '(0251) 241 392',
  email: 'pemdes@bogorselatan.desa.id',
  jamLayanan: 'Senin - Jumat, 08.00 - 15.30 WIB',
  socials: [
    { id: 'facebook', label: 'Facebook', url: 'https://facebook.com' },
    { id: 'twitter', label: 'Twitter / X', url: 'https://x.com' },
    { id: 'link', label: 'Tautan Resmi', url: 'https://bogorselatan.desa.id' },
    { id: 'youtube', label: 'YouTube', url: 'https://youtube.com' },
  ],
};

export const TOP_LINKS: { label: string; route: RouteView }[] = [
  { label: 'Profil Desa', route: { page: 'detailmenu', slug: 'profil-desa' } },
  { label: 'Agenda Warga', route: { page: 'detailagenda' } },
  { label: 'Data Penduduk', route: { page: 'datapenduduk' } },
];

export const MAIN_MENUS: MenuItem[] = [
  { id: 1, label: 'Beranda', route: { page: 'home' } },
  {
    id: 2,
    label: 'Profil Desa',
    route: { page: 'detailmenu', slug: 'profil-desa' },
    submenus: [
      { label: 'Sejarah & Gambaran Umum', route: { page: 'detailmenu', slug: 'profil-desa' } },
      { label: 'Visi & Misi', route: { page: 'detailmenu', slug: 'visi-misi' } },
      { label: 'Struktur Organisasi', route: { page: 'detailmenu', slug: 'struktur-organisasi' } },
    ],
  },
  { id: 3, label: 'Proyek Desa', route: { page: 'album' } },
  { id: 4, label: 'Agenda', route: { page: 'detailagenda' } },
  { id: 5, label: 'Data Penduduk', route: { page: 'datapenduduk' } },
  { id: 6, label: 'Hubungi Kami', route: { page: 'hubungi' } },
];

export const SAMBUTAN_KADES: HalamanStatis = {
  id: 1,
  judul: 'H. M. Dadang Sukmana',
  subjudul: 'Kepala Desa Bogor Selatan',
  slug: 'sambutan-kepala-desa',
  tanggal: '12 Januari 2026',
  penulis: 'Rocky Sastra',
  gambar: IMG_KADES,
  isi: [
    'Assalamu’alaikum warahmatullahi wabarakatuh. Puji syukur ke hadirat Tuhan Yang Maha Esa atas limpahan rahmat sehingga Website Portal dan Media Informasi Desa Bogor Selatan dapat hadir sebagai jembatan komunikasi terbuka antara Pemerintah Desa dan seluruh lapisan masyarakat.',
    'Melalui portal ini, warga dapat memantau perkembangan pembangunan fisik desa, jadwal posyandu dan musyawarah dusun, pengumuman penyaluran bantuan, hingga layanan administrasi kependudukan secara lebih cepat, rapi, dan akuntabel.',
    'Kami mengajak seluruh tokoh masyarakat, pemuda karang taruna, kelompok tani, dan pelaku UMKM desa untuk terus bergotong royong menjaga kerukunan serta menyampaikan saran membangun demi kemajuan Desa Bogor Selatan yang mandiri dan sejahtera.',
  ],
};

export const HALAMAN_STATIS: HalamanStatis[] = [
  SAMBUTAN_KADES,
  {
    id: 2,
    judul: 'Profil & Gambaran Umum Desa Bogor Selatan',
    slug: 'profil-desa',
    tanggal: '05 Februari 2026',
    penulis: 'Sekretariat Desa',
    gambar: IMG_BALAI,
    isi: [
      'Desa Bogor Selatan terletak di kawasan perbukitan subur Kecamatan Caringin dengan luas wilayah 482 hektar yang terdiri dari lahan persawahan irigasi teknis, perkebunan rakyat, serta permukiman warga di 4 dusun dan 16 RT.',
      'Mayoritas penduduk bermata pencaharian sebagai petani padi, pengrajin olahan pangan lokal, serta pelaku usaha mikro yang tergabung dalam Badan Usaha Milik Desa (BUMDes) Tani Makmur.',
      'Sejak tahun 2024, Pemerintah Desa Bogor Selatan memprioritaskan perbaikan saluran irigasi tersier, jalan usaha tani, dan digitalisasi pelayanan surat menyurat di Balai Desa.',
    ],
  },
  {
    id: 3,
    judul: 'Visi & Misi Pemerintah Desa',
    slug: 'visi-misi',
    tanggal: '05 Februari 2026',
    penulis: 'Sekretariat Desa',
    gambar: IMG_HERO_SAWAH,
    isi: [
      'Visi: Mewujudkan Desa Bogor Selatan yang guyub, berdaya saing di bidang pertanian berkelanjutan, bersih dalam tata kelola pemerintahan, serta nyaman bagi seluruh keluarga.',
      'Misi 1: Menyelenggarakan pelayanan publik administrasi warga secara cepat, ramah, dan transparan tanpa pungutan liar.',
      'Misi 2: Meningkatkan produktivitas pertanian melalui pembangunan irigasi, jalan usaha tani, dan penguatan kelembagaan BUMDes.',
      'Misi 3: Memperluas akses pendidikan anak usia dini, kesehatan posyandu balita dan lansia, serta pelestarian budaya gotong royong.',
    ],
  },
  {
    id: 4,
    judul: 'Struktur Organisasi Pemerintah Desa',
    slug: 'struktur-organisasi',
    tanggal: '10 Maret 2026',
    penulis: 'Sekretariat Desa',
    gambar: IMG_HERO_MUSYAWARAH,
    isi: [
      'Susunan Perangkat Pemerintah Desa Bogor Selatan periode 2024–2030 ditetapkan melalui Musyawarah Desa bersama Badan Permusyawaratan Desa (BPD).',
      'Kepala Desa: H. M. Dadang Sukmana — Sekretaris Desa: Drs. Usep Wijaya — Kaur Keuangan: Hj. Elly Marlina — Kaur Umum & Perencanaan: M. Ujang — Kasi Pemerintahan: Rocky Sastra — Kasi Kesejahteraan: Asep Saepudin.',
      'Pelayanan administrasi warga dilayani langsung di Kantor Balai Desa setiap hari kerja pukul 08.00 hingga 15.30 WIB.',
    ],
  },
];

export const KATEGORI_LIST = [
  { id: 1, nama: 'Pengumuman', sidebar: true },
  { id: 2, nama: 'Pembangunan Desa', sidebar: false },
  { id: 3, nama: 'Pertanian & Pangan', sidebar: false },
  { id: 4, nama: 'Kesehatan & Sosial', sidebar: false },
];

export const BERITA_LIST: BeritaItem[] = [
  {
    id: 101,
    kategoriId: 3,
    kategori: 'Pertanian & Pangan',
    judul: 'Panen Raya Padi Organik Dusun Krajan Hasilkan 6,8 Ton Per Hektare',
    slug: 'panen-raya-padi-organik-dusun-krajan',
    headline: true,
    penulis: 'Rocky Sastra',
    hari: 'Kamis',
    tanggal: '10 Desember 2026',
    jam: '08:30',
    dibaca: 428,
    gambar: IMG_HERO_SAWAH,
    keteranganGambar: 'Petani Desa Bogor Selatan saat memanen padi organik varietas unggul di blok terasering Dusun Krajan.',
    ringkasan:
      'Gabungan kelompok tani Desa Bogor Selatan mencatat kenaikan hasil panen sebesar 18 persen setelah pengaktifan saluran irigasi baru dan penggunaan pupuk kompos mandiri.',
    isi: [
      'Suasana penuh syukur menyelimuti hamparan terasering Dusun Krajan sejak Kamis pagi. Sebanyak 42 petani anggota Kelompok Tani Mekar Jaya memulai panen raya musim tanam kedua dengan produktivitas rata-rata mencapai 6,8 ton gabah kering panen per hektare.',
      'Kenaikan hasil panen ini tidak lepas dari rampungnya rehabilitasi saluran irigasi tersier sepanjang 850 meter serta pendampingan pembuatan pupuk organik cair berbahan limbah jerami yang dilaksanakan bersama penyuluh pertanian kecamatan.',
      'Hasil gabah sebagian langsung diserap oleh unit usaha penggilingan padi BUMDes Tani Makmur untuk menjaga stabilitas harga di tingkat petani dan memperkuat cadangan lumbung pangan desa.',
    ],
    kutipan:
      'Ketika pengairan sawah terjaga dan petani saling berbagi ilmu di lapangan, kemandirian pangan desa bukan lagi sekadar wacana.',
    tag: ['Panen Raya', 'Pertanian', 'BUMDes'],
  },
  {
    id: 102,
    kategoriId: 2,
    kategori: 'Pembangunan Desa',
    judul: 'Musyawarah Desa Tetapkan Prioritas RKPDes 2027 dan Perbaikan Jalan Tani',
    slug: 'musyawarah-desa-tetapkan-rkpdes-2027',
    headline: true,
    penulis: 'Usep Wijaya',
    hari: 'Selasa',
    tanggal: '08 Desember 2026',
    jam: '10:15',
    dibaca: 315,
    gambar: IMG_HERO_MUSYAWARAH,
    keteranganGambar: 'Warga, ketua RT/RW, dan anggota BPD mengikuti musyawarah perencanaan pembangunan di Pendopo Balai Desa.',
    ringkasan:
      'Perwakilan empat dusun bersama BPD menyepakati tiga program utama: betonisasi jalan usaha tani, perluasan titik lampu jalan tenaga surya, dan posyandu terpadu.',
    isi: [
      'Bertempat di Pendopo Balai Desa Bogor Selatan, Pemerintah Desa bersama Badan Permusyawaratan Desa (BPD) menggelar Musyawarah Desa Penetapan Rencana Kerja Pemerintah Desa (RKPDes) Tahun Anggaran 2027.',
      'Forum yang dihadiri tokoh masyarakat, kader PKK, karang taruna, serta perwakilan kelompok tani tersebut menyepakati alokasi dana desa secara proporsional untuk infrastruktur produktif dan pemberdayaan warga.',
      'Dokumen hasil musyawarah ditempelkan di papan informasi balai desa dan dapat diakses melalui portal resmi agar seluruh warga dapat ikut mengawasi pelaksanaannya.',
    ],
    tag: ['Musdes', 'RKPDes', 'Transparansi'],
  },
  {
    id: 103,
    kategoriId: 1,
    kategori: 'Pengumuman',
    judul: 'Jadwal Pemutakhiran Data Kartu Keluarga dan Perekaman e-KTP Keliling',
    slug: 'jadwal-pemutakhiran-data-kk-dan-ektp',
    headline: false,
    penulis: 'M. Ujang',
    hari: 'Senin',
    tanggal: '07 Desember 2026',
    jam: '09:00',
    dibaca: 512,
    gambar: IMG_BALAI,
    keteranganGambar: 'Halaman Balai Desa Bogor Selatan yang menjadi titik pelayanan administrasi kependudukan terpadu.',
    ringkasan:
      'Layanan jemput bola Dinas Dukcapil hadir di Balai Desa Bogor Selatan pada 15–16 Desember 2026 untuk warga yang ingin memperbarui KK atau merekam KTP elektronik.',
    isi: [
      'Pemerintah Desa Bogor Selatan bekerja sama dengan Dinas Kependudukan dan Pencatatan Sipil membuka layanan perekaman KTP elektronik, aktivasi Identitas Kependudukan Digital, serta pembaruan Kartu Keluarga tanpa biaya.',
      'Warga diharapkan membawa dokumen asli berupa Kartu Keluarga lama, surat pengantar RT/RW, serta akta kelahiran atau surat nikah bagi yang melakukan perubahan status anggota keluarga.',
      'Antrean layanan dibuka mulai pukul 08.30 WIB di ruang aula Balai Desa dengan prioritas khusus bagi warga lanjut usia dan penyandang disabilitas.',
    ],
    tag: ['Pengumuman', 'Pelayanan Publik', 'Kependudukan'],
  },
  {
    id: 104,
    kategoriId: 1,
    kategori: 'Pengumuman',
    judul: 'Pemberitahuan Kerja Bakti Bersih Saluran Air Menjelang Puncak Musim Hujan',
    slug: 'kerja-bakti-bersih-saluran-air-musim-hujan',
    headline: false,
    penulis: 'Deden Kurniawan',
    hari: 'Sabtu',
    tanggal: '05 Desember 2026',
    jam: '07:30',
    dibaca: 194,
    gambar: IMG_IRIGASI,
    keteranganGambar: 'Saluran drainase dan irigasi lingkungan desa yang rutin dibersihkan warga menjelang musim hujan.',
    ringkasan:
      'Seluruh warga RT 01 hingga RT 16 diimbau mengikuti kerja bakti serentak pembersihan drainase lingkungan dan pemangkasan dahan rawan tumbang.',
    isi: [
      'Mengantisipasi curah hujan tinggi pada pertengahan Desember, Pemerintah Desa mengimbau seluruh ketua RT dan warga melaksanakan kerja bakti serentak pada hari Minggu pukul 07.00 WIB.',
      'Fokus kegiatan meliputi pengangkatan sedimen lumpur pada gorong-gorong jalan utama desa dan perapian ranting pohon di sekitar jaringan listrik.',
    ],
    tag: ['Pengumuman', 'Kerja Bakti', 'Siaga Hujan'],
  },
  {
    id: 105,
    kategoriId: 1,
    kategori: 'Pengumuman',
    judul: 'Penyaluran Bantuan Langsung Tunai Dana Desa Tahap Akhir Tahun 2026',
    slug: 'penyaluran-blt-dana-desa-tahap-akhir-2026',
    headline: false,
    penulis: 'Hj. Elly Marlina',
    hari: 'Kamis',
    tanggal: '03 Desember 2026',
    jam: '13:00',
    dibaca: 389,
    gambar: IMG_IRIGASI,
    keteranganGambar: 'Infrastruktur desa yang dibangun beriringan dengan program jaring pengaman sosial warga.',
    ringkasan:
      'Sebanyak 38 keluarga penerima manfaat telah menerima penyaluran BLT Dana Desa triwulan keempat secara langsung dan tertib di Balai Desa.',
    isi: [
      'Penyaluran bantuan dilaksanakan secara transparan dengan pendampingan petugas kecamatan dan BPD sesuai daftar penerima hasil musyawarah desa khusus.',
      'Bagi penerima yang berhalangan hadir karena sakit atau uzur, perangkat desa bersama bidan desa mengantarkan bantuan langsung ke kediaman masing-masing.',
    ],
    tag: ['Pengumuman', 'BLT Desa', 'Sosial'],
  },
  {
    id: 106,
    kategoriId: 4,
    kategori: 'Kesehatan & Sosial',
    judul: 'Posyandu Lansia & Balita Desa Bogor Selatan Gelar Pemeriksaan Gizi Gratis',
    slug: 'posyandu-lansia-dan-balita-pemeriksaan-gizi',
    headline: true,
    penulis: 'Asep Saepudin',
    hari: 'Selasa',
    tanggal: '01 Desember 2026',
    jam: '08:00',
    dibaca: 267,
    gambar: IMG_BALAI,
    keteranganGambar: 'Balai Desa Bogor Selatan rutin menjadi pusat koordinasi kader kesehatan desa setiap awal bulan.',
    ringkasan:
      'Lebih dari 120 balita dan warga lanjut usia mengikuti penimbangan berat badan, cek tekanan darah, serta pembagian makanan tambahan bergizi lokal.',
    isi: [
      'Kader Posyandu Melati bersama bidan desa menyelenggarakan layanan kesehatan terpadu di empat titik dusun secara bergiliran.',
      'Program pemberian makanan tambahan berbasis pangan lokal seperti bubur kacang hijau, telur kampung, dan olahan labu kuning terus ditingkatkan untuk mencegah stunting.',
    ],
    tag: ['Posyandu', 'Kesehatan', 'Gizi Balita'],
  },
];

export const AGENDA_LIST: AgendaItem[] = [
  {
    id: 1,
    tema: 'Layanan Rekam e-KTP & Pembaruan Kartu Keluarga Keliling',
    slug: 'layanan-rekam-ektp-dan-kk-keliling',
    tglMulai: '2026-12-15',
    tglSelesai: '2026-12-16',
    day: '15',
    monthYear: 'Des 2026',
    tempat: 'Aula Balai Desa Bogor Selatan',
    jam: '08.30 - 14.00 WIB',
    pengirim: 'Kasi Pemerintahan Desa',
    deskripsi:
      'Pelayanan administrasi kependudukan gratis bekerja sama dengan Disdukcapil Kabupaten Bogor. Warga harap membawa berkas asli KK dan surat pengantar RT.',
  },
  {
    id: 2,
    tema: 'Pelatihan Pengemasan Produk UMKM & Pangan Olahan BUMDes',
    slug: 'pelatihan-pengemasan-produk-umkm-bumdes',
    tglMulai: '2026-12-19',
    tglSelesai: '2026-12-19',
    day: '19',
    monthYear: 'Des 2026',
    tempat: 'Pendopo Timur Desa Bogor Selatan',
    jam: '09.00 - 12.30 WIB',
    pengirim: 'Pengurus BUMDes Tani Makmur',
    deskripsi:
      'Pendampingan desain label kemasan, perizinan P-IRT, dan pemasaran digital bagi 30 pelaku usaha kecil makanan ringan dan kerajinan bambu desa.',
  },
  {
    id: 3,
    tema: 'Kerja Bakti Pembersihan Saluran Irigasi Dusun Krajan & Mekarsari',
    slug: 'kerja-bakti-saluran-irigasi-krajan-mekarsari',
    tglMulai: '2026-12-22',
    tglSelesai: '2026-12-22',
    day: '22',
    monthYear: 'Des 2026',
    tempat: 'Pintu Air Blok Sawah Krajan',
    jam: '', // sengaja dikosongkan untuk menunjukkan elemen jam kosong disembunyikan
    pengirim: 'Kelompok Tani Mekar Jaya',
    deskripsi:
      'Gotong royong warga tani membersihkan gulma dan sedimen di saluran irigasi sekunder untuk menjaga kelancaran pasokan air musim tanam.',
  },
];

export const ALBUM_LIST: AlbumItem[] = [
  {
    id: 1,
    judul: 'Pembangunan Saluran Irigasi Tersier Blok Sawah Timur',
    slug: 'pembangunan-saluran-irigasi-blok-timur',
    gambar: IMG_IRIGASI,
    tanggal: '28 November 2026',
    hits: 214,
    keterangan:
      'Dokumentasi pembangunan saluran irigasi pasangan batu kali sepanjang 850 meter untuk mengairi 65 hektare sawah produktif.',
    fotos: [
      {
        id: 1,
        judul: 'Aliran Air Jernih di Saluran Pasangan Batu Baru',
        keterangan: 'Pekerjaan finising plesteran bibir saluran irigasi telah selesai 100% dan mulai mengaliri petak sawah warga.',
        gambar: IMG_IRIGASI,
      },
      {
        id: 2,
        judul: 'Hamparan Terasering Sawah Terdampak Manfaat Irigasi',
        keterangan: 'Ketersediaan air stabil meningkatkan indeks pertanaman menjadi tiga kali panen dalam setahun.',
        gambar: IMG_HERO_SAWAH,
      },
    ],
  },
  {
    id: 2,
    judul: 'Revitalisasi Halaman & Ruang Pelayanan Balai Desa',
    slug: 'revitalisasi-halaman-balai-desa',
    gambar: IMG_BALAI,
    tanggal: '15 November 2026',
    hits: 178,
    keterangan: 'Penataan taman asri, akses ramah lansia, dan ruang tunggu pelayanan warga di Kantor Desa Bogor Selatan.',
    fotos: [
      {
        id: 3,
        judul: 'Tampak Depan Balai Desa Bogor Selatan yang Asri',
        keterangan: 'Penataan taman dan jalan setapak batu alam di halaman utama Balai Desa.',
        gambar: IMG_BALAI,
      },
    ],
  },
  {
    id: 3,
    judul: 'Musyawarah Perencanaan Pembangunan Dusun Terpadu',
    slug: 'musyawarah-perencanaan-pembangunan-dusun',
    gambar: IMG_HERO_MUSYAWARAH,
    tanggal: '04 November 2026',
    hits: 145,
    keterangan: 'Partisipasi aktif warga dalam merumuskan daftar prioritas usulan infrastruktur dan pemberdayaan ekonomi.',
    fotos: [
      {
        id: 4,
        judul: 'Diskusi Terbuka Warga di Pendopo Desa',
        keterangan: 'Warga menyampaikan usulan langsung secara musyawarah mufakat.',
        gambar: IMG_HERO_MUSYAWARAH,
      },
    ],
  },
  {
    id: 4,
    judul: 'Panen Raya & Penguatan Lumbung Pangan Desa',
    slug: 'panen-raya-dan-lumbung-pangan-desa',
    gambar: IMG_HERO_SAWAH,
    tanggal: '20 Oktober 2026',
    hits: 98,
    keterangan: 'Kegiatan panen bersama serta penjemuran gabah hasil budidaya ramah lingkungan.',
    fotos: [
      {
        id: 5,
        judul: 'Suasana Panen Padi Musim Kemarau',
        keterangan: 'Petani memanen padi dengan sabit bergerigi secara berkelompok.',
        gambar: IMG_HERO_SAWAH,
      },
    ],
  },
];

export const VIDEO_LIST: VideoItem[] = [
  {
    id: 1,
    judul: 'Profil Kemandirian Pangan & Saluran Irigasi Desa Bogor Selatan',
    slug: 'profil-kemandirian-pangan-desa-bogor-selatan',
    playlist: 'Dokumentasi Pembangunan',
    tanggal: '02 Desember 2026',
    dilihat: 612,
    penulis: 'Rocky Sastra',
    poster: IMG_IRIGASI,
    durasi: '04:18',
    keterangan:
      'Liputan singkat pemanfaatan Dana Desa untuk pembangunan irigasi tersier dan dampaknya terhadap kesejahteraan petani Dusun Krajan.',
  },
  {
    id: 2,
    judul: 'Kaleidoskop Musyawarah Warga & Gotong Royong Akhir Tahun',
    slug: 'kaleidoskop-musyawarah-warga-akhir-tahun',
    playlist: 'Kegiatan Masyarakat',
    tanggal: '24 November 2026',
    dilihat: 348,
    penulis: 'M. Ujang',
    poster: IMG_HERO_MUSYAWARAH,
    durasi: '03:45',
    keterangan:
      'Rekaman kebersamaan warga Desa Bogor Selatan dalam musyawarah desa, posyandu balita, dan pembersihan lingkungan.',
  },
];

export const NO_PENTING_LIST = [
  { nama: 'Pelayanan Balai Desa', telp: '(0251) 241 392' },
  { nama: 'Tanggap Bencana', telp: '0812-1010-9002' },
  { nama: 'Binwil Tramtibum', telp: '0851-3433-4979' },
  { nama: 'Pos Pemadam Kec.', telp: '0812-1010-9002' },
];

export const PENDUDUK_LIST: PendudukItem[] = [
  {
    id: 1,
    noKk: '3201051408090011',
    nik: '3201051204750003',
    nama: 'Cecep Hermawan',
    jk: 'Laki-laki',
    tempatLahir: 'Bogor',
    tglLahir: '12 April 1975',
    agama: 'Islam',
    pendidikan: 'SLTA / Sederajat',
    pekerjaan: 'Petani / Pekebun',
    statusNikah: 'Kawin',
    alamat: 'Kp. Krajan RT 02/01',
    rt: '02',
    rw: '01',
    dusun: 'Dusun I Krajan',
  },
  {
    id: 2,
    noKk: '3201051408090011',
    nik: '3201055509790002',
    nama: 'Yanti Nurhayati',
    jk: 'Perempuan',
    tempatLahir: 'Bogor',
    tglLahir: '15 September 1979',
    agama: 'Islam',
    pendidikan: 'SLTA / Sederajat',
    pekerjaan: 'Mengurus Rumah Tangga',
    statusNikah: 'Kawin',
    alamat: 'Kp. Krajan RT 02/01',
    rt: '02',
    rw: '01',
    dusun: 'Dusun I Krajan',
  },
  {
    id: 3,
    noKk: '3201051408090011',
    nik: '3201052106040001',
    nama: 'Rizky Ramadhan',
    jk: 'Laki-laki',
    tempatLahir: 'Bogor',
    tglLahir: '21 Juni 2004',
    agama: 'Islam',
    pendidikan: 'Diploma / Sarjana',
    pekerjaan: 'Mahasiswa',
    statusNikah: 'Belum Kawin',
    alamat: 'Kp. Krajan RT 02/01',
    rt: '02',
    rw: '01',
    dusun: 'Dusun I Krajan',
  },
  {
    id: 4,
    noKk: '3201052311120045',
    nik: '3201050803820004',
    nama: 'Agus Setiawan',
    jk: 'Laki-laki',
    tempatLahir: 'Sukabumi',
    tglLahir: '08 Maret 1982',
    agama: 'Islam',
    pendidikan: 'SLTP / Sederajat',
    pekerjaan: 'Wiraswasta UMKM',
    statusNikah: 'Kawin',
    alamat: 'Kp. Mekarsari RT 04/02',
    rt: '04',
    rw: '02',
    dusun: 'Dusun II Mekarsari',
  },
  {
    id: 5,
    noKk: '3201052311120045',
    nik: '3201054411860005',
    nama: 'Siti Maryam',
    jk: 'Perempuan',
    tempatLahir: 'Bogor',
    tglLahir: '04 November 1986',
    agama: 'Islam',
    pendidikan: 'SLTA / Sederajat',
    pekerjaan: 'Pedagang',
    statusNikah: 'Kawin',
    alamat: 'Kp. Mekarsari RT 04/02',
    rt: '04',
    rw: '02',
    dusun: 'Dusun II Mekarsari',
  },
  {
    id: 6,
    noKk: '3201050905150072',
    nik: '3201054907900001',
    nama: 'Rina Puspitasari, A.Md.Keb',
    jk: 'Perempuan',
    tempatLahir: 'Cianjur',
    tglLahir: '09 Juli 1990',
    agama: 'Islam',
    pendidikan: 'Diploma III',
    pekerjaan: 'Bidan Desa',
    statusNikah: 'Kawin',
    alamat: 'Kp. Cempaka RT 01/03',
    rt: '01',
    rw: '03',
    dusun: 'Dusun III Cempaka',
  },
  {
    id: 7,
    noKk: '3201050202180088',
    nik: '3201051901680002',
    nama: 'H. Encep Abdurahman',
    jk: 'Laki-laki',
    tempatLahir: 'Bogor',
    tglLahir: '19 Januari 1968',
    agama: 'Islam',
    pendidikan: 'SLTA / Sederajat',
    pekerjaan: 'Pengrajin Bambu',
    statusNikah: 'Kawin',
    alamat: 'Kp. Pasir Angin RT 03/04',
    rt: '03',
    rw: '04',
    dusun: 'Dusun IV Pasir Angin',
  },
];

export function getMenuIconName(label: string): string {
  const n = label.toLowerCase();
  if (n.includes('visi') || n.includes('misi')) return 'target';
  if (n.includes('struktur')) return 'sitemap';
  if (n.includes('profil')) return 'info';
  if (n.includes('proyek') || n.includes('album') || n.includes('galeri')) return 'image';
  if (n.includes('agenda')) return 'calendar';
  if (n.includes('penduduk')) return 'users';
  if (n.includes('hubungi')) return 'phone';
  return 'file-text';
}
