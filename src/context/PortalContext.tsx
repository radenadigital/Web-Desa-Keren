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
  authError: string | null;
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
  const [authError, setAuthError] = useState<string | null>(null);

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
    try {
      const data = await fetchPublicPortalData();
      setHasFirestoreArticles(data.articles.length > 0);
      setHasFirestoreAgendas(data.agendas.length > 0);
      setHasFirestoreAlbums(data.albums.length > 0);
      setHasFirestoreSettings(Boolean(data.settings));

      setArticles(data.articles.length > 0 ? data.articles : FALLBACK_ARTICLES);
      setAgendas(data.agendas.length > 0 ? data.agendas : FALLBACK_AGENDAS);
      setAlbums(data.albums.length > 0 ? data.albums : FALLBACK_ALBUMS);
      setSettings(data.settings || DEFAULT_SETTINGS);
    } catch (err) {
      console.error('Gagal memuat data portal dari Firestore:', err);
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
    setAuthError(null);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Jendela login Google ditutup sebelum selesai.');
      } else {
        setAuthError('Gagal masuk dengan Google. Pastikan pop-up diizinkan pada browser.');
      }
    }
  }, []);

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
        authError,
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
