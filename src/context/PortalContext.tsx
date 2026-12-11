import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  AGENDA_LIST,
  ALBUM_LIST,
  BERITA_LIST,
  IDENTITAS,
  NO_PENTING_LIST,
  SAMBUTAN_KADES,
} from '../data/portalData';
import { auth, signInAdminWithGoogle, signOutAdminAccount } from '../lib/firebase';
import {
  FirestoreAgenda,
  FirestoreAlbum,
  FirestoreArticle,
  SiteSettingsData,
  checkIsUserAdmin,
  fetchPublicPortalData,
} from '../lib/portalService';

interface PortalContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecking: boolean;
  signingIn: boolean;
  authError: string | null;
  portalNotice: string | null;
  loginWithGoogle: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
  articles: FirestoreArticle[];
  agendas: FirestoreAgenda[];
  albums: FirestoreAlbum[];
  settings: SiteSettingsData;
  hasFirestoreArticles: boolean;
  hasFirestoreAgendas: boolean;
  hasFirestoreAlbums: boolean;
  hasFirestoreSettings: boolean;
  loadingPortal: boolean;
  refreshPortalData: () => Promise<void>;
}

const DEFAULT_SETTINGS: SiteSettingsData = {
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
};

const FALLBACK_ARTICLES: FirestoreArticle[] = BERITA_LIST.map((b) => ({
  ...b,
  docId: `static-${b.id}`,
}));

const FALLBACK_AGENDAS: FirestoreAgenda[] = AGENDA_LIST.map((ag) => ({
  ...ag,
  docId: `static-${ag.id}`,
}));

const FALLBACK_ALBUMS: FirestoreAlbum[] = ALBUM_LIST.map((alb) => ({
  ...alb,
  docId: `static-${alb.id}`,
}));

const PortalContext = createContext<PortalContextValue | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [portalNotice, setPortalNotice] = useState<string | null>(null);

  const [articles, setArticles] = useState<FirestoreArticle[]>(FALLBACK_ARTICLES);
  const [agendas, setAgendas] = useState<FirestoreAgenda[]>(FALLBACK_AGENDAS);
  const [albums, setAlbums] = useState<FirestoreAlbum[]>(FALLBACK_ALBUMS);
  const [settings, setSettings] = useState<SiteSettingsData>(DEFAULT_SETTINGS);

  const [hasFirestoreArticles, setHasFirestoreArticles] = useState(false);
  const [hasFirestoreAgendas, setHasFirestoreAgendas] = useState(false);
  const [hasFirestoreAlbums, setHasFirestoreAlbums] = useState(false);
  const [hasFirestoreSettings, setHasFirestoreSettings] = useState(false);
  const [loadingPortal, setLoadingPortal] = useState(true);

  const refreshPortalData = useCallback(async () => {
    setLoadingPortal(true);
    setPortalNotice(null);
    try {
      const data = await fetchPublicPortalData();
      if (data.rulesPending) {
        setPortalNotice(
          'Aturan Firestore Rules pada proyek web-desa-80ea4 belum dipublikasikan. Salin isi firestore.rules lalu tempel & klik Publish di Firebase Console -> Firestore Database -> Rules.'
        );
      }
      setHasFirestoreArticles(data.articles.length > 0);
      setHasFirestoreAgendas(data.agendas.length > 0);
      setHasFirestoreAlbums(data.albums.length > 0);
      setHasFirestoreSettings(Boolean(data.settings));

      setArticles(data.articles.length > 0 ? data.articles : FALLBACK_ARTICLES);
      setAgendas(data.agendas.length > 0 ? data.agendas : FALLBACK_AGENDAS);
      setAlbums(data.albums.length > 0 ? data.albums : FALLBACK_ALBUMS);
      setSettings(data.settings || DEFAULT_SETTINGS);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('Missing or insufficient permissions') || msg.includes('permission-denied')) {
        setPortalNotice(
          'Aturan Firestore Rules pada proyek web-desa-80ea4 belum dipublikasikan. Salin isi firestore.rules lalu tempel & klik Publish di Firebase Console -> Firestore Database -> Rules.'
        );
      } else {
        console.warn('Menggunakan data awal portal karena Firestore belum dapat diakses:', msg);
      }
    } finally {
      setLoadingPortal(false);
    }
  }, []);

  useEffect(() => {
    void refreshPortalData();
  }, [refreshPortalData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      setAdminChecking(true);
      try {
        const ok = await checkIsUserAdmin(nextUser.uid, nextUser.email, nextUser.emailVerified);
        setIsAdmin(ok);
      } catch (err) {
        console.error('Gagal memeriksa status admin:', err);
        setIsAdmin(false);
      } finally {
        setAdminChecking(false);
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (signingIn) return;
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      const rawMessage = err instanceof Error ? err.message : String(err);
      console.error('Google Sign-In Error:', code || rawMessage, err);

      if (code === 'auth/popup-closed-by-user' || rawMessage.includes('popup-closed-by-user')) {
        setAuthError('Jendela login Google ditutup sebelum proses masuk selesai. Silakan coba lagi.');
      } else if (code === 'auth/popup-blocked' || rawMessage.includes('popup-blocked')) {
        setAuthError(
          'Pop-up login diblokir oleh browser atau frame pratinjau. Izinkan pop-up di bilah alamat browser, atau klik "Buka di Tab Baru" di bawah. (Kode: auth/popup-blocked)'
        );
      } else if (code === 'auth/cancelled-popup-request') {
        setAuthError(
          'Permintaan pop-up login sebelumnya terbatalkan. Tunggu sebentar lalu klik masuk satu kali saja. (Kode: auth/cancelled-popup-request)'
        );
      } else if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setAuthError(
          `Domain "${host}" belum terdaftar di Authorized Domains Firebase Authentication. Tambahkan domain ini di Firebase Console -> Authentication -> Settings. (Kode: auth/unauthorized-domain)`
        );
      } else if (code === 'auth/configuration-not-found' || rawMessage.includes('CONFIGURATION_NOT_FOUND')) {
        setAuthError(
          'Firebase Authentication belum diaktifkan di proyek ini. Buka Firebase Console -> Authentication -> klik "Get started" -> aktifkan penyedia login Google. (Kode: auth/configuration-not-found)'
        );
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Login Google belum diaktifkan pada proyek Firebase ini. Aktifkan provider Google di Firebase Console -> Authentication -> Sign-in method. (Kode: auth/operation-not-allowed)'
        );
      } else if (code === 'auth/network-request-failed') {
        setAuthError(
          'Koneksi ke server autentikasi Google gagal. Periksa internet atau nonaktifkan pemblokir skrip/cookie pihak ketiga. (Kode: auth/network-request-failed)'
        );
      } else {
        setAuthError(
          `Gagal masuk dengan Google (${code || 'auth/error'}). Jika dibuka di dalam pratinjau, coba buka aplikasi di Tab Baru atau izinkan pop-up & cookie pihak ketiga.`
        );
      }
    } finally {
      setSigningIn(false);
    }
  }, [signingIn]);

  const logoutAdmin = useCallback(async () => {
    setAuthError(null);
    await signOutAdminAccount();
  }, []);

  return (
    <PortalContext.Provider
      value={{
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
        loadingPortal,
        refreshPortalData,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal harus digunakan di dalam PortalProvider');
  }
  return ctx;
}
