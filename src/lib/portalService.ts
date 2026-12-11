import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AGENDA_LIST,
  ALBUM_LIST,
  AgendaItem,
  AlbumItem,
  BERITA_LIST,
  BeritaItem,
  IDENTITAS,
  NO_PENTING_LIST,
  PENDUDUK_LIST,
  PendudukItem,
  SAMBUTAN_KADES,
} from '../data/portalData';
import { BOOTSTRAPPED_ADMIN_EMAIL, OperationType, auth, db, handleFirestoreError } from './firebase';

export interface FirestoreArticle extends BeritaItem {
  docId: string;
  authorUid?: string;
}

export interface FirestoreAgenda extends AgendaItem {
  docId: string;
  authorUid?: string;
}

export interface FirestoreAlbum extends AlbumItem {
  docId: string;
  authorUid?: string;
}

export interface FirestoreResident extends PendudukItem {
  docId: string;
  authorUid?: string;
}

export interface ComplaintRecord {
  docId: string;
  tiket: string;
  nama: string;
  telepon: string;
  kategori:
    | 'Infrastruktur & Jalan'
    | 'Pelayanan & Administrasi'
    | 'Kebersihan & Drainase'
    | 'Keamanan & Ketertiban'
    | 'Bantuan Sosial & Kesehatan'
    | 'Lainnya';
  lokasi: string;
  isi: string;
  tanggal: string;
  status: 'Diterima' | 'Diproses' | 'Selesai';
  tanggapanAdmin?: string;
}

export interface SiteSettingsData {
  nama: string;
  kecamatan: string;
  deskripsi: string;
  alamat: string;
  telp: string;
  email: string;
  jamLayanan: string;
  sambutanJudul: string;
  sambutanSubjudul: string;
  sambutanIsi: string[];
  noPenting: { nama: string; telp: string }[];
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  nama: string;
  role: 'admin';
  addedBy: string;
}

export function slugifyText(input: string, fallbackPrefix = 'item'): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 140);
  if (cleaned.length >= 3) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export function makeSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function isOfflineFirestoreError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error);
  return (
    code === 'unavailable' ||
    msg.includes('the client is offline') ||
    msg.includes('Failed to get document because the client is offline')
  );
}

function isPermissionDeniedError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error);
  return (
    code === 'permission-denied' ||
    msg.includes('Missing or insufficient permissions') ||
    msg.includes('PERMISSION_DENIED')
  );
}

export async function checkIsUserAdmin(
  uid: string | undefined,
  email: string | null | undefined,
  emailVerified: boolean | undefined
): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    if (isOfflineFirestoreError(error)) {
      console.warn('Firestore offline saat memeriksa status admin.');
      return false;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPublicPortalData(): Promise<{
  articles: FirestoreArticle[];
  agendas: FirestoreAgenda[];
  albums: FirestoreAlbum[];
  settings: SiteSettingsData | null;
  rulesPending?: boolean;
}> {
  let articles: FirestoreArticle[] = [];
  let agendas: FirestoreAgenda[] = [];
  let albums: FirestoreAlbum[] = [];
  let settings: SiteSettingsData | null = null;

  try {
    const artSnap = await getDocs(
      query(collection(db, 'articles'), orderBy('createdAt', 'desc'), limit(30))
    );
    articles = artSnap.docs.map((d, idx) => {
      const data = d.data();
      return {
        docId: d.id,
        id: idx + 1,
        kategoriId: Number(data.kategoriId || 1),
        kategori: String(data.kategori || 'Pengumuman'),
        judul: String(data.judul || ''),
        slug: String(data.slug || d.id),
        headline: Boolean(data.headline),
        penulis: String(data.penulis || 'Sekretariat Desa'),
        hari: String(data.hari || 'Senin'),
        tanggal: String(data.tanggal || ''),
        jam: String(data.jam || '08:00'),
        dibaca: Number(data.dibaca || 0),
        gambar: String(data.gambar || ''),
        keteranganGambar: String(data.keteranganGambar || ''),
        ringkasan: String(data.ringkasan || ''),
        isi: Array.isArray(data.isi) ? data.isi.map(String) : [''],
        kutipan: data.kutipan ? String(data.kutipan) : undefined,
        tag: Array.isArray(data.tag) ? data.tag.map(String) : [],
        authorUid: data.authorUid ? String(data.authorUid) : undefined,
      };
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      console.warn('Aturan Firestore pada proyek web-desa-80ea4 belum dipublikasikan (articles).');
      return { articles, agendas, albums, settings, rulesPending: true };
    }
    if (!isOfflineFirestoreError(error)) {
      handleFirestoreError(error, OperationType.LIST, 'articles');
    }
    console.warn('Firestore offline saat memuat articles, menggunakan data awal.');
    return { articles, agendas, albums, settings };
  }

  try {
    const agSnap = await getDocs(
      query(collection(db, 'agendas'), orderBy('createdAt', 'desc'), limit(20))
    );
    agendas = agSnap.docs.map((d, idx) => {
      const data = d.data();
      return {
        docId: d.id,
        id: idx + 1,
        tema: String(data.tema || ''),
        slug: String(data.slug || d.id),
        tglMulai: String(data.tglMulai || ''),
        tglSelesai: String(data.tglSelesai || ''),
        day: String(data.day || '01'),
        monthYear: String(data.monthYear || ''),
        tempat: String(data.tempat || ''),
        jam: String(data.jam || ''),
        pengirim: String(data.pengirim || ''),
        deskripsi: String(data.deskripsi || ''),
        authorUid: data.authorUid ? String(data.authorUid) : undefined,
      };
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      console.warn('Aturan Firestore pada proyek web-desa-80ea4 belum dipublikasikan (agendas).');
      return { articles, agendas, albums, settings, rulesPending: true };
    }
    if (!isOfflineFirestoreError(error)) {
      handleFirestoreError(error, OperationType.LIST, 'agendas');
    }
    console.warn('Firestore offline saat memuat agendas, menggunakan data awal.');
    return { articles, agendas, albums, settings };
  }

  try {
    const albSnap = await getDocs(
      query(collection(db, 'albums'), orderBy('createdAt', 'desc'), limit(20))
    );
    albums = albSnap.docs.map((d, idx) => {
      const data = d.data();
      const rawFotos = Array.isArray(data.fotos) ? data.fotos : [];
      return {
        docId: d.id,
        id: idx + 1,
        judul: String(data.judul || ''),
        slug: String(data.slug || d.id),
        gambar: String(data.gambar || ''),
        tanggal: String(data.tanggal || ''),
        hits: Number(data.hits || 0),
        keterangan: String(data.keterangan || ''),
        fotos: rawFotos.map((f: Record<string, unknown>, fIdx: number) => ({
          id: Number(f.id || fIdx + 1),
          judul: String(f.judul || ''),
          keterangan: String(f.keterangan || ''),
          gambar: String(f.gambar || ''),
        })),
        authorUid: data.authorUid ? String(data.authorUid) : undefined,
      };
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      console.warn('Aturan Firestore pada proyek web-desa-80ea4 belum dipublikasikan (albums).');
      return { articles, agendas, albums, settings, rulesPending: true };
    }
    if (!isOfflineFirestoreError(error)) {
      handleFirestoreError(error, OperationType.LIST, 'albums');
    }
    console.warn('Firestore offline saat memuat albums, menggunakan data awal.');
    return { articles, agendas, albums, settings };
  }

  try {
    const setSnap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (setSnap.exists()) {
      const data = setSnap.data();
      settings = {
        nama: String(data.nama || IDENTITAS.nama),
        kecamatan: String(data.kecamatan || IDENTITAS.kecamatan),
        deskripsi: String(data.deskripsi || IDENTITAS.deskripsi),
        alamat: String(data.alamat || IDENTITAS.alamat),
        telp: String(data.telp || IDENTITAS.telp),
        email: String(data.email || IDENTITAS.email),
        jamLayanan: String(data.jamLayanan || IDENTITAS.jamLayanan),
        sambutanJudul: String(data.sambutanJudul || SAMBUTAN_KADES.judul),
        sambutanSubjudul: String(data.sambutanSubjudul || SAMBUTAN_KADES.subjudul || ''),
        sambutanIsi: Array.isArray(data.sambutanIsi)
          ? data.sambutanIsi.map(String)
          : SAMBUTAN_KADES.isi,
        noPenting: Array.isArray(data.noPenting)
          ? data.noPenting.map((n: Record<string, unknown>) => ({
              nama: String(n.nama || ''),
              telp: String(n.telp || ''),
            }))
          : NO_PENTING_LIST,
      };
    }
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      console.warn('Aturan Firestore pada proyek web-desa-80ea4 belum dipublikasikan (siteSettings).');
      return { articles, agendas, albums, settings, rulesPending: true };
    }
    if (!isOfflineFirestoreError(error)) {
      handleFirestoreError(error, OperationType.GET, 'siteSettings/main');
    }
    console.warn('Firestore offline saat memuat siteSettings/main, menggunakan data awal.');
  }

  return { articles, agendas, albums, settings };
}

// ==========================================
// Articles CRUD
// ==========================================
export async function saveArticleToFirestore(
  payload: Omit<BeritaItem, 'id'>,
  existingDocId?: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Anda harus masuk sebagai Admin Desa.');

  const docId = existingDocId || makeSafeDocId('art');
  const safeSlug = slugifyText(payload.slug || payload.judul, 'berita');
  const cleanIsi = payload.isi.map((p) => p.trim()).filter(Boolean).slice(0, 20);
  if (cleanIsi.length === 0) {
    throw new Error('Isi berita minimal memiliki 1 paragraf.');
  }

  const baseData: Record<string, unknown> = {
    kategoriId: Math.min(4, Math.max(1, Number(payload.kategoriId) || 1)),
    kategori: payload.kategori.trim().slice(0, 60),
    judul: payload.judul.trim().slice(0, 200),
    slug: safeSlug,
    headline: Boolean(payload.headline),
    penulis: payload.penulis.trim().slice(0, 100),
    hari: payload.hari.trim().slice(0, 20),
    tanggal: payload.tanggal.trim().slice(0, 40),
    jam: payload.jam.trim().slice(0, 20),
    dibaca: Math.max(0, Number(payload.dibaca) || 0),
    gambar: payload.gambar.trim().slice(0, 500),
    keteranganGambar: payload.keteranganGambar.trim().slice(0, 300),
    ringkasan: payload.ringkasan.trim().slice(0, 600),
    isi: cleanIsi,
    tag: payload.tag.map((t) => t.trim().slice(0, 50)).filter(Boolean).slice(0, 10),
    updatedAt: serverTimestamp(),
  };

  if (payload.kutipan && payload.kutipan.trim()) {
    baseData.kutipan = payload.kutipan.trim().slice(0, 400);
  }

  const path = `articles/${docId}`;
  try {
    if (existingDocId) {
      await updateDoc(doc(db, 'articles', docId), baseData);
    } else {
      await setDoc(doc(db, 'articles', docId), {
        ...baseData,
        authorUid: uid,
        createdAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, existingDocId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteArticleFromFirestore(docId: string): Promise<void> {
  const path = `articles/${docId}`;
  try {
    await deleteDoc(doc(db, 'articles', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Agendas CRUD
// ==========================================
export async function saveAgendaToFirestore(
  payload: Omit<AgendaItem, 'id'>,
  existingDocId?: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Anda harus masuk sebagai Admin Desa.');

  const docId = existingDocId || makeSafeDocId('agd');
  const safeSlug = slugifyText(payload.slug || payload.tema, 'agenda');

  const baseData = {
    tema: payload.tema.trim().slice(0, 200),
    slug: safeSlug,
    tglMulai: payload.tglMulai.trim().slice(0, 20),
    tglSelesai: payload.tglSelesai.trim().slice(0, 20),
    day: payload.day.trim().slice(0, 10),
    monthYear: payload.monthYear.trim().slice(0, 30),
    tempat: payload.tempat.trim().slice(0, 160),
    jam: payload.jam.trim().slice(0, 40),
    pengirim: payload.pengirim.trim().slice(0, 120),
    deskripsi: payload.deskripsi.trim().slice(0, 1000),
    updatedAt: serverTimestamp(),
  };

  const path = `agendas/${docId}`;
  try {
    if (existingDocId) {
      await updateDoc(doc(db, 'agendas', docId), baseData);
    } else {
      await setDoc(doc(db, 'agendas', docId), {
        ...baseData,
        authorUid: uid,
        createdAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, existingDocId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteAgendaFromFirestore(docId: string): Promise<void> {
  const path = `agendas/${docId}`;
  try {
    await deleteDoc(doc(db, 'agendas', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Albums CRUD
// ==========================================
export async function saveAlbumToFirestore(
  payload: Omit<AlbumItem, 'id'>,
  existingDocId?: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Anda harus masuk sebagai Admin Desa.');

  const docId = existingDocId || makeSafeDocId('alb');
  const safeSlug = slugifyText(payload.slug || payload.judul, 'album');
  const safeFotos = payload.fotos.slice(0, 12).map((f, idx) => ({
    id: idx + 1,
    judul: f.judul.trim().slice(0, 160),
    keterangan: f.keterangan.trim().slice(0, 300),
    gambar: f.gambar.trim().slice(0, 500),
  }));

  if (safeFotos.length === 0) {
    throw new Error('Album wajib memiliki minimal 1 foto.');
  }

  const baseData = {
    judul: payload.judul.trim().slice(0, 200),
    slug: safeSlug,
    gambar: payload.gambar.trim().slice(0, 500),
    tanggal: payload.tanggal.trim().slice(0, 40),
    hits: Math.max(0, Number(payload.hits) || 0),
    keterangan: payload.keterangan.trim().slice(0, 600),
    fotos: safeFotos,
    updatedAt: serverTimestamp(),
  };

  const path = `albums/${docId}`;
  try {
    if (existingDocId) {
      await updateDoc(doc(db, 'albums', docId), baseData);
    } else {
      await setDoc(doc(db, 'albums', docId), {
        ...baseData,
        authorUid: uid,
        createdAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, existingDocId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteAlbumFromFirestore(docId: string): Promise<void> {
  const path = `albums/${docId}`;
  try {
    await deleteDoc(doc(db, 'albums', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Public Complaints (Create Public, Admin Read/Update/Delete)
// ==========================================
export async function submitComplaintToFirestore(input: {
  tiket: string;
  nama: string;
  telepon: string;
  kategori: ComplaintRecord['kategori'];
  lokasi: string;
  isi: string;
  tanggal: string;
}): Promise<string> {
  const docId = makeSafeDocId('adu');
  const path = `complaints/${docId}`;
  try {
    await setDoc(doc(db, 'complaints', docId), {
      tiket: input.tiket.trim().slice(0, 30),
      nama: input.nama.trim().slice(0, 100),
      telepon: input.telepon.trim().slice(0, 25),
      kategori: input.kategori,
      lokasi: input.lokasi.trim().slice(0, 160),
      isi: input.isi.trim().slice(0, 1500),
      tanggal: input.tanggal.trim().slice(0, 50),
      status: 'Diterima',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchComplaintsAdmin(): Promise<ComplaintRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'complaints'), orderBy('createdAt', 'desc'), limit(50))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        docId: d.id,
        tiket: String(data.tiket || ''),
        nama: String(data.nama || ''),
        telepon: String(data.telepon || ''),
        kategori: (data.kategori as ComplaintRecord['kategori']) || 'Lainnya',
        lokasi: String(data.lokasi || ''),
        isi: String(data.isi || ''),
        tanggal: String(data.tanggal || ''),
        status: (data.status as ComplaintRecord['status']) || 'Diterima',
        tanggapanAdmin: data.tanggapanAdmin ? String(data.tanggapanAdmin) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'complaints');
  }
}

export async function updateComplaintAdmin(
  docId: string,
  status: ComplaintRecord['status'],
  tanggapanAdmin: string
): Promise<void> {
  const path = `complaints/${docId}`;
  try {
    const updatePayload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (tanggapanAdmin.trim()) {
      updatePayload.tanggapanAdmin = tanggapanAdmin.trim().slice(0, 1000);
    }
    await updateDoc(doc(db, 'complaints', docId), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteComplaintAdmin(docId: string): Promise<void> {
  const path = `complaints/${docId}`;
  try {
    await deleteDoc(doc(db, 'complaints', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Residents CRUD (Admin Only)
// ==========================================
export async function fetchResidentsAdmin(): Promise<FirestoreResident[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'residents'), orderBy('nama', 'asc'), limit(100))
    );
    return snap.docs.map((d, idx) => {
      const data = d.data();
      return {
        docId: d.id,
        id: idx + 1,
        noKk: String(data.noKk || ''),
        nik: String(data.nik || ''),
        nama: String(data.nama || ''),
        jk: data.jk === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
        tempatLahir: String(data.tempatLahir || ''),
        tglLahir: String(data.tglLahir || ''),
        agama: String(data.agama || ''),
        pendidikan: String(data.pendidikan || ''),
        pekerjaan: String(data.pekerjaan || ''),
        statusNikah: String(data.statusNikah || ''),
        alamat: String(data.alamat || ''),
        rt: String(data.rt || ''),
        rw: String(data.rw || ''),
        dusun: String(data.dusun || ''),
        authorUid: data.authorUid ? String(data.authorUid) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'residents');
  }
}

export async function saveResidentAdmin(
  payload: Omit<PendudukItem, 'id'>,
  existingDocId?: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Anda harus masuk sebagai Admin Desa.');

  if (!/^[0-9]{16}$/.test(payload.nik.trim())) {
    throw new Error('NIK wajib terdiri dari tepat 16 digit angka.');
  }
  if (!/^[0-9]{16}$/.test(payload.noKk.trim())) {
    throw new Error('Nomor KK wajib terdiri dari tepat 16 digit angka.');
  }

  const docId = existingDocId || makeSafeDocId('wrg');
  const baseData = {
    noKk: payload.noKk.trim(),
    nik: payload.nik.trim(),
    nama: payload.nama.trim().slice(0, 120),
    jk: payload.jk,
    tempatLahir: payload.tempatLahir.trim().slice(0, 80),
    tglLahir: payload.tglLahir.trim().slice(0, 40),
    agama: payload.agama.trim().slice(0, 30),
    pendidikan: payload.pendidikan.trim().slice(0, 60),
    pekerjaan: payload.pekerjaan.trim().slice(0, 80),
    statusNikah: payload.statusNikah.trim().slice(0, 30),
    alamat: payload.alamat.trim().slice(0, 200),
    rt: payload.rt.trim().slice(0, 5),
    rw: payload.rw.trim().slice(0, 5),
    dusun: payload.dusun.trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  };

  const path = `residents/${docId}`;
  try {
    if (existingDocId) {
      await updateDoc(doc(db, 'residents', docId), baseData);
    } else {
      await setDoc(doc(db, 'residents', docId), {
        ...baseData,
        authorUid: uid,
        createdAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, existingDocId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteResidentAdmin(docId: string): Promise<void> {
  const path = `residents/${docId}`;
  try {
    await deleteDoc(doc(db, 'residents', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Site Settings & Admins Management
// ==========================================
export async function saveSiteSettingsAdmin(settings: SiteSettingsData): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Anda harus masuk sebagai Admin Desa.');

  const path = 'siteSettings/main';
  const cleanIsi = settings.sambutanIsi.map((p) => p.trim()).filter(Boolean).slice(0, 10);
  const cleanPhones = settings.noPenting
    .filter((n) => n.nama.trim() && n.telp.trim())
    .slice(0, 12)
    .map((n) => ({ nama: n.nama.trim().slice(0, 80), telp: n.telp.trim().slice(0, 30) }));

  const payload = {
    nama: settings.nama.trim().slice(0, 100),
    kecamatan: settings.kecamatan.trim().slice(0, 120),
    deskripsi: settings.deskripsi.trim().slice(0, 500),
    alamat: settings.alamat.trim().slice(0, 250),
    telp: settings.telp.trim().slice(0, 30),
    email: settings.email.trim().slice(0, 100),
    jamLayanan: settings.jamLayanan.trim().slice(0, 80),
    sambutanJudul: settings.sambutanJudul.trim().slice(0, 100),
    sambutanSubjudul: settings.sambutanSubjudul.trim().slice(0, 100),
    sambutanIsi: cleanIsi.length > 0 ? cleanIsi : SAMBUTAN_KADES.isi,
    noPenting: cleanPhones,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'siteSettings', 'main'), payload);
    } else {
      await setDoc(doc(db, 'siteSettings', 'main'), payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAdminsList(): Promise<AdminUserRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(30)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        email: String(data.email || ''),
        nama: String(data.nama || ''),
        role: 'admin',
        addedBy: String(data.addedBy || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function addAdminRecord(uid: string, email: string, nama: string): Promise<void> {
  const actorUid = auth.currentUser?.uid;
  if (!actorUid) throw new Error('Anda harus masuk sebagai Admin Desa.');
  const cleanUid = uid.trim();
  if (!/^[a-zA-Z0-9_-]{4,128}$/.test(cleanUid)) {
    throw new Error('UID pengguna tidak valid.');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      email: email.trim().slice(0, 120),
      nama: nama.trim().slice(0, 100),
      role: 'admin',
      addedBy: actorUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminRecord(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Explicit One-Time Starter Data Import (Admin Triggered)
// ==========================================
export async function importStarterPortalDataToFirestore(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Anda harus masuk sebagai Admin Desa.');

  const [existingArtSnap, existingAgdSnap, existingAlbSnap, existingResSnap, existingSettingsSnap] =
    await Promise.all([
      getDocs(query(collection(db, 'articles'), limit(50))),
      getDocs(query(collection(db, 'agendas'), limit(50))),
      getDocs(query(collection(db, 'albums'), limit(50))),
      getDocs(query(collection(db, 'residents'), limit(100))),
      getDoc(doc(db, 'siteSettings', 'main')),
    ]);

  const existingArtIds = new Set(existingArtSnap.docs.map((d) => d.id));
  const existingAgdIds = new Set(existingAgdSnap.docs.map((d) => d.id));
  const existingAlbIds = new Set(existingAlbSnap.docs.map((d) => d.id));
  const existingResIds = new Set(existingResSnap.docs.map((d) => d.id));

  const batch = writeBatch(db);
  let writeCount = 0;

  BERITA_LIST.forEach((b) => {
    const docId = `seed-art-${b.id}`;
    if (existingArtIds.has(docId)) return;
    const ref = doc(db, 'articles', docId);
    const data: Record<string, unknown> = {
      kategoriId: b.kategoriId,
      kategori: b.kategori,
      judul: b.judul,
      slug: slugifyText(b.slug, `berita-${b.id}`),
      headline: b.headline,
      penulis: b.penulis,
      hari: b.hari,
      tanggal: b.tanggal,
      jam: b.jam,
      dibaca: b.dibaca,
      gambar: b.gambar.slice(0, 500),
      keteranganGambar: b.keteranganGambar,
      ringkasan: b.ringkasan,
      isi: b.isi,
      tag: b.tag,
      authorUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (b.kutipan) data.kutipan = b.kutipan;
    batch.set(ref, data);
    writeCount++;
  });

  AGENDA_LIST.forEach((ag) => {
    const docId = `seed-agd-${ag.id}`;
    if (existingAgdIds.has(docId)) return;
    const ref = doc(db, 'agendas', docId);
    batch.set(ref, {
      tema: ag.tema,
      slug: slugifyText(ag.slug, `agenda-${ag.id}`),
      tglMulai: ag.tglMulai,
      tglSelesai: ag.tglSelesai,
      day: ag.day,
      monthYear: ag.monthYear,
      tempat: ag.tempat,
      jam: ag.jam,
      pengirim: ag.pengirim,
      deskripsi: ag.deskripsi,
      authorUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    writeCount++;
  });

  ALBUM_LIST.forEach((alb) => {
    const docId = `seed-alb-${alb.id}`;
    if (existingAlbIds.has(docId)) return;
    const ref = doc(db, 'albums', docId);
    batch.set(ref, {
      judul: alb.judul,
      slug: slugifyText(alb.slug, `album-${alb.id}`),
      gambar: alb.gambar.slice(0, 500),
      tanggal: alb.tanggal,
      hits: alb.hits,
      keterangan: alb.keterangan,
      fotos: alb.fotos.map((f) => ({
        id: f.id,
        judul: f.judul,
        keterangan: f.keterangan,
        gambar: f.gambar.slice(0, 500),
      })),
      authorUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    writeCount++;
  });

  PENDUDUK_LIST.forEach((p) => {
    const docId = `seed-wrg-${p.id}`;
    if (existingResIds.has(docId)) return;
    const ref = doc(db, 'residents', docId);
    batch.set(ref, {
      noKk: p.noKk,
      nik: p.nik,
      nama: p.nama,
      jk: p.jk,
      tempatLahir: p.tempatLahir,
      tglLahir: p.tglLahir,
      agama: p.agama,
      pendidikan: p.pendidikan,
      pekerjaan: p.pekerjaan,
      statusNikah: p.statusNikah,
      alamat: p.alamat,
      rt: p.rt,
      rw: p.rw,
      dusun: p.dusun,
      authorUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    writeCount++;
  });

  if (!existingSettingsSnap.exists()) {
    batch.set(doc(db, 'siteSettings', 'main'), {
      nama: IDENTITAS.nama,
      kecamatan: IDENTITAS.kecamatan,
      deskripsi: IDENTITAS.deskripsi,
      alamat: IDENTITAS.alamat,
      telp: IDENTITAS.telp,
      email: IDENTITAS.email,
      jamLayanan: IDENTITAS.jamLayanan,
      sambutanJudul: SAMBUTAN_KADES.judul,
      sambutanSubjudul: SAMBUTAN_KADES.subjudul || 'Kepala Desa Bogor Selatan',
      sambutanIsi: SAMBUTAN_KADES.isi,
      noPenting: NO_PENTING_LIST,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    writeCount++;
  }

  if (writeCount === 0) return;

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}
