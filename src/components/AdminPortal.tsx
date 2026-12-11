import React, { useCallback, useEffect, useState } from 'react';
import {
  IMG_BALAI,
  IMG_HERO_MUSYAWARAH,
  IMG_HERO_SAWAH,
  IMG_IRIGASI,
  IMG_KADES,
  KATEGORI_LIST,
  RouteView,
} from '../data/portalData';
import { usePortal } from '../context/PortalContext';
import {
  AdminUserRecord,
  ComplaintRecord,
  FirestoreAgenda,
  FirestoreAlbum,
  FirestoreArticle,
  FirestoreResident,
  SiteSettingsData,
  addAdminRecord,
  deleteAgendaFromFirestore,
  deleteAlbumFromFirestore,
  deleteArticleFromFirestore,
  deleteComplaintAdmin,
  deleteResidentAdmin,
  fetchAdminsList,
  fetchComplaintsAdmin,
  fetchResidentsAdmin,
  importStarterPortalDataToFirestore,
  removeAdminRecord,
  saveAgendaToFirestore,
  saveAlbumToFirestore,
  saveArticleToFirestore,
  saveResidentAdmin,
  saveSiteSettingsAdmin,
  slugifyText,
  updateComplaintAdmin,
} from '../lib/portalService';
import firestoreRulesText from '../../firestore.rules?raw';
import { DesaIcon } from './Icons';

interface AdminPortalProps {
  navigate: (r: RouteView) => void;
}

type AdminTab = 'berita' | 'pengaduan' | 'agenda' | 'galeri' | 'penduduk' | 'pengaturan';

const IMAGE_PRESETS = [
  { label: 'Panen Raya Sawah', url: IMG_HERO_SAWAH },
  { label: 'Musyawarah Warga', url: IMG_HERO_MUSYAWARAH },
  { label: 'Balai Desa Modern', url: IMG_BALAI },
  { label: 'Proyek Saluran Irigasi', url: IMG_IRIGASI },
  { label: 'Kepala Desa', url: IMG_KADES },
];

function todayIndo(): { hari: string; tanggal: string; jam: string } {
  const hariList = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const bulanList = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return {
    hari: hariList[now.getDay()],
    tanggal: `${dd} ${bulanList[now.getMonth()]} ${now.getFullYear()}`,
    jam: `${hh}:${mm}`,
  };
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ navigate }) => {
  const {
    user,
    authReady,
    isAdmin,
    adminChecking,
    signingIn,
    authError,
    portalNotice,
    loginWithGoogle,
    logoutAdmin,
    articles,
    agendas,
    albums,
    settings,
    hasFirestoreArticles,
    hasFirestoreAgendas,
    hasFirestoreAlbums,
    hasFirestoreSettings,
    refreshPortalData,
  } = usePortal();

  const [activeTab, setActiveTab] = useState<AdminTab>('berita');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [uidCopied, setUidCopied] = useState(false);
  const [rulesCopied, setRulesCopied] = useState(false);

  const handleCopyRules = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(firestoreRulesText).catch(() => undefined);
    }
    setRulesCopied(true);
    setTimeout(() => setRulesCopied(false), 2500);
  };

  // Admin-only collections
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [complaintsLoading, setComplaintsLoading] = useState(false);
  const [complaintFilter, setComplaintFilter] = useState<'Semua' | ComplaintRecord['status']>('Semua');
  const [editingComplaint, setEditingComplaint] = useState<ComplaintRecord | null>(null);
  const [complaintStatusDraft, setComplaintStatusDraft] = useState<ComplaintRecord['status']>('Diproses');
  const [complaintReplyDraft, setComplaintReplyDraft] = useState('');

  const [residents, setResidents] = useState<FirestoreResident[]>([]);
  const [residentsLoading, setResidentsLoading] = useState(false);
  const [residentSearch, setResidentSearch] = useState('');

  const [adminsList, setAdminsList] = useState<AdminUserRecord[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminNama, setNewAdminNama] = useState('');

  // Article editor state
  const [articleFormOpen, setArticleFormOpen] = useState(false);
  const [editingArticleDocId, setEditingArticleDocId] = useState<string | null>(null);
  const [artJudul, setArtJudul] = useState('');
  const [artKategoriId, setArtKategoriId] = useState<number>(1);
  const [artPenulis, setArtPenulis] = useState('');
  const [artHeadline, setArtHeadline] = useState(false);
  const [artGambar, setArtGambar] = useState(IMG_BALAI);
  const [artKetGambar, setArtKetGambar] = useState('');
  const [artRingkasan, setArtRingkasan] = useState('');
  const [artIsiText, setArtIsiText] = useState('');
  const [artKutipan, setArtKutipan] = useState('');
  const [artTagText, setArtTagText] = useState('');

  // Agenda editor state
  const [agendaFormOpen, setAgendaFormOpen] = useState(false);
  const [editingAgendaDocId, setEditingAgendaDocId] = useState<string | null>(null);
  const [agdTema, setAgdTema] = useState('');
  const [agdTglMulai, setAgdTglMulai] = useState('2026-12-20');
  const [agdTglSelesai, setAgdTglSelesai] = useState('2026-12-20');
  const [agdDay, setAgdDay] = useState('20');
  const [agdMonthYear, setAgdMonthYear] = useState('Des 2026');
  const [agdTempat, setAgdTempat] = useState('');
  const [agdJam, setAgdJam] = useState('08.30 - 12.00 WIB');
  const [agdPengirim, setAgdPengirim] = useState('Sekretariat Desa');
  const [agdDeskripsi, setAgdDeskripsi] = useState('');

  // Album editor state
  const [albumFormOpen, setAlbumFormOpen] = useState(false);
  const [editingAlbumDocId, setEditingAlbumDocId] = useState<string | null>(null);
  const [albJudul, setAlbJudul] = useState('');
  const [albGambar, setAlbGambar] = useState(IMG_IRIGASI);
  const [albTanggal, setAlbTanggal] = useState('');
  const [albKeterangan, setAlbKeterangan] = useState('');
  const [albFotoJudul, setAlbFotoJudul] = useState('');
  const [albFotoKet, setAlbFotoKet] = useState('');

  // Resident editor state
  const [residentFormOpen, setResidentFormOpen] = useState(false);
  const [editingResidentDocId, setEditingResidentDocId] = useState<string | null>(null);
  const [resNoKk, setResNoKk] = useState('');
  const [resNik, setResNik] = useState('');
  const [resNama, setResNama] = useState('');
  const [resJk, setResJk] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [resTempatLahir, setResTempatLahir] = useState('Bogor');
  const [resTglLahir, setResTglLahir] = useState('');
  const [resAgama, setResAgama] = useState('Islam');
  const [resPendidikan, setResPendidikan] = useState('SLTA / Sederajat');
  const [resPekerjaan, setResPekerjaan] = useState('');
  const [resStatusNikah, setResStatusNikah] = useState('Kawin');
  const [resAlamat, setResAlamat] = useState('');
  const [resRt, setResRt] = useState('01');
  const [resRw, setResRw] = useState('01');
  const [resDusun, setResDusun] = useState('Dusun I Krajan');

  // Settings editor state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettingsData>(settings);
  const [sambutanText, setSambutanText] = useState(settings.sambutanIsi.join('\n\n'));

  useEffect(() => {
    setSettingsDraft(settings);
    setSambutanText(settings.sambutanIsi.join('\n\n'));
  }, [settings]);

  const loadComplaints = useCallback(async () => {
    if (!isAdmin) return;
    setComplaintsLoading(true);
    try {
      const list = await fetchComplaintsAdmin();
      setComplaints(list);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memuat daftar pengaduan.',
      });
    } finally {
      setComplaintsLoading(false);
    }
  }, [isAdmin]);

  const loadResidents = useCallback(async () => {
    if (!isAdmin) return;
    setResidentsLoading(true);
    try {
      const list = await fetchResidentsAdmin();
      setResidents(list);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memuat data penduduk.',
      });
    } finally {
      setResidentsLoading(false);
    }
  }, [isAdmin]);

  const loadAdmins = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const list = await fetchAdminsList();
      setAdminsList(list);
    } catch (err) {
      console.error(err);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadComplaints();
      void loadResidents();
      void loadAdmins();
    }
  }, [authReady, isAdmin, loadComplaints, loadResidents, loadAdmins]);

  const handleSeedData = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await importStarterPortalDataToFirestore();
      await refreshPortalData();
      await loadResidents();
      setNotice({
        type: 'success',
        text: 'Data awal portal (berita, agenda, galeri, penduduk, dan profil desa) berhasil disalin ke database Firestore.',
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengimpor data awal.',
      });
    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // Auth Gate Screens
  // ==========================================
  if (!authReady || adminChecking) {
    return (
      <div className="max-w-[540px] mx-auto my-8 p-7 rounded-[12px] border border-[var(--line)] bg-white text-center">
        <p className="m-0 text-[0.95rem] text-[var(--ink-soft)]">Memeriksa sesi autentikasi perangkat desa...</p>
      </div>
    );
  }

  if (!user) {
    const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
    const currentUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/?admin=1` : '/?admin=1';

    return (
      <div className="max-w-[540px] mx-auto my-6 rounded-[12px] border border-[var(--line)] bg-white overflow-hidden">
        <div className="bg-[var(--sawah-dark)] desa-bg-contour-light px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-[8px] bg-[var(--padi)] text-[var(--ink)] inline-flex items-center justify-center shrink-0">
              <DesaIcon name="lock" className="w-5 h-5" />
            </span>
            <div>
              <h1 className="m-0 font-[family-name:var(--font-serif)] text-[1.35rem] font-normal text-white leading-tight">
                Login Admin Portal Desa
              </h1>
              <p className="m-0 mt-0.5 text-[0.84rem] text-[var(--padi-soft)]">
                Panel pengelolaan konten &amp; pengaduan masyarakat
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <p className="m-0 text-[0.94rem] text-[var(--ink)] leading-relaxed">
            Masuk menggunakan akun Google resmi perangkat desa untuk menambah atau menyunting berita, agenda kegiatan, galeri proyek, data penduduk, serta menindaklanjuti laporan warga.
          </p>

          {portalNotice && (
            <div className="p-3.5 rounded-[8px] border border-[#efc496] bg-[#fff1e0] text-[0.84rem] text-[var(--ink)] space-y-2.5">
              <div className="font-semibold">Firestore Rules (web-desa-80ea4) belum dipublikasikan</div>
              <p className="m-0 text-[var(--ink-soft)] leading-relaxed">{portalNotice}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyRules}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] text-[var(--ink)] text-[0.8rem] font-semibold cursor-pointer"
                >
                  <DesaIcon name={rulesCopied ? 'check' : 'copy'} className="w-3.5 h-3.5 text-[var(--sawah)]" />
                  <span>{rulesCopied ? 'Rules Tersalin!' : 'Salin firestore.rules'}</span>
                </button>
                <a
                  href="https://console.firebase.google.com/project/web-desa-80ea4/firestore/rules"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white text-[0.8rem] font-semibold no-underline"
                >
                  <DesaIcon name="external-link" className="w-3.5 h-3.5" />
                  <span>Buka Firestore Rules</span>
                </a>
              </div>
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-[6px] border border-[var(--genteng)] bg-[#fdf1ef] text-[0.86rem] text-[var(--ink)] leading-relaxed"
            >
              <DesaIcon name="alert-circle" className="w-4 h-4 text-[var(--genteng)] shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void loginWithGoogle()}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] disabled:opacity-70 text-white font-semibold border-0 cursor-pointer transition-colors"
            >
              <DesaIcon name="shield" className="w-4 h-4" />
              <span>{signingIn ? 'Membuka jendela login Google...' : 'Masuk dengan Google'}</span>
            </button>

            {(isInIframe || authError) && (
              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[6px] border border-[var(--line)] bg-[var(--kabut)] hover:bg-[#e5ebe3] text-[var(--ink)] text-[0.88rem] font-semibold no-underline transition-colors"
              >
                <DesaIcon name="external-link" className="w-4 h-4 text-[var(--sawah)]" />
                <span>Buka Halaman di Tab Baru (jika pop-up pratinjau diblokir)</span>
              </a>
            )}
          </div>

          <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between text-[0.84rem]">
            <span className="text-[var(--ink-soft)]">Akses khusus operator &amp; admin desa</span>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="text-[var(--sawah)] font-semibold hover:underline bg-transparent border-0 p-0 cursor-pointer"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    const copyUid = () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(user.uid).catch(() => undefined);
      }
      setUidCopied(true);
      setTimeout(() => setUidCopied(false), 2000);
    };

    return (
      <div className="max-w-[580px] mx-auto my-6 rounded-[12px] border border-[var(--line)] bg-white p-6 space-y-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-[8px] bg-[#fdf1ef] text-[var(--genteng)] inline-flex items-center justify-center shrink-0">
            <DesaIcon name="alert-circle" className="w-5 h-5" />
          </span>
          <div>
            <h1 className="m-0 font-[family-name:var(--font-serif)] text-[1.35rem] font-normal text-[var(--ink)]">
              Akses Admin Belum Diaktifkan
            </h1>
            <p className="m-0 mt-1 text-[0.92rem] text-[var(--ink-soft)]">
              Anda masuk sebagai <strong className="text-[var(--ink)]">{user.email}</strong>, namun akun ini belum terdaftar di daftar Admin Desa.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-[8px] bg-[var(--kabut)] border border-[var(--line)] text-[0.86rem] space-y-2">
          <div className="font-semibold text-[var(--ink)]">UID Akun Anda (kirimkan ke Admin Utama):</div>
          <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-[6px] border border-[var(--line)]">
            <code className="font-mono text-[0.82rem] text-[var(--ink)] break-all">{user.uid}</code>
            <button
              type="button"
              onClick={copyUid}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-[var(--kabut)] border border-[var(--line)] text-[0.78rem] font-semibold cursor-pointer shrink-0"
            >
              <DesaIcon name={uidCopied ? 'check' : 'copy'} className="w-3.5 h-3.5 text-[var(--sawah)]" />
              <span>{uidCopied ? 'Tersalin' : 'Salin'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void logoutAdmin()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[6px] bg-[var(--genteng)] hover:bg-[#a73120] text-white font-semibold border-0 cursor-pointer transition-colors"
          >
            <DesaIcon name="log-out" className="w-4 h-4" />
            <span>Keluar Akun</span>
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)] font-semibold cursor-pointer"
          >
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // Article Handlers
  // ==========================================
  const openNewArticleForm = () => {
    setEditingArticleDocId(null);
    setArtJudul('');
    setArtKategoriId(1);
    setArtPenulis(user.displayName || 'Sekretariat Desa');
    setArtHeadline(false);
    setArtGambar(IMG_BALAI);
    setArtKetGambar('');
    setArtRingkasan('');
    setArtIsiText('');
    setArtKutipan('');
    setArtTagText('');
    setArticleFormOpen(true);
    setNotice(null);
  };

  const openEditArticleForm = (art: FirestoreArticle) => {
    if (art.docId.startsWith('static-')) {
      setNotice({
        type: 'error',
        text: 'Artikel ini masih data contoh bawaan. Klik tombol "Impor Data Awal ke Database" di atas agar bisa diedit & disimpan ke Firestore.',
      });
      return;
    }
    setEditingArticleDocId(art.docId);
    setArtJudul(art.judul);
    setArtKategoriId(art.kategoriId);
    setArtPenulis(art.penulis);
    setArtHeadline(art.headline);
    setArtGambar(art.gambar || IMG_BALAI);
    setArtKetGambar(art.keteranganGambar);
    setArtRingkasan(art.ringkasan);
    setArtIsiText(art.isi.join('\n\n'));
    setArtKutipan(art.kutipan || '');
    setArtTagText(art.tag.join(', '));
    setArticleFormOpen(true);
    setNotice(null);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (artJudul.trim().length < 3 || artRingkasan.trim().length < 5 || !artIsiText.trim()) {
      setNotice({ type: 'error', text: 'Mohon lengkapi Judul, Ringkasan, dan Isi berita.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const katObj = KATEGORI_LIST.find((k) => k.id === artKategoriId) || KATEGORI_LIST[0];
      const existing = editingArticleDocId
        ? articles.find((a) => a.docId === editingArticleDocId)
        : undefined;
      const now = todayIndo();
      await saveArticleToFirestore(
        {
          kategoriId: katObj.id,
          kategori: katObj.nama,
          judul: artJudul.trim(),
          slug: slugifyText(artJudul, 'berita'),
          headline: artHeadline,
          penulis: artPenulis.trim() || 'Sekretariat Desa',
          hari: existing?.hari || now.hari,
          tanggal: existing?.tanggal || now.tanggal,
          jam: existing?.jam || now.jam,
          dibaca: existing?.dibaca ?? 1,
          gambar: artGambar.trim() || IMG_BALAI,
          keteranganGambar: artKetGambar.trim(),
          ringkasan: artRingkasan.trim(),
          isi: artIsiText
            .split(/\n\s*\n/)
            .map((p) => p.trim())
            .filter(Boolean),
          kutipan: artKutipan.trim() || undefined,
          tag: artTagText
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        },
        editingArticleDocId || undefined
      );
      await refreshPortalData();
      setArticleFormOpen(false);
      setNotice({ type: 'success', text: 'Artikel berhasil disimpan ke database.' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan artikel.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteArticle = async (art: FirestoreArticle) => {
    if (art.docId.startsWith('static-')) {
      setNotice({
        type: 'error',
        text: 'Impor data awal terlebih dahulu sebelum menghapus item contoh.',
      });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await deleteArticleFromFirestore(art.docId);
      await refreshPortalData();
      setNotice({ type: 'success', text: `Artikel "${art.judul}" dihapus.` });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus artikel.',
      });
    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // Agenda Handlers
  // ==========================================
  const openNewAgendaForm = () => {
    setEditingAgendaDocId(null);
    setAgdTema('');
    setAgdTglMulai('2026-12-20');
    setAgdTglSelesai('2026-12-20');
    setAgdDay('20');
    setAgdMonthYear('Des 2026');
    setAgdTempat('');
    setAgdJam('08.30 - 12.00 WIB');
    setAgdPengirim('Sekretariat Desa');
    setAgdDeskripsi('');
    setAgendaFormOpen(true);
    setNotice(null);
  };

  const openEditAgendaForm = (ag: FirestoreAgenda) => {
    if (ag.docId.startsWith('static-')) {
      setNotice({
        type: 'error',
        text: 'Impor data awal terlebih dahulu agar agenda ini bisa diedit di database.',
      });
      return;
    }
    setEditingAgendaDocId(ag.docId);
    setAgdTema(ag.tema);
    setAgdTglMulai(ag.tglMulai);
    setAgdTglSelesai(ag.tglSelesai);
    setAgdDay(ag.day);
    setAgdMonthYear(ag.monthYear);
    setAgdTempat(ag.tempat);
    setAgdJam(ag.jam);
    setAgdPengirim(ag.pengirim);
    setAgdDeskripsi(ag.deskripsi);
    setAgendaFormOpen(true);
    setNotice(null);
  };

  const handleSaveAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (agdTema.trim().length < 3 || agdTempat.trim().length < 2 || agdDeskripsi.trim().length < 5) {
      setNotice({ type: 'error', text: 'Mohon lengkapi Tema, Tempat, dan Deskripsi agenda.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await saveAgendaToFirestore(
        {
          tema: agdTema.trim(),
          slug: slugifyText(agdTema, 'agenda'),
          tglMulai: agdTglMulai.trim(),
          tglSelesai: agdTglSelesai.trim(),
          day: agdDay.trim() || '01',
          monthYear: agdMonthYear.trim() || 'Des 2026',
          tempat: agdTempat.trim(),
          jam: agdJam.trim(),
          pengirim: agdPengirim.trim() || 'Sekretariat Desa',
          deskripsi: agdDeskripsi.trim(),
        },
        editingAgendaDocId || undefined
      );
      await refreshPortalData();
      setAgendaFormOpen(false);
      setNotice({ type: 'success', text: 'Agenda kegiatan berhasil disimpan.' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan agenda.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAgenda = async (ag: FirestoreAgenda) => {
    if (ag.docId.startsWith('static-')) return;
    setBusy(true);
    try {
      await deleteAgendaFromFirestore(ag.docId);
      await refreshPortalData();
      setNotice({ type: 'success', text: 'Agenda berhasil dihapus.' });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus agenda.' });
    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // Album Handlers
  // ==========================================
  const openNewAlbumForm = () => {
    setEditingAlbumDocId(null);
    setAlbJudul('');
    setAlbGambar(IMG_IRIGASI);
    setAlbTanggal(todayIndo().tanggal);
    setAlbKeterangan('');
    setAlbFotoJudul('');
    setAlbFotoKet('');
    setAlbumFormOpen(true);
    setNotice(null);
  };

  const openEditAlbumForm = (alb: FirestoreAlbum) => {
    if (alb.docId.startsWith('static-')) {
      setNotice({
        type: 'error',
        text: 'Impor data awal terlebih dahulu agar album ini bisa diedit di database.',
      });
      return;
    }
    setEditingAlbumDocId(alb.docId);
    setAlbJudul(alb.judul);
    setAlbGambar(alb.gambar || IMG_IRIGASI);
    setAlbTanggal(alb.tanggal);
    setAlbKeterangan(alb.keterangan);
    setAlbFotoJudul(alb.fotos[0]?.judul || alb.judul);
    setAlbFotoKet(alb.fotos[0]?.keterangan || alb.keterangan);
    setAlbumFormOpen(true);
    setNotice(null);
  };

  const handleSaveAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (albJudul.trim().length < 3 || albKeterangan.trim().length < 3) {
      setNotice({ type: 'error', text: 'Mohon lengkapi Judul dan Keterangan album.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const existing = editingAlbumDocId ? albums.find((a) => a.docId === editingAlbumDocId) : undefined;
      const mainImg = albGambar.trim() || IMG_IRIGASI;
      const existingFotos = existing?.fotos ? [...existing.fotos] : [];
      if (existingFotos.length > 0) {
        existingFotos[0] = {
          ...existingFotos[0],
          judul: albFotoJudul.trim() || albJudul.trim(),
          keterangan: albFotoKet.trim() || albKeterangan.trim(),
          gambar: mainImg,
        };
      } else {
        existingFotos.push({
          id: 1,
          judul: albFotoJudul.trim() || albJudul.trim(),
          keterangan: albFotoKet.trim() || albKeterangan.trim(),
          gambar: mainImg,
        });
      }

      await saveAlbumToFirestore(
        {
          judul: albJudul.trim(),
          slug: slugifyText(albJudul, 'album'),
          gambar: mainImg,
          tanggal: albTanggal.trim() || todayIndo().tanggal,
          hits: existing?.hits ?? 1,
          keterangan: albKeterangan.trim(),
          fotos: existingFotos,
        },
        editingAlbumDocId || undefined
      );
      await refreshPortalData();
      setAlbumFormOpen(false);
      setNotice({ type: 'success', text: 'Album proyek desa berhasil disimpan.' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan album.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAlbum = async (alb: FirestoreAlbum) => {
    if (alb.docId.startsWith('static-')) return;
    setBusy(true);
    try {
      await deleteAlbumFromFirestore(alb.docId);
      await refreshPortalData();
      setNotice({ type: 'success', text: 'Album berhasil dihapus.' });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus album.' });
    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // Complaint Moderation Handlers
  // ==========================================
  const handleSaveComplaintUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingComplaint) return;
    setBusy(true);
    setNotice(null);
    try {
      await updateComplaintAdmin(editingComplaint.docId, complaintStatusDraft, complaintReplyDraft);
      await loadComplaints();
      setEditingComplaint(null);
      setNotice({
        type: 'success',
        text: `Status pengaduan ${editingComplaint.tiket} diperbarui menjadi "${complaintStatusDraft}".`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memperbarui status pengaduan.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteComplaint = async (cmp: ComplaintRecord) => {
    setBusy(true);
    try {
      await deleteComplaintAdmin(cmp.docId);
      await loadComplaints();
      setNotice({ type: 'success', text: `Pengaduan ${cmp.tiket} dihapus.` });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus pengaduan.' });
    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // Resident Handlers
  // ==========================================
  const openNewResidentForm = () => {
    setEditingResidentDocId(null);
    setResNoKk('');
    setResNik('');
    setResNama('');
    setResJk('Laki-laki');
    setResTempatLahir('Bogor');
    setResTglLahir('');
    setResAgama('Islam');
    setResPendidikan('SLTA / Sederajat');
    setResPekerjaan('');
    setResStatusNikah('Kawin');
    setResAlamat('');
    setResRt('01');
    setResRw('01');
    setResDusun('Dusun I Krajan');
    setResidentFormOpen(true);
    setNotice(null);
  };

  const openEditResidentForm = (r: FirestoreResident) => {
    setEditingResidentDocId(r.docId);
    setResNoKk(r.noKk);
    setResNik(r.nik);
    setResNama(r.nama);
    setResJk(r.jk);
    setResTempatLahir(r.tempatLahir);
    setResTglLahir(r.tglLahir);
    setResAgama(r.agama);
    setResPendidikan(r.pendidikan);
    setResPekerjaan(r.pekerjaan);
    setResStatusNikah(r.statusNikah);
    setResAlamat(r.alamat);
    setResRt(r.rt);
    setResRw(r.rw);
    setResDusun(r.dusun);
    setResidentFormOpen(true);
    setNotice(null);
  };

  const handleSaveResident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[0-9]{16}$/.test(resNik.trim()) || !/^[0-9]{16}$/.test(resNoKk.trim())) {
      setNotice({ type: 'error', text: 'NIK dan Nomor KK masing-masing harus terdiri dari 16 digit angka.' });
      return;
    }
    if (!resNama.trim() || !resTglLahir.trim() || !resPekerjaan.trim() || !resAlamat.trim()) {
      setNotice({ type: 'error', text: 'Mohon lengkapi nama, tanggal lahir, pekerjaan, dan alamat warga.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await saveResidentAdmin(
        {
          noKk: resNoKk.trim(),
          nik: resNik.trim(),
          nama: resNama.trim(),
          jk: resJk,
          tempatLahir: resTempatLahir.trim() || 'Bogor',
          tglLahir: resTglLahir.trim(),
          agama: resAgama.trim() || 'Islam',
          pendidikan: resPendidikan.trim() || 'SLTA / Sederajat',
          pekerjaan: resPekerjaan.trim(),
          statusNikah: resStatusNikah.trim() || 'Kawin',
          alamat: resAlamat.trim(),
          rt: resRt.trim() || '01',
          rw: resRw.trim() || '01',
          dusun: resDusun.trim() || 'Dusun I Krajan',
        },
        editingResidentDocId || undefined
      );
      await loadResidents();
      setResidentFormOpen(false);
      setNotice({ type: 'success', text: 'Data penduduk berhasil disimpan ke database.' });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan data penduduk.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteResident = async (r: FirestoreResident) => {
    setBusy(true);
    try {
      await deleteResidentAdmin(r.docId);
      await loadResidents();
      setNotice({ type: 'success', text: `Data warga "${r.nama}" dihapus.` });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus data warga.' });
    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // Settings & Admin Management Handlers
  // ==========================================
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const paragraphs = sambutanText
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      await saveSiteSettingsAdmin({
        ...settingsDraft,
        sambutanIsi: paragraphs.length > 0 ? paragraphs : settingsDraft.sambutanIsi,
      });
      await refreshPortalData();
      setNotice({ type: 'success', text: 'Identitas desa dan sambutan Kepala Desa berhasil diperbarui.' });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.' });
    } finally {
      setBusy(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim() || !newAdminNama.trim()) {
      setNotice({ type: 'error', text: 'Lengkapi UID, Email, dan Nama admin baru.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await addAdminRecord(newAdminUid, newAdminEmail, newAdminNama);
      await loadAdmins();
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminNama('');
      setNotice({ type: 'success', text: 'Admin baru berhasil ditambahkan.' });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menambahkan admin.' });
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    setBusy(true);
    try {
      await removeAdminRecord(uid);
      await loadAdmins();
      setNotice({ type: 'success', text: 'Akses admin dicabut.' });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Gagal mencabut akses admin.' });
    } finally {
      setBusy(false);
    }
  };

  const needsInitialSeed =
    !hasFirestoreArticles || !hasFirestoreAgendas || !hasFirestoreAlbums || !hasFirestoreSettings;

  const filteredComplaints =
    complaintFilter === 'Semua'
      ? complaints
      : complaints.filter((c) => c.status === complaintFilter);

  const filteredResidents = residentSearch.trim()
    ? residents.filter(
        (r) =>
          r.nama.toLowerCase().includes(residentSearch.toLowerCase()) ||
          r.nik.includes(residentSearch.trim()) ||
          r.noKk.includes(residentSearch.trim()) ||
          r.alamat.toLowerCase().includes(residentSearch.toLowerCase())
      )
    : residents;

  return (
    <div className="space-y-6">
      {/* Top Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--line)]">
        <div>
          <span className="block text-[0.8rem] font-semibold text-[var(--sawah)] mb-0.5">
            Dashboard Pengelola Portal · {user.email}
          </span>
          <h1 className="m-0 font-[family-name:var(--font-serif)] text-[1.65rem] font-normal text-[var(--ink)]">
            Admin Desa {settings.nama}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] text-[0.86rem] font-semibold text-[var(--ink)] cursor-pointer whitespace-nowrap shrink-0"
          >
            <DesaIcon name="arrow-left" className="w-4 h-4" />
            <span>Lihat Portal</span>
          </button>
          <button
            type="button"
            onClick={() => void logoutAdmin()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] border border-[var(--genteng)]/35 bg-[#fdf1ef] hover:bg-[var(--genteng)] hover:text-white text-[0.86rem] font-semibold text-[var(--genteng)] cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            <DesaIcon name="log-out" className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Firestore Rules Setup Notice */}
      {portalNotice && (
        <div
          role="alert"
          className="p-4 rounded-[10px] border border-[var(--genteng)] bg-[#fdf1ef] flex flex-wrap items-center justify-between gap-4"
        >
          <div className="min-w-0 flex-1">
            <strong className="block text-[0.94rem] text-[var(--ink)]">
              Perlu Publikasikan Aturan Keamanan Firestore
            </strong>
            <p className="m-0 mt-0.5 text-[0.86rem] text-[var(--ink-soft)]">{portalNotice}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyRules}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] text-[var(--ink)] text-[0.84rem] font-semibold cursor-pointer whitespace-nowrap"
            >
              <DesaIcon name={rulesCopied ? 'check' : 'copy'} className="w-4 h-4 text-[var(--sawah)]" />
              <span>{rulesCopied ? 'Rules Tersalin!' : 'Salin firestore.rules'}</span>
            </button>
            <a
              href="https://console.firebase.google.com/project/web-desa-80ea4/firestore/rules"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[var(--genteng)] hover:bg-[#a73120] text-white text-[0.84rem] font-semibold no-underline whitespace-nowrap"
            >
              <DesaIcon name="external-link" className="w-4 h-4" />
              <span>Buka Firestore Rules</span>
            </a>
          </div>
        </div>
      )}

      {/* Starter Data Import Prompt */}
      {needsInitialSeed && (
        <div className="p-4 rounded-[10px] border border-[#efc496] bg-[#fff1e0] flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <strong className="block text-[0.94rem] text-[var(--ink)]">
              Database Firestore Siap Digunakan
            </strong>
            <p className="m-0 mt-0.5 text-[0.86rem] text-[var(--ink-soft)]">
              Sebagian data masih menggunakan pratinjau bawaan. Impor data awal sekali klik agar seluruh artikel, agenda, album, data penduduk, dan profil desa tersimpan di Firestore dan bisa diedit langsung.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSeedData()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white text-[0.86rem] font-semibold border-0 cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <DesaIcon name="refresh" className="w-4 h-4" />
            <span>{busy ? 'Mengimpor...' : 'Impor Data Awal ke Database'}</span>
          </button>
        </div>
      )}

      {/* Feedback Alert */}
      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`flex items-start justify-between gap-3 p-4 rounded-[8px] border text-[0.9rem] ${
            notice.type === 'success'
              ? 'bg-[var(--kabut)] border-[var(--sawah)] text-[var(--ink)]'
              : 'bg-[#fdf1ef] border-[var(--genteng)] text-[var(--ink)]'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Tutup pemberitahuan"
            className="bg-transparent border-0 p-1 cursor-pointer text-[var(--ink-soft)] hover:text-[var(--ink)]"
          >
            <DesaIcon name="close" className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-[8px] bg-[var(--kabut)] border border-[var(--line)]" role="tablist">
        {(
          [
            { id: 'berita', label: `Berita (${articles.length})` },
            { id: 'pengaduan', label: `Pengaduan (${complaints.length})` },
            { id: 'agenda', label: `Agenda (${agendas.length})` },
            { id: 'galeri', label: `Galeri (${albums.length})` },
            { id: 'penduduk', label: `Penduduk (${residents.length})` },
            { id: 'pengaturan', label: 'Pengaturan & Admin' },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTab(tab.id);
                setNotice(null);
              }}
              className={`px-3.5 py-2 rounded-[6px] text-[0.86rem] font-semibold border-0 cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                active
                  ? 'bg-white text-[var(--sawah)] shadow-sm'
                  : 'bg-transparent text-[var(--ink-soft)] hover:text-[var(--ink)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ==================================================
          TAB 1: BERITA & PENGUMUMAN
         ================================================== */}
      {activeTab === 'berita' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.28rem] font-normal text-[var(--ink)]">
              Kelola Berita &amp; Pengumuman
            </h2>
            <button
              type="button"
              onClick={openNewArticleForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white text-[0.88rem] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0"
            >
              <DesaIcon name="plus" className="w-4 h-4" />
              <span>Tulis Berita Baru</span>
            </button>
          </div>

          {articleFormOpen && (
            <form
              onSubmit={(e) => void handleSaveArticle(e)}
              className="p-5 rounded-[10px] border border-[var(--line)] bg-[var(--kabut)]/50 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                <h3 className="m-0 font-[family-name:var(--font-serif)] text-[1.12rem] font-normal">
                  {editingArticleDocId ? 'Sunting Berita' : 'Tambah Berita Baru'}
                </h3>
                <button
                  type="button"
                  onClick={() => setArticleFormOpen(false)}
                  className="text-[0.84rem] font-semibold text-[var(--ink-soft)] bg-transparent border-0 cursor-pointer"
                >
                  Batal
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cms-art-judul" className="block mb-1 text-[0.84rem] font-semibold">
                    Judul Berita <span className="text-[var(--genteng)]">*</span>
                  </label>
                  <input
                    id="cms-art-judul"
                    type="text"
                    value={artJudul}
                    onChange={(e) => setArtJudul(e.target.value)}
                    placeholder="Judul berita atau pengumuman"
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cms-art-kat" className="block mb-1 text-[0.84rem] font-semibold">
                      Kategori
                    </label>
                    <select
                      id="cms-art-kat"
                      value={artKategoriId}
                      onChange={(e) => setArtKategoriId(Number(e.target.value))}
                      className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                    >
                      {KATEGORI_LIST.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cms-art-penulis" className="block mb-1 text-[0.84rem] font-semibold">
                      Penulis
                    </label>
                    <input
                      id="cms-art-penulis"
                      type="text"
                      value={artPenulis}
                      onChange={(e) => setArtPenulis(e.target.value)}
                      className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cms-art-gambar" className="block mb-1 text-[0.84rem] font-semibold">
                    Foto Utama (Pilih Preset atau URL)
                  </label>
                  <div className="flex gap-2">
                    <select
                      aria-label="Pilih foto bawaan"
                      value={IMAGE_PRESETS.some((p) => p.url === artGambar) ? artGambar : ''}
                      onChange={(e) => e.target.value && setArtGambar(e.target.value)}
                      className="w-[170px] h-[40px] px-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[0.84rem]"
                    >
                      <option value="">-- Preset Foto --</option>
                      {IMAGE_PRESETS.map((p) => (
                        <option key={p.label} value={p.url}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                    <input
                      id="cms-art-gambar"
                      type="text"
                      value={artGambar}
                      onChange={(e) => setArtGambar(e.target.value)}
                      placeholder="URL gambar"
                      className="flex-1 min-w-0 h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="cms-art-ketimg" className="block mb-1 text-[0.84rem] font-semibold">
                    Keterangan Foto
                  </label>
                  <input
                    id="cms-art-ketimg"
                    type="text"
                    value={artKetGambar}
                    onChange={(e) => setArtKetGambar(e.target.value)}
                    placeholder="Deskripsi singkat foto"
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cms-art-ringkasan" className="block mb-1 text-[0.84rem] font-semibold">
                  Ringkasan Berita <span className="text-[var(--genteng)]">*</span>
                </label>
                <textarea
                  id="cms-art-ringkasan"
                  rows={2}
                  value={artRingkasan}
                  onChange={(e) => setArtRingkasan(e.target.value)}
                  placeholder="Ringkasan singkat 1–2 kalimat..."
                  className="w-full px-3 py-2 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  required
                />
              </div>

              <div>
                <label htmlFor="cms-art-isi" className="block mb-1 text-[0.84rem] font-semibold">
                  Isi Lengkap Berita (pisahkan paragraf dengan baris kosong) <span className="text-[var(--genteng)]">*</span>
                </label>
                <textarea
                  id="cms-art-isi"
                  rows={5}
                  value={artIsiText}
                  onChange={(e) => setArtIsiText(e.target.value)}
                  placeholder="Tulis isi artikel di sini..."
                  className="w-full px-3 py-2 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cms-art-kutipan" className="block mb-1 text-[0.84rem] font-semibold">
                    Kutipan Sorotan (opsional)
                  </label>
                  <input
                    id="cms-art-kutipan"
                    type="text"
                    value={artKutipan}
                    onChange={(e) => setArtKutipan(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  />
                </div>
                <div>
                  <label htmlFor="cms-art-tag" className="block mb-1 text-[0.84rem] font-semibold">
                    Topik / Tag (pisahkan koma)
                  </label>
                  <input
                    id="cms-art-tag"
                    type="text"
                    value={artTagText}
                    onChange={(e) => setArtTagText(e.target.value)}
                    placeholder="Misal: Pembangunan, Gotong Royong"
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-[0.88rem] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={artHeadline}
                  onChange={(e) => setArtHeadline(e.target.checked)}
                />
                <span>Tampilkan di Slider Berita Utama (Headline Beranda)</span>
              </label>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white font-semibold border-0 cursor-pointer disabled:opacity-60"
                >
                  {busy ? 'Menyimpan...' : 'Simpan Berita'}
                </button>
                <button
                  type="button"
                  onClick={() => setArticleFormOpen(false)}
                  className="px-4 py-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)] font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          <div className="border border-[var(--line)] rounded-[10px] bg-white overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-[0.88rem]">
              <thead>
                <tr className="bg-[var(--kabut)] border-b border-[var(--line)] text-left text-[var(--sawah-deep)]">
                  <th className="p-3 font-semibold">Judul Berita</th>
                  <th className="p-3 font-semibold">Kategori</th>
                  <th className="p-3 font-semibold">Tanggal</th>
                  <th className="p-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {articles.map((art) => (
                  <tr key={art.docId} className="hover:bg-[var(--kabut)]/40">
                    <td className="p-3">
                      <div className="font-semibold text-[var(--ink)]">{art.judul}</div>
                      <div className="text-[0.78rem] text-[var(--ink-soft)] mt-0.5">
                        {art.penulis}
                        {art.headline ? ' · Headline Beranda' : ''}
                      </div>
                    </td>
                    <td className="p-3 text-[var(--ink-soft)] whitespace-nowrap">{art.kategori}</td>
                    <td className="p-3 text-[var(--ink-soft)] whitespace-nowrap tabular-nums">{art.tanggal}</td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditArticleForm(art)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] text-[0.8rem] font-semibold cursor-pointer"
                        >
                          <DesaIcon name="edit" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                          <span>Edit</span>
                        </button>
                        {!art.docId.startsWith('static-') && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleDeleteArticle(art)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[var(--genteng)]/30 bg-[#fdf1ef] hover:bg-[var(--genteng)] hover:text-white text-[0.8rem] font-semibold text-[var(--genteng)] cursor-pointer"
                          >
                            <DesaIcon name="trash" className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ==================================================
          TAB 2: PENGADUAN MASYARAKAT
         ================================================== */}
      {activeTab === 'pengaduan' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.28rem] font-normal text-[var(--ink)]">
              Kotak Masuk Pengaduan Masyarakat
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {(['Semua', 'Diterima', 'Diproses', 'Selesai'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setComplaintFilter(st)}
                  className={`px-3 py-1.5 rounded-[6px] border text-[0.82rem] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    complaintFilter === st
                      ? 'bg-[var(--sawah)] border-[var(--sawah)] text-white'
                      : 'bg-white border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  {st}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void loadComplaints()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[var(--line)] bg-white text-[0.82rem] font-semibold cursor-pointer"
              >
                <DesaIcon name="refresh" className="w-3.5 h-3.5" />
                <span>Muat Ulang</span>
              </button>
            </div>
          </div>

          {editingComplaint && (
            <form
              onSubmit={(e) => void handleSaveComplaintUpdate(e)}
              className="p-5 rounded-[10px] border border-[#efc496] bg-[#fff1e0] space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <strong className="text-[0.95rem] text-[var(--ink)] tabular-nums">
                  Tindak Lanjut Tiket {editingComplaint.tiket} — {editingComplaint.nama}
                </strong>
                <button
                  type="button"
                  onClick={() => setEditingComplaint(null)}
                  className="text-[0.82rem] font-semibold text-[var(--ink-soft)] bg-transparent border-0 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
              <p className="m-0 text-[0.88rem] text-[var(--ink)] bg-white p-3 rounded-[6px] border border-[#f2c89b]">
                &ldquo;{editingComplaint.isi}&rdquo;
              </p>
              <div className="grid grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)] gap-3">
                <div>
                  <label htmlFor="cmp-status" className="block mb-1 text-[0.82rem] font-semibold">
                    Status Penanganan
                  </label>
                  <select
                    id="cmp-status"
                    value={complaintStatusDraft}
                    onChange={(e) =>
                      setComplaintStatusDraft(e.target.value as ComplaintRecord['status'])
                    }
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                  >
                    <option value="Diterima">Diterima</option>
                    <option value="Diproses">Diproses</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cmp-reply" className="block mb-1 text-[0.82rem] font-semibold">
                    Catatan / Tindak Lanjut Perangkat Desa
                  </label>
                  <input
                    id="cmp-reply"
                    type="text"
                    value={complaintReplyDraft}
                    onChange={(e) => setComplaintReplyDraft(e.target.value)}
                    placeholder="Contoh: Tim teknis telah meninjau lokasi saluran air..."
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white text-[0.86rem] font-semibold border-0 cursor-pointer"
              >
                {busy ? 'Menyimpan...' : 'Simpan Tindak Lanjut'}
              </button>
            </form>
          )}

          {complaintsLoading ? (
            <div className="p-6 rounded-[10px] border border-[var(--line)] bg-white text-[0.9rem] text-[var(--ink-soft)]">
              Memuat pengaduan masyarakat dari database...
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="p-7 rounded-[10px] border border-[var(--line)] bg-white text-center space-y-2">
              <p className="m-0 font-semibold text-[var(--ink)]">Belum ada pengaduan pada filter ini</p>
              <p className="m-0 text-[0.86rem] text-[var(--ink-soft)]">
                Setiap laporan warga yang dikirim melalui Form Pengaduan Masyarakat di bilah samping akan masuk langsung ke sini.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredComplaints.map((cmp) => (
                <article
                  key={cmp.docId}
                  className="p-4 rounded-[10px] border border-[var(--line)] bg-white flex flex-col gap-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-[0.84rem]">
                      <strong className="font-mono text-[var(--sawah)] tabular-nums">{cmp.tiket}</strong>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[var(--ink)]">{cmp.nama}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[var(--ink-soft)] tabular-nums">{cmp.telepon}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[var(--ink-soft)]">{cmp.kategori}</span>
                    </div>
                    <span
                      className={`text-[0.8rem] font-bold px-2.5 py-0.5 rounded-[4px] border ${
                        cmp.status === 'Selesai'
                          ? 'bg-[var(--kabut)] border-[var(--sawah)]/40 text-[var(--sawah-dark)]'
                          : cmp.status === 'Diproses'
                            ? 'bg-[var(--padi-soft)] border-[var(--padi)] text-[var(--ink)]'
                            : 'bg-[#fff1e0] border-[#efc496] text-[var(--ink)]'
                      }`}
                    >
                      Status: {cmp.status}
                    </span>
                  </div>

                  <p className="m-0 text-[0.92rem] text-[var(--ink)] leading-relaxed">{cmp.isi}</p>

                  {cmp.tanggapanAdmin && (
                    <div className="p-2.5 rounded-[6px] bg-[var(--kabut)] border border-[var(--line)] text-[0.84rem] text-[var(--ink)]">
                      <strong>Tindak lanjut:</strong> {cmp.tanggapanAdmin}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[0.8rem] text-[var(--ink-soft)]">
                    <span>
                      {cmp.lokasi ? `Lokasi: ${cmp.lokasi} · ` : ''}
                      {cmp.tanggal}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingComplaint(cmp);
                          setComplaintStatusDraft(cmp.status);
                          setComplaintReplyDraft(cmp.tanggapanAdmin || '');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] text-[0.8rem] font-semibold text-[var(--ink)] cursor-pointer"
                      >
                        <DesaIcon name="edit" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                        <span>Tindak Lanjuti</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDeleteComplaint(cmp)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[var(--genteng)]/30 bg-[#fdf1ef] hover:bg-[var(--genteng)] hover:text-white text-[0.8rem] font-semibold text-[var(--genteng)] cursor-pointer"
                      >
                        <DesaIcon name="trash" className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ==================================================
          TAB 3: AGENDA WARGA
         ================================================== */}
      {activeTab === 'agenda' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.28rem] font-normal text-[var(--ink)]">
              Kelola Agenda Kegiatan Desa
            </h2>
            <button
              type="button"
              onClick={openNewAgendaForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white text-[0.88rem] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0"
            >
              <DesaIcon name="plus" className="w-4 h-4" />
              <span>Tambah Agenda</span>
            </button>
          </div>

          {agendaFormOpen && (
            <form
              onSubmit={(e) => void handleSaveAgenda(e)}
              className="p-5 rounded-[10px] border border-[var(--line)] bg-[var(--kabut)]/50 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cms-agd-tema" className="block mb-1 text-[0.84rem] font-semibold">
                    Tema / Nama Kegiatan <span className="text-[var(--genteng)]">*</span>
                  </label>
                  <input
                    id="cms-agd-tema"
                    type="text"
                    value={agdTema}
                    onChange={(e) => setAgdTema(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="cms-agd-tempat" className="block mb-1 text-[0.84rem] font-semibold">
                    Tempat Pelaksanaan <span className="text-[var(--genteng)]">*</span>
                  </label>
                  <input
                    id="cms-agd-tempat"
                    type="text"
                    value={agdTempat}
                    onChange={(e) => setAgdTempat(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="cms-agd-mulai" className="block mb-1 text-[0.84rem] font-semibold">
                    Tgl Mulai
                  </label>
                  <input
                    id="cms-agd-mulai"
                    type="date"
                    value={agdTglMulai}
                    onChange={(e) => setAgdTglMulai(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                  />
                </div>
                <div>
                  <label htmlFor="cms-agd-selesai" className="block mb-1 text-[0.84rem] font-semibold">
                    Tgl Selesai
                  </label>
                  <input
                    id="cms-agd-selesai"
                    type="date"
                    value={agdTglSelesai}
                    onChange={(e) => setAgdTglSelesai(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                  />
                </div>
                <div>
                  <label htmlFor="cms-agd-day" className="block mb-1 text-[0.84rem] font-semibold">
                    Tgl Kotak (Angka)
                  </label>
                  <input
                    id="cms-agd-day"
                    type="text"
                    value={agdDay}
                    onChange={(e) => setAgdDay(e.target.value)}
                    placeholder="20"
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                  />
                </div>
                <div>
                  <label htmlFor="cms-agd-my" className="block mb-1 text-[0.84rem] font-semibold">
                    Bulan &amp; Tahun
                  </label>
                  <input
                    id="cms-agd-my"
                    type="text"
                    value={agdMonthYear}
                    onChange={(e) => setAgdMonthYear(e.target.value)}
                    placeholder="Des 2026"
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cms-agd-jam" className="block mb-1 text-[0.84rem] font-semibold">
                    Pukul (kosongkan jika fleksibel)
                  </label>
                  <input
                    id="cms-agd-jam"
                    type="text"
                    value={agdJam}
                    onChange={(e) => setAgdJam(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  />
                </div>
                <div>
                  <label htmlFor="cms-agd-pengirim" className="block mb-1 text-[0.84rem] font-semibold">
                    Penyelenggara
                  </label>
                  <input
                    id="cms-agd-pengirim"
                    type="text"
                    value={agdPengirim}
                    onChange={(e) => setAgdPengirim(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cms-agd-desk" className="block mb-1 text-[0.84rem] font-semibold">
                  Deskripsi Kegiatan <span className="text-[var(--genteng)]">*</span>
                </label>
                <textarea
                  id="cms-agd-desk"
                  rows={3}
                  value={agdDeskripsi}
                  onChange={(e) => setAgdDeskripsi(e.target.value)}
                  className="w-full px-3 py-2 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  required
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white font-semibold border-0 cursor-pointer"
                >
                  {busy ? 'Menyimpan...' : 'Simpan Agenda'}
                </button>
                <button
                  type="button"
                  onClick={() => setAgendaFormOpen(false)}
                  className="px-4 py-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)] font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {agendas.map((ag) => (
              <div
                key={ag.docId}
                className="p-4 rounded-[10px] border border-[var(--line)] bg-white flex flex-wrap items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-[var(--ink)]">{ag.tema}</div>
                  <div className="text-[0.82rem] text-[var(--ink-soft)] mt-0.5 tabular-nums">
                    {ag.day} {ag.monthYear} · {ag.tempat}
                    {ag.jam ? ` · ${ag.jam}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditAgendaForm(ag)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] text-[0.8rem] font-semibold cursor-pointer"
                  >
                    <DesaIcon name="edit" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                    <span>Edit</span>
                  </button>
                  {!ag.docId.startsWith('static-') && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDeleteAgenda(ag)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[var(--genteng)]/30 bg-[#fdf1ef] hover:bg-[var(--genteng)] hover:text-white text-[0.8rem] font-semibold text-[var(--genteng)] cursor-pointer"
                    >
                      <DesaIcon name="trash" className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ==================================================
          TAB 4: GALERI & PROYEK
         ================================================== */}
      {activeTab === 'galeri' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.28rem] font-normal text-[var(--ink)]">
              Kelola Galeri &amp; Proyek Desa
            </h2>
            <button
              type="button"
              onClick={openNewAlbumForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white text-[0.88rem] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0"
            >
              <DesaIcon name="plus" className="w-4 h-4" />
              <span>Tambah Album</span>
            </button>
          </div>

          {albumFormOpen && (
            <form
              onSubmit={(e) => void handleSaveAlbum(e)}
              className="p-5 rounded-[10px] border border-[var(--line)] bg-[var(--kabut)]/50 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cms-alb-judul" className="block mb-1 text-[0.84rem] font-semibold">
                    Judul Album / Proyek <span className="text-[var(--genteng)]">*</span>
                  </label>
                  <input
                    id="cms-alb-judul"
                    type="text"
                    value={albJudul}
                    onChange={(e) => setAlbJudul(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="cms-alb-tgl" className="block mb-1 text-[0.84rem] font-semibold">
                    Tanggal Dokumentasi
                  </label>
                  <input
                    id="cms-alb-tgl"
                    type="text"
                    value={albTanggal}
                    onChange={(e) => setAlbTanggal(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cms-alb-gambar" className="block mb-1 text-[0.84rem] font-semibold">
                  Foto Sampul (Pilih Preset atau URL)
                </label>
                <div className="flex gap-2">
                  <select
                    aria-label="Pilih preset foto album"
                    value={IMAGE_PRESETS.some((p) => p.url === albGambar) ? albGambar : ''}
                    onChange={(e) => e.target.value && setAlbGambar(e.target.value)}
                    className="w-[180px] h-[40px] px-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[0.84rem]"
                  >
                    <option value="">-- Preset Foto --</option>
                    {IMAGE_PRESETS.map((p) => (
                      <option key={p.label} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <input
                    id="cms-alb-gambar"
                    type="text"
                    value={albGambar}
                    onChange={(e) => setAlbGambar(e.target.value)}
                    className="flex-1 min-w-0 h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cms-alb-ket" className="block mb-1 text-[0.84rem] font-semibold">
                  Keterangan Album <span className="text-[var(--genteng)]">*</span>
                </label>
                <textarea
                  id="cms-alb-ket"
                  rows={2}
                  value={albKeterangan}
                  onChange={(e) => setAlbKeterangan(e.target.value)}
                  className="w-full px-3 py-2 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cms-alb-fjudul" className="block mb-1 text-[0.84rem] font-semibold">
                    Judul Foto Utama
                  </label>
                  <input
                    id="cms-alb-fjudul"
                    type="text"
                    value={albFotoJudul}
                    onChange={(e) => setAlbFotoJudul(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  />
                </div>
                <div>
                  <label htmlFor="cms-alb-fket" className="block mb-1 text-[0.84rem] font-semibold">
                    Keterangan Foto Utama
                  </label>
                  <input
                    id="cms-alb-fket"
                    type="text"
                    value={albFotoKet}
                    onChange={(e) => setAlbFotoKet(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white font-semibold border-0 cursor-pointer"
                >
                  {busy ? 'Menyimpan...' : 'Simpan Album'}
                </button>
                <button
                  type="button"
                  onClick={() => setAlbumFormOpen(false)}
                  className="px-4 py-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)] font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {albums.map((alb) => (
              <div
                key={alb.docId}
                className="p-4 rounded-[10px] border border-[var(--line)] bg-white flex gap-3.5 items-start"
              >
                <img
                  src={alb.gambar}
                  alt={alb.judul}
                  referrerPolicy="no-referrer"
                  className="w-[88px] h-[68px] rounded-[6px] object-cover shrink-0 bg-[var(--sawah-dark)]"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-[var(--ink)] leading-snug">{alb.judul}</div>
                  <div className="text-[0.8rem] text-[var(--ink-soft)] mt-1 tabular-nums">
                    {alb.tanggal} · {alb.fotos.length} foto
                  </div>
                  <div className="flex items-center gap-2 mt-2.5">
                    <button
                      type="button"
                      onClick={() => openEditAlbumForm(alb)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] text-[0.78rem] font-semibold cursor-pointer"
                    >
                      <DesaIcon name="edit" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                      <span>Edit</span>
                    </button>
                    {!alb.docId.startsWith('static-') && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDeleteAlbum(alb)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[var(--genteng)]/30 bg-[#fdf1ef] hover:bg-[var(--genteng)] hover:text-white text-[0.78rem] font-semibold text-[var(--genteng)] cursor-pointer"
                      >
                        <DesaIcon name="trash" className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ==================================================
          TAB 5: DATA PENDUDUK (ADMIN-ONLY PII)
         ================================================== */}
      {activeTab === 'penduduk' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.28rem] font-normal text-[var(--ink)]">
                Data Kependudukan Terlindungi (Admin)
              </h2>
              <p className="m-0 text-[0.84rem] text-[var(--ink-soft)]">
                NIK dan Nomor KK hanya dapat dilihat serta dikelola oleh Admin Desa.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewResidentForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white text-[0.88rem] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0"
            >
              <DesaIcon name="plus" className="w-4 h-4" />
              <span>Tambah Warga</span>
            </button>
          </div>

          {residentFormOpen && (
            <form
              onSubmit={(e) => void handleSaveResident(e)}
              className="p-5 rounded-[10px] border border-[var(--line)] bg-[var(--kabut)]/50 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="cms-res-kk" className="block mb-1 text-[0.82rem] font-semibold">
                    Nomor KK (16 digit) <span className="text-[var(--genteng)]">*</span>
                  </label>
                  <input
                    id="cms-res-kk"
                    type="text"
                    maxLength={16}
                    value={resNoKk}
                    onChange={(e) => setResNoKk(e.target.value.replace(/\D/g, ''))}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white font-mono text-[0.88rem]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="cms-res-nik" className="block mb-1 text-[0.82rem] font-semibold">
                    NIK (16 digit) <span className="text-[var(--genteng)]">*</span>
                  </label>
                  <input
                    id="cms-res-nik"
                    type="text"
                    maxLength={16}
                    value={resNik}
                    onChange={(e) => setResNik(e.target.value.replace(/\D/g, ''))}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white font-mono text-[0.88rem]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="cms-res-nama" className="block mb-1 text-[0.82rem] font-semibold">
                    Nama Lengkap <span className="text-[var(--genteng)]">*</span>
                  </label>
                  <input
                    id="cms-res-nama"
                    type="text"
                    value={resNama}
                    onChange={(e) => setResNama(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="cms-res-jk" className="block mb-1 text-[0.82rem] font-semibold">
                    Jenis Kelamin
                  </label>
                  <select
                    id="cms-res-jk"
                    value={resJk}
                    onChange={(e) => setResJk(e.target.value as 'Laki-laki' | 'Perempuan')}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cms-res-tl" className="block mb-1 text-[0.82rem] font-semibold">
                    Tempat Lahir
                  </label>
                  <input
                    id="cms-res-tl"
                    type="text"
                    value={resTempatLahir}
                    onChange={(e) => setResTempatLahir(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                  />
                </div>
                <div>
                  <label htmlFor="cms-res-tgl" className="block mb-1 text-[0.82rem] font-semibold">
                    Tanggal Lahir <span className="text-[var(--genteng)]">*</span>
                  </label>
                  <input
                    id="cms-res-tgl"
                    type="text"
                    value={resTglLahir}
                    onChange={(e) => setResTglLahir(e.target.value)}
                    placeholder="12 April 1985"
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="cms-res-kerja" className="block mb-1 text-[0.82rem] font-semibold">
                    Pekerjaan <span className="text-[var(--genteng)]">*</span>
                  </label>
                  <input
                    id="cms-res-kerja"
                    type="text"
                    value={resPekerjaan}
                    onChange={(e) => setResPekerjaan(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="md:col-span-2">
                  <label htmlFor="cms-res-alamat" className="block mb-1 text-[0.82rem] font-semibold">
                    Alamat <span className="text-[var(--genteng)]">*</span>
                  </label>
                  <input
                    id="cms-res-alamat"
                    type="text"
                    value={resAlamat}
                    onChange={(e) => setResAlamat(e.target.value)}
                    placeholder="Kp. Krajan RT 02/01"
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="cms-res-dusun" className="block mb-1 text-[0.82rem] font-semibold">
                    Dusun
                  </label>
                  <input
                    id="cms-res-dusun"
                    type="text"
                    value={resDusun}
                    onChange={(e) => setResDusun(e.target.value)}
                    className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="cms-res-rt" className="block mb-1 text-[0.82rem] font-semibold">
                      RT
                    </label>
                    <input
                      id="cms-res-rt"
                      type="text"
                      value={resRt}
                      onChange={(e) => setResRt(e.target.value)}
                      className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cms-res-rw" className="block mb-1 text-[0.82rem] font-semibold">
                      RW
                    </label>
                    <input
                      id="cms-res-rw"
                      type="text"
                      value={resRw}
                      onChange={(e) => setResRw(e.target.value)}
                      className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white font-semibold border-0 cursor-pointer"
                >
                  {busy ? 'Menyimpan...' : 'Simpan Data Warga'}
                </button>
                <button
                  type="button"
                  onClick={() => setResidentFormOpen(false)}
                  className="px-4 py-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)] font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          <div className="flex items-center justify-between gap-3">
            <input
              type="search"
              value={residentSearch}
              onChange={(e) => setResidentSearch(e.target.value)}
              placeholder="Cari nama, NIK, atau alamat..."
              className="w-full max-w-[320px] h-[38px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.88rem]"
            />
          </div>

          {residentsLoading ? (
            <div className="p-6 rounded-[10px] border border-[var(--line)] bg-white text-[0.9rem] text-[var(--ink-soft)]">
              Memuat data penduduk dari Firestore...
            </div>
          ) : filteredResidents.length === 0 ? (
            <div className="p-7 rounded-[10px] border border-[var(--line)] bg-white text-center space-y-2">
              <p className="m-0 font-semibold text-[var(--ink)]">Belum ada data penduduk di database</p>
              <p className="m-0 text-[0.86rem] text-[var(--ink-soft)]">
                Klik &ldquo;Tambah Warga&rdquo; atau &ldquo;Impor Data Awal ke Database&rdquo; untuk mengisi daftar penduduk.
              </p>
            </div>
          ) : (
            <div className="border border-[var(--line)] rounded-[10px] bg-white overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-[0.86rem]">
                <thead>
                  <tr className="bg-[var(--kabut)] border-b border-[var(--line)] text-left text-[var(--sawah-deep)]">
                    <th className="p-3 font-semibold">Nama</th>
                    <th className="p-3 font-semibold">NIK</th>
                    <th className="p-3 font-semibold">No. KK</th>
                    <th className="p-3 font-semibold">Alamat / Dusun</th>
                    <th className="p-3 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {filteredResidents.map((r) => (
                    <tr key={r.docId} className="hover:bg-[var(--kabut)]/40">
                      <td className="p-3">
                        <div className="font-semibold text-[var(--ink)]">{r.nama}</div>
                        <div className="text-[0.76rem] text-[var(--ink-soft)]">
                          {r.jk} · {r.pekerjaan}
                        </div>
                      </td>
                      <td className="p-3 font-mono tabular-nums text-[0.82rem]">{r.nik}</td>
                      <td className="p-3 font-mono tabular-nums text-[0.82rem]">{r.noKk}</td>
                      <td className="p-3 text-[var(--ink-soft)]">
                        {r.alamat} ({r.dusun})
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditResidentForm(r)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] text-[0.8rem] font-semibold cursor-pointer"
                          >
                            <DesaIcon name="edit" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleDeleteResident(r)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[var(--genteng)]/30 bg-[#fdf1ef] hover:bg-[var(--genteng)] hover:text-white text-[0.8rem] font-semibold text-[var(--genteng)] cursor-pointer"
                          >
                            <DesaIcon name="trash" className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ==================================================
          TAB 6: PENGATURAN DESA & ADMIN
         ================================================== */}
      {activeTab === 'pengaturan' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-6 items-start">
          <form
            onSubmit={(e) => void handleSaveSettings(e)}
            className="p-5 rounded-[10px] border border-[var(--line)] bg-white space-y-4"
          >
            <h2 className="m-0 pb-2.5 border-b border-[var(--line)] font-[family-name:var(--font-serif)] text-[1.22rem] font-normal">
              Identitas Desa &amp; Sambutan Kepala Desa
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="set-nama" className="block mb-1 text-[0.83rem] font-semibold">
                  Nama Desa
                </label>
                <input
                  id="set-nama"
                  type="text"
                  value={settingsDraft.nama}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, nama: e.target.value })}
                  className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] text-[0.9rem]"
                  required
                />
              </div>
              <div>
                <label htmlFor="set-kec" className="block mb-1 text-[0.83rem] font-semibold">
                  Kecamatan / Kabupaten
                </label>
                <input
                  id="set-kec"
                  type="text"
                  value={settingsDraft.kecamatan}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, kecamatan: e.target.value })}
                  className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] text-[0.9rem]"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="set-alamat" className="block mb-1 text-[0.83rem] font-semibold">
                Alamat Kantor Desa
              </label>
              <input
                id="set-alamat"
                type="text"
                value={settingsDraft.alamat}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, alamat: e.target.value })}
                className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] text-[0.9rem]"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="set-telp" className="block mb-1 text-[0.83rem] font-semibold">
                  Telepon
                </label>
                <input
                  id="set-telp"
                  type="text"
                  value={settingsDraft.telp}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, telp: e.target.value })}
                  className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] text-[0.88rem]"
                />
              </div>
              <div>
                <label htmlFor="set-email" className="block mb-1 text-[0.83rem] font-semibold">
                  Email Resmi
                </label>
                <input
                  id="set-email"
                  type="email"
                  value={settingsDraft.email}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                  className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] text-[0.88rem]"
                />
              </div>
              <div>
                <label htmlFor="set-jam" className="block mb-1 text-[0.83rem] font-semibold">
                  Jam Layanan
                </label>
                <input
                  id="set-jam"
                  type="text"
                  value={settingsDraft.jamLayanan}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, jamLayanan: e.target.value })}
                  className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] text-[0.88rem]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--kabut)]">
              <div>
                <label htmlFor="set-kades" className="block mb-1 text-[0.83rem] font-semibold">
                  Nama Kepala Desa
                </label>
                <input
                  id="set-kades"
                  type="text"
                  value={settingsDraft.sambutanJudul}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, sambutanJudul: e.target.value })
                  }
                  className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] text-[0.9rem]"
                />
              </div>
              <div>
                <label htmlFor="set-jabatan" className="block mb-1 text-[0.83rem] font-semibold">
                  Jabatan
                </label>
                <input
                  id="set-jabatan"
                  type="text"
                  value={settingsDraft.sambutanSubjudul}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, sambutanSubjudul: e.target.value })
                  }
                  className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] text-[0.9rem]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="set-sambutan" className="block mb-1 text-[0.83rem] font-semibold">
                Teks Sambutan Kepala Desa
              </label>
              <textarea
                id="set-sambutan"
                rows={4}
                value={sambutanText}
                onChange={(e) => setSambutanText(e.target.value)}
                className="w-full px-3 py-2 rounded-[6px] border border-[var(--line)] text-[0.9rem]"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white font-semibold border-0 cursor-pointer"
            >
              {busy ? 'Menyimpan...' : 'Simpan Pengaturan Portal'}
            </button>
          </form>

          <section className="p-5 rounded-[10px] border border-[var(--line)] bg-white space-y-4">
            <h2 className="m-0 pb-2.5 border-b border-[var(--line)] font-[family-name:var(--font-serif)] text-[1.22rem] font-normal">
              Daftar Admin Perangkat Desa
            </h2>

            <form onSubmit={(e) => void handleAddAdmin(e)} className="space-y-3">
              <div>
                <label htmlFor="adm-uid" className="block mb-1 text-[0.82rem] font-semibold">
                  UID Pengguna Google
                </label>
                <input
                  id="adm-uid"
                  type="text"
                  value={newAdminUid}
                  onChange={(e) => setNewAdminUid(e.target.value)}
                  placeholder="Tempel UID akun perangkat desa"
                  className="w-full h-[38px] px-3 rounded-[6px] border border-[var(--line)] font-mono text-[0.84rem]"
                />
              </div>
              <div>
                <label htmlFor="adm-email" className="block mb-1 text-[0.82rem] font-semibold">
                  Email Google
                </label>
                <input
                  id="adm-email"
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="perangkat@gmail.com"
                  className="w-full h-[38px] px-3 rounded-[6px] border border-[var(--line)] text-[0.88rem]"
                />
              </div>
              <div>
                <label htmlFor="adm-nama" className="block mb-1 text-[0.82rem] font-semibold">
                  Nama Lengkap
                </label>
                <input
                  id="adm-nama"
                  type="text"
                  value={newAdminNama}
                  onChange={(e) => setNewAdminNama(e.target.value)}
                  placeholder="Sekretaris Desa"
                  className="w-full h-[38px] px-3 rounded-[6px] border border-[var(--line)] text-[0.88rem]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white text-[0.86rem] font-semibold border-0 cursor-pointer"
              >
                Tambah Admin Baru
              </button>
            </form>

            <div className="pt-3 border-t border-[var(--line)] space-y-2">
              <div className="text-[0.82rem] text-[var(--ink-soft)]">
                Admin Utama (bawaan): <strong className="text-[var(--ink)]">rocky.sastradjumena@gmail.com</strong>
              </div>
              {adminsList.map((adm) => (
                <div
                  key={adm.uid}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-[6px] bg-[var(--kabut)] border border-[var(--line)] text-[0.82rem]"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--ink)] truncate">{adm.nama}</div>
                    <div className="text-[var(--ink-soft)] truncate">{adm.email}</div>
                  </div>
                  {adm.uid !== user.uid && (
                    <button
                      type="button"
                      onClick={() => void handleRemoveAdmin(adm.uid)}
                      className="px-2 py-1 rounded-[4px] border border-[var(--genteng)]/30 bg-white text-[var(--genteng)] text-[0.76rem] font-semibold cursor-pointer"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
