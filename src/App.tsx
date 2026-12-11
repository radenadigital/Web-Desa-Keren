import React, { useEffect, useRef, useState } from 'react';
import {
  IDENTITAS,
  IMG_BALAI,
  KATEGORI_LIST,
  MAIN_MENUS,
  RouteView,
  SAMBUTAN_KADES,
  TOP_LINKS,
  VIDEO_LIST,
  getMenuIconName,
} from './data/portalData';
import { usePortal } from './context/PortalContext';
import { AdminPortal } from './components/AdminPortal';
import { DesaIcon } from './components/Icons';
import { InnerPages } from './components/InnerPages';
import { PengaduanWidget } from './components/PengaduanWidget';

function formatTanggalHariIni(): string {
  const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const bulan = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  const now = new Date();
  return `${hari[now.getDay()]}, ${now.getDate()} ${bulan[now.getMonth()]} ${now.getFullYear()}`;
}

export default function App() {
  const { user, isAdmin, articles, agendas, albums, settings } = usePortal();
  const [route, setRoute] = useState<RouteView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === '1' || params.get('page') === 'admin') {
        return { page: 'admin' };
      }
    }
    return { page: 'home' };
  });
  const [scrolled, setScrolled] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openAccordionId, setOpenAccordionId] = useState<number | null>(null);
  const [openDesktopMenuId, setOpenDesktopMenuId] = useState<number | null>(null);

  // Hero slider state
  const headlineSlides = articles.filter((b) => b.headline);
  const effectiveHeadlineSlides = headlineSlides.length > 0 ? headlineSlides : articles.slice(0, 2);
  const [slideIdx, setSlideIdx] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);
  const touchStartX = useRef(0);

  // Sidebar tabs state
  const [activeTab, setActiveTab] = useState<'terbaru' | 'populer' | 'acak'>('terbaru');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const hamburgerRef = useRef<HTMLButtonElement | null>(null);
  const drawerCloseRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // WhatsApp popup modal state
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [waNama, setWaNama] = useState('');
  const [waDesa, setWaDesa] = useState('');
  const [waTopik, setWaTopik] = useState('Konsultasi Desain Website Desa');
  const [waPesanCustom, setWaPesanCustom] = useState<string | null>(null);
  const [waCopied, setWaCopied] = useState(false);
  const waTriggerRef = useRef<HTMLButtonElement | null>(null);
  const waCloseRef = useRef<HTMLButtonElement | null>(null);

  const navigate = (nextRoute: RouteView) => {
    setRoute(nextRoute);
    setDrawerOpen(false);
    setOpenDesktopMenuId(null);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 12);
      setShowBackTop(y > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDesktopMenuId(null);
        if (searchOpen) {
          setSearchOpen(false);
        }
        if (drawerOpen) {
          setDrawerOpen(false);
          setTimeout(() => hamburgerRef.current?.focus(), 20);
        }
        if (waModalOpen) {
          setWaModalOpen(false);
          setTimeout(() => waTriggerRef.current?.focus(), 20);
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, searchOpen, waModalOpen]);

  useEffect(() => {
    if (drawerOpen || waModalOpen) {
      document.body.style.overflow = 'hidden';
      if (drawerOpen) {
        setTimeout(() => drawerCloseRef.current?.focus(), 20);
      } else if (waModalOpen) {
        setTimeout(() => waCloseRef.current?.focus(), 20);
      }
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen, waModalOpen]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    }
  }, [searchOpen]);

  // 6.5s crossfade auto-advance
  useEffect(() => {
    if (route.page !== 'home' || sliderPaused || effectiveHeadlineSlides.length <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % effectiveHeadlineSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [route.page, sliderPaused, effectiveHeadlineSlides.length]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate({ page: 'hasilcari', kata: searchQuery.trim() });
  };

  const quickMenus = MAIN_MENUS.filter((m) => m.route.page !== 'home').slice(0, 6);
  const latestHeroNews = articles.slice(0, 4);
  const pengumumanNews = articles.filter((b) => b.kategoriId === 1).slice(0, 3);
  const popularNews = [...articles].sort((a, b) => b.dibaca - a.dibaca).slice(0, 5);
  const randomNews = articles.slice(0, 5);
  const sambutanExcerpt = settings.sambutanIsi.join(' ').slice(0, 520).trim() + '...';

  const isMenuActive = (item: (typeof MAIN_MENUS)[number]) => {
    if (item.route.page === route.page) {
      if (item.route.page === 'detailmenu' && route.page === 'detailmenu') {
        return (
          item.route.slug === route.slug ||
          Boolean(item.submenus?.some((s) => s.route.page === 'detailmenu' && s.route.slug === route.slug))
        );
      }
      return true;
    }
    return false;
  };

  const tabOrder: ('terbaru' | 'populer' | 'acak')[] = ['terbaru', 'populer', 'acak'];
  const handleTabKeyDown = (e: React.KeyboardEvent, currentIndex: number) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (currentIndex + 1) % tabOrder.length;
    else if (e.key === 'ArrowLeft') next = (currentIndex - 1 + tabOrder.length) % tabOrder.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabOrder.length - 1;

    if (next !== null) {
      e.preventDefault();
      setActiveTab(tabOrder[next]);
      tabRefs.current[next]?.focus();
    }
  };

  const SidebarColumn = (
    <aside className="flex flex-col gap-6" aria-label="Bilah samping informasi desa">
      {/* Banner Info */}
      <div className="rounded-[10px] overflow-hidden border border-[var(--line)] bg-[var(--sawah-dark)] text-white">
        <button
          type="button"
          onClick={() =>
            agendas[0]
              ? navigate({ page: 'lihatdetailagenda', slug: agendas[0].slug })
              : navigate({ page: 'detailagenda' })
          }
          className="w-full text-left border-0 p-0 bg-transparent cursor-pointer block"
        >
          <div className="relative aspect-[16/9]">
            <img src={IMG_BALAI} alt="Layanan e-KTP & KK Keliling di Balai Desa" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f2f24]/95 via-[#0f2f24]/45 to-transparent flex flex-col justify-end p-4">
              <span className="text-[0.74rem] font-bold uppercase tracking-wider text-[var(--padi)]">
                Layanan Terpadu Desa
              </span>
              <strong className="font-[family-name:var(--font-serif)] text-[1.08rem] font-normal leading-snug text-white">
                Perekaman e-KTP &amp; Pembaruan KK Gratis
              </strong>
            </div>
          </div>
        </button>
      </div>

      {/* Accessible Tabs */}
      <section className="rounded-[10px] border border-[var(--line)] bg-white overflow-hidden" aria-label="Sorotan berita">
        <div className="grid grid-cols-3 bg-[var(--kabut)] border-b border-[var(--line)]" role="tablist" aria-label="Filter daftar berita">
          {[
            { id: 'terbaru' as const, label: 'Terbaru' },
            { id: 'populer' as const, label: 'Terpopuler' },
            { id: 'acak' as const, label: 'Acak' },
          ].map((tab, idx) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`py-3 px-2 border-0 border-b-[3px] text-[0.88rem] font-bold cursor-pointer transition-colors ${
                  selected
                    ? 'bg-white text-[var(--sawah)] border-b-[var(--padi)]'
                    : 'bg-transparent text-[var(--ink-soft)] border-b-transparent hover:text-[var(--ink)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-4" role="tabpanel">
          <ul className="list-none m-0 p-0 divide-y divide-[var(--kabut)]">
            {(activeTab === 'terbaru'
              ? articles.slice(0, 5)
              : activeTab === 'populer'
                ? popularNews
                : randomNews
            ).map((item) => (
              <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'detailberita', slug: item.slug })}
                  className="w-full flex gap-3 text-left bg-transparent border-0 p-0 cursor-pointer group"
                >
                  <span className="w-[64px] h-[52px] rounded-[6px] overflow-hidden shrink-0 bg-[var(--sawah-dark)]">
                    {item.gambar ? (
                      <img src={item.gambar} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    ) : (
                      <span className="block desa-noimg desa-noimg-thumb" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex flex-col justify-center">
                    <span className="text-[0.9rem] font-semibold leading-snug text-[var(--ink)] group-hover:text-[var(--sawah)] line-clamp-2">
                      {item.judul}
                    </span>
                    <span className="text-[0.78rem] text-[var(--ink-soft)] mt-0.5 tabular-nums">
                      {activeTab === 'populer' ? `${item.dibaca} pembaca` : item.tanggal}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Kategori */}
      <section className="rounded-[10px] border border-[var(--line)] bg-white p-5">
        <h3 className="m-0 mb-3.5 pb-2.5 font-[family-name:var(--font-serif)] text-[1.18rem] font-normal border-b-2 border-[var(--padi-soft)]">
          Kategori informasi
        </h3>
        <div className="flex flex-wrap gap-2">
          {KATEGORI_LIST.map((kat) => {
            const count = articles.filter((b) => b.kategoriId === kat.id).length;
            return (
              <button
                key={kat.id}
                type="button"
                onClick={() => navigate({ page: 'detailkategori', id: kat.id })}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-[var(--kabut)] border border-[var(--line)] text-[0.85rem] font-semibold text-[var(--ink)] hover:bg-[var(--padi-soft)] hover:border-[var(--padi)] cursor-pointer transition-colors"
              >
                <span>{kat.nama}</span>
                <span className="text-[0.76rem] font-bold text-[var(--sawah)] tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Form Pengaduan Masyarakat */}
      <PengaduanWidget />

      {/* Nomor Telepon Penting */}
      <section className="rounded-[10px] border border-[var(--line)] bg-white p-5">
        <h3 className="m-0 mb-3.5 pb-2.5 font-[family-name:var(--font-serif)] text-[1.18rem] font-normal border-b-2 border-[var(--padi-soft)]">
          Nomor telepon penting
        </h3>
        <ul className="list-none m-0 p-0 divide-y divide-[var(--kabut)]">
          {settings.noPenting.map((np) => (
            <li
              key={`${np.nama}-${np.telp}`}
              className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 py-2.5 first:pt-0 last:pb-0"
            >
              <span className="text-[0.88rem] font-semibold text-[var(--ink)]">{np.nama}</span>
              <a
                href={`tel:${np.telp.replace(/[^0-9+]/g, '')}`}
                className="inline-flex items-center gap-1.5 text-[0.86rem] font-bold text-[var(--sawah)] hover:underline whitespace-nowrap tabular-nums"
              >
                <DesaIcon name="phone" className="w-3.5 h-3.5 shrink-0" />
                <span>{np.telp}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <a className="desa-skip-link" href="#konten-utama">
        Lewati ke konten utama
      </a>

      {/* Header */}
      <header className="w-full">
        {/* Dark Top Bar */}
        <div className="bg-[var(--sawah-deep)] text-white/90 text-[0.84rem] border-b border-white/10">
          <div className="desa-container flex items-center justify-between gap-4 min-h-[38px] py-1.5">
            <div className="flex items-center flex-wrap gap-4">
              <span className="inline-flex items-center gap-1.5 text-[var(--padi-soft)] font-medium">
                <DesaIcon name="calendar" className="w-3.5 h-3.5 text-[var(--padi)]" />
                <span>{formatTanggalHariIni()}</span>
              </span>
              <nav className="hidden md:block" aria-label="Navigasi atas">
                <ul className="flex items-center gap-4 list-none m-0 p-0">
                  {TOP_LINKS.map((tl) => (
                    <li key={tl.label}>
                      <button
                        type="button"
                        onClick={() => navigate(tl.route)}
                        className="text-white/85 hover:text-[var(--padi)] font-medium bg-transparent border-0 p-0 cursor-pointer"
                      >
                        {tl.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5" aria-label="Media sosial desa">
                {IDENTITAS.socials.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={soc.label}
                    title={soc.label}
                    className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-white/10 text-white/85 hover:bg-[var(--padi)] hover:text-[var(--ink)] transition-colors"
                  >
                    <DesaIcon name={soc.id} className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'admin' })}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] bg-[var(--padi)] text-[var(--ink)] hover:bg-[#f0c24d] text-[0.78rem] font-bold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <DesaIcon name={user && isAdmin ? 'settings' : 'lock'} className="w-3.5 h-3.5" />
                <span>{user && isAdmin ? 'Dashboard Admin' : 'Login Admin'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sticky White Main Navbar */}
        <div
          className={`sticky top-0 z-40 bg-white border-b border-[var(--line)] transition-shadow ${
            scrolled ? 'shadow-[0_6px_22px_rgba(15,47,36,0.12)]' : ''
          }`}
        >
          <div className="desa-container flex items-center justify-between gap-5 min-h-[74px]">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="inline-flex items-center gap-3 shrink-0 bg-transparent border-0 p-0 cursor-pointer text-left"
              aria-label={`Beranda ${settings.nama}`}
            >
              <span className="w-10 h-10 rounded-[8px] bg-[var(--sawah)] text-[var(--padi)] flex items-center justify-center font-[family-name:var(--font-serif)] text-[1.25rem]">
                B
              </span>
              <span className="font-[family-name:var(--font-serif)] text-[1.35rem] text-[var(--sawah-deep)] whitespace-nowrap">
                {settings.nama}
              </span>
            </button>

            <nav className="hidden lg:flex flex-1 justify-end" aria-label="Menu utama">
              <ul className="flex items-center gap-1 list-none m-0 p-0">
                {MAIN_MENUS.map((m) => {
                  const hasSub = Boolean(m.submenus && m.submenus.length > 0);
                  const active = isMenuActive(m);
                  const isOpen = openDesktopMenuId === m.id;
                  return (
                    <li
                      key={m.id}
                      className="relative group"
                      onMouseEnter={() => hasSub && setOpenDesktopMenuId(m.id)}
                      onMouseLeave={() => hasSub && setOpenDesktopMenuId(null)}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (hasSub) {
                            setOpenDesktopMenuId(isOpen ? null : m.id);
                          } else {
                            navigate(m.route);
                          }
                        }}
                        aria-haspopup={hasSub ? 'true' : undefined}
                        aria-expanded={hasSub ? isOpen : undefined}
                        className={`relative inline-flex items-center gap-1.5 px-3.5 py-3 text-[0.94rem] font-semibold whitespace-nowrap shrink-0 bg-transparent border-0 cursor-pointer transition-colors ${
                          active ? 'text-[var(--sawah)]' : 'text-[var(--ink)] hover:text-[var(--sawah)]'
                        }`}
                      >
                        <span>{m.label}</span>
                        {hasSub && (
                          <DesaIcon
                            name="chevron-down"
                            className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          />
                        )}
                        <span
                          className={`absolute left-3.5 right-3.5 bottom-1 h-[3px] bg-[var(--padi)] rounded-sm transition-transform origin-left ${
                            active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {hasSub && isOpen && (
                        <ul className="absolute left-0 top-full min-w-[235px] bg-white border border-[var(--line)] border-t-[3px] border-t-[var(--padi)] rounded-b-[10px] shadow-[var(--shadow-md)] list-none m-0 py-2 z-50">
                          {m.submenus!.map((sub) => (
                            <li key={sub.label}>
                              <button
                                type="button"
                                onClick={() => navigate(sub.route)}
                                className="w-full text-left block px-4 py-2 text-[0.9rem] font-medium text-[var(--ink)] hover:bg-[var(--kabut)] hover:text-[var(--sawah)] bg-transparent border-0 cursor-pointer"
                              >
                                {sub.label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Buka pencarian berita"
                aria-expanded={searchOpen}
                className="w-[42px] h-[42px] rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)] hover:bg-[var(--kabut)] hover:border-[var(--sawah)] hover:text-[var(--sawah)] inline-flex items-center justify-center cursor-pointer"
              >
                <DesaIcon name="search" className="w-[18px] h-[18px]" />
              </button>

              <button
                ref={hamburgerRef}
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Buka menu navigasi"
                aria-expanded={drawerOpen}
                className="lg:hidden w-[42px] h-[42px] rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)] hover:bg-[var(--kabut)] inline-flex items-center justify-center cursor-pointer"
              >
                <DesaIcon name="menu" className="w-[18px] h-[18px]" />
              </button>
            </div>
          </div>

          {/* Search Panel */}
          {searchOpen && (
            <div className="border-t border-[var(--line)] bg-[var(--kabut)] py-4">
              <div className="desa-container">
                <form onSubmit={handleSearchSubmit} className="flex gap-2.5 max-w-[720px] mx-auto" role="search">
                  <label htmlFor="desa-search-input" className="sr-only">
                    Kata kunci pencarian berita
                  </label>
                  <input
                    ref={searchInputRef}
                    id="desa-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari kabar desa, pengumuman, atau agenda (misal: panen, e-KTP)..."
                    className="flex-1 h-[44px] px-4 rounded-[6px] border border-[var(--line)] bg-white text-[0.96rem] text-[var(--ink)]"
                    required
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 h-[44px] rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white font-semibold border-0 cursor-pointer shrink-0"
                  >
                    <DesaIcon name="search" className="w-4 h-4" />
                    <span>Cari</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Running Text Informasi Prototipe & Penawaran */}
      <div
        className="bg-[var(--padi-soft)] border-b border-[var(--padi)]/55 text-[var(--ink)] text-[0.86rem]"
        role="region"
        aria-label="Informasi prototipe dan kontak layanan desain website"
      >
        <div className="desa-container flex items-center gap-3 py-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] bg-[var(--sawah)] text-[var(--padi-soft)] text-[0.75rem] font-bold uppercase tracking-wider shrink-0">
            <DesaIcon name="info" className="w-3.5 h-3.5 text-[var(--padi)]" />
            <span>Info</span>
          </span>
          <div className="desa-ticker-wrap flex-1 overflow-hidden min-w-0">
            <div className="desa-ticker-track">
              <div className="inline-flex items-center gap-6 pr-10 whitespace-nowrap">
                <span>
                  Website ini merupakan <strong>Prototype</strong> (hanya contoh); informasi di dalamnya juga hanya contoh, apabila ada kesamaan tempat, nama, waktu, dan lainnya hanya kebetulan belaka.
                </span>
                <span className="text-[var(--genteng)] font-bold" aria-hidden="true">
                  •
                </span>
                <span>
                  Tertarik Desain Website ini? Hubungi <strong>Radena Digital</strong>{' '}
                  <button
                    ref={waTriggerRef}
                    type="button"
                    onClick={() => setWaModalOpen(true)}
                    className="inline-flex items-center gap-1 font-bold text-[var(--sawah)] underline decoration-[var(--padi)] decoration-2 underline-offset-2 hover:text-[var(--sawah-deep)] bg-transparent border-0 p-0 cursor-pointer"
                  >
                    <DesaIcon name="whatsapp" className="w-3.5 h-3.5 text-[#1b7a43]" />
                    <span>Hp. 0858-1139-1953</span>
                  </button>
                </span>
              </div>
              <div className="desa-ticker-clone inline-flex items-center gap-6 pr-10 whitespace-nowrap" aria-hidden="true">
                <span>
                  Website ini merupakan <strong>Prototype</strong> (hanya contoh); informasi di dalamnya juga hanya contoh, apabila ada kesamaan tempat, nama, waktu, dan lainnya hanya kebetulan belaka.
                </span>
                <span className="text-[var(--genteng)] font-bold">•</span>
                <span>
                  Tertarik Desain Website ini? Hubungi <strong>Radena Digital</strong>{' '}
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setWaModalOpen(true)}
                    className="inline-flex items-center gap-1 font-bold text-[var(--sawah)] underline decoration-[var(--padi)] decoration-2 underline-offset-2 hover:text-[var(--sawah-deep)] bg-transparent border-0 p-0 cursor-pointer"
                  >
                    <DesaIcon name="whatsapp" className="w-3.5 h-3.5 text-[#1b7a43]" />
                    <span>Hp. 0858-1139-1953</span>
                  </button>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 bg-[#0f2f24]/55 z-50"
            onClick={() => {
              setDrawerOpen(false);
              setTimeout(() => hamburgerRef.current?.focus(), 20);
            }}
          />
          <aside
            className="fixed top-0 right-0 bottom-0 w-[320px] max-w-[86vw] bg-white z-50 flex flex-col shadow-2xl overflow-y-auto"
            aria-label="Menu navigasi ponsel"
          >
            <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--line)] bg-[var(--kabut)]">
              <span className="font-[family-name:var(--font-serif)] text-[1.15rem] text-[var(--sawah-deep)]">
                Menu Navigasi
              </span>
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setTimeout(() => hamburgerRef.current?.focus(), 20);
                }}
                aria-label="Tutup menu navigasi"
                className="w-[42px] h-[42px] rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)] inline-flex items-center justify-center cursor-pointer"
              >
                <DesaIcon name="close" className="w-[18px] h-[18px]" />
              </button>
            </div>

            <div className="p-4 border-b border-[var(--line)]">
              <form onSubmit={handleSearchSubmit} className="flex gap-2" role="search">
                <label htmlFor="desa-mob-search" className="sr-only">
                  Cari berita desa
                </label>
                <input
                  id="desa-mob-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kabar desa..."
                  className="flex-1 min-w-0 h-[42px] px-3 rounded-[6px] border border-[var(--line)] text-[0.92rem]"
                  required
                />
                <button
                  type="submit"
                  aria-label="Jalankan pencarian"
                  className="w-[42px] h-[42px] rounded-[6px] border border-[var(--line)] bg-white inline-flex items-center justify-center cursor-pointer shrink-0"
                >
                  <DesaIcon name="search" className="w-4 h-4" />
                </button>
              </form>
            </div>

            <nav aria-label="Daftar menu ponsel">
              <ul className="list-none m-0 py-2 px-0">
                {MAIN_MENUS.map((mm) => {
                  const hasSub = Boolean(mm.submenus && mm.submenus.length > 0);
                  const expanded = openAccordionId === mm.id;
                  return (
                    <li key={mm.id} className="border-b border-[var(--kabut)]">
                      {hasSub ? (
                        <>
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => navigate(mm.route)}
                              className="flex-1 text-left px-4 py-3 font-semibold text-[var(--ink)] bg-transparent border-0 cursor-pointer"
                            >
                              {mm.label}
                            </button>
                            <button
                              type="button"
                              aria-expanded={expanded}
                              aria-label={`Buka submenu ${mm.label}`}
                              onClick={() => setOpenAccordionId(expanded ? null : mm.id)}
                              className="w-[46px] h-[46px] inline-flex items-center justify-center bg-transparent border-0 cursor-pointer"
                            >
                              <DesaIcon
                                name="chevron-down"
                                className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                              />
                            </button>
                          </div>
                          {expanded && (
                            <ul className="list-none m-0 py-1.5 pl-6 bg-[var(--kabut)]">
                              {mm.submenus!.map((sub) => (
                                <li key={sub.label}>
                                  <button
                                    type="button"
                                    onClick={() => navigate(sub.route)}
                                    className="w-full text-left px-3 py-2 text-[0.92rem] text-[var(--ink)] bg-transparent border-0 cursor-pointer"
                                  >
                                    {sub.label}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate(mm.route)}
                          className="w-full text-left px-4 py-3 font-semibold text-[var(--ink)] bg-transparent border-0 cursor-pointer"
                        >
                          {mm.label}
                        </button>
                      )}
                    </li>
                  );
                })}
                <li className="border-b border-[var(--kabut)]">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'admin' })}
                    className="w-full text-left px-4 py-3 font-bold text-[var(--sawah)] bg-[var(--kabut)]/50 border-0 cursor-pointer inline-flex items-center gap-2"
                  >
                    <DesaIcon name={user && isAdmin ? 'settings' : 'lock'} className="w-4 h-4" />
                    <span>{user && isAdmin ? 'Dashboard Admin' : 'Login Admin Desa'}</span>
                  </button>
                </li>
              </ul>
            </nav>
          </aside>
        </>
      )}

      {/* Main Content */}
      <main id="konten-utama" className="flex-1" tabIndex={-1}>
        {route.page === 'home' ? (
          <>
            {/* Hero Section */}
            <section className="bg-[var(--sawah-dark)] desa-bg-contour-light pt-6 md:pt-8 pb-14 md:pb-16 text-white">
              <div className="desa-container">
                <div className="grid grid-cols-1 lg:grid-cols-[1.85fr_1fr] gap-6 items-stretch">
                  {/* Left Slider */}
                  <div
                    className="relative rounded-[14px] overflow-hidden bg-[var(--sawah-deep)] shadow-[0_18px_40px_rgba(8,26,20,0.35)] aspect-[4/5] md:aspect-auto md:min-h-[440px]"
                    onMouseEnter={() => setSliderPaused(true)}
                    onMouseLeave={() => setSliderPaused(false)}
                    onFocus={() => setSliderPaused(true)}
                    onBlur={() => setSliderPaused(false)}
                    onTouchStart={(e) => {
                      touchStartX.current = e.changedTouches[0].screenX;
                    }}
                    onTouchEnd={(e) => {
                      const diff = touchStartX.current - e.changedTouches[0].screenX;
                      if (Math.abs(diff) > 40) {
                        setSlideIdx((prev) =>
                          diff > 0
                            ? (prev + 1) % effectiveHeadlineSlides.length
                            : (prev - 1 + effectiveHeadlineSlides.length) % effectiveHeadlineSlides.length
                        );
                      }
                    }}
                  >
                    {effectiveHeadlineSlides.map((s, idx) => {
                      const isActive = idx === slideIdx % effectiveHeadlineSlides.length;
                      return (
                        <article
                          key={s.id}
                          aria-hidden={!isActive}
                          className={`absolute inset-0 transition-opacity duration-700 ${
                            isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                          }`}
                        >
                          <img
                            src={s.gambar}
                            alt={s.judul}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover block"
                          />
                          <div
                            className="absolute inset-0 bg-gradient-to-t from-[#0f2f24]/95 via-[#0f2f24]/45 to-[#0f2f24]/10"
                            aria-hidden="true"
                          />
                          <div className={`absolute inset-x-0 bottom-0 p-5 md:p-8 pb-11 ${isActive ? 'desa-hero-rise' : ''}`}>
                            <button
                              type="button"
                              onClick={() => navigate({ page: 'detailkategori', id: s.kategoriId })}
                              className="inline-block px-3 py-1 rounded-[4px] bg-[var(--genteng)] hover:bg-[#a73120] text-white text-[0.76rem] font-bold uppercase tracking-wider mb-3 border-0 cursor-pointer"
                            >
                              {s.kategori}
                            </button>
                            <h1 className="m-0 mb-3 font-[family-name:var(--font-serif)] text-[1.45rem] md:text-[2.1rem] leading-[1.2] font-normal text-white text-balance">
                              <button
                                type="button"
                                onClick={() => navigate({ page: 'detailberita', slug: s.slug })}
                                className="text-left text-white hover:text-[var(--padi-soft)] bg-transparent border-0 p-0 cursor-pointer"
                              >
                                {s.judul}
                              </button>
                            </h1>
                            <div className="flex flex-wrap gap-4 text-[0.86rem] text-white/85">
                              <span className="inline-flex items-center gap-1.5">
                                <DesaIcon name="user" className="w-4 h-4" />
                                {s.penulis}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <DesaIcon name="calendar" className="w-4 h-4" />
                                {s.tanggal}
                              </span>
                            </div>
                          </div>
                        </article>
                      );
                    })}

                    <div className="absolute top-4 right-4 flex gap-2 z-20">
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIdx(
                            (prev) =>
                              (prev - 1 + effectiveHeadlineSlides.length) %
                              effectiveHeadlineSlides.length
                          )
                        }
                        aria-label="Slide sebelumnya"
                        className="w-[38px] h-[38px] rounded-full border border-white/30 bg-[#0f2f24]/70 hover:bg-[var(--padi)] hover:text-[var(--ink)] text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <DesaIcon name="chevron-left" className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIdx((prev) => (prev + 1) % effectiveHeadlineSlides.length)
                        }
                        aria-label="Slide berikutnya"
                        className="w-[38px] h-[38px] rounded-full border border-white/30 bg-[#0f2f24]/70 hover:bg-[var(--padi)] hover:text-[var(--ink)] text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <DesaIcon name="chevron-right" className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="absolute left-5 md:left-8 bottom-4 flex gap-2 z-20" role="tablist" aria-label="Pilih slide berita utama">
                      {effectiveHeadlineSlides.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSlideIdx(idx)}
                          aria-label={`Tampilkan slide ${idx + 1}`}
                          aria-pressed={idx === slideIdx % effectiveHeadlineSlides.length}
                          className={`h-2.5 rounded-full border-0 p-0 cursor-pointer transition-all ${
                            idx === slideIdx % effectiveHeadlineSlides.length ? 'w-6 bg-[var(--padi)]' : 'w-2.5 bg-white/45'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Right Latest Panel */}
                  <aside className="rounded-[14px] bg-[#0f2f24]/75 border border-white/15 flex flex-col overflow-hidden" aria-label="Kabar terbaru">
                    <div className="px-5 py-4 border-b border-white/10">
                      <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.25rem] font-normal text-[var(--padi-soft)]">
                        Kabar terbaru
                      </h2>
                    </div>

                    <ul className="list-none m-0 py-1.5 px-0 flex-1 divide-y divide-white/10">
                      {latestHeroNews.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => navigate({ page: 'detailberita', slug: item.slug })}
                            className="w-full flex gap-3 px-5 py-3 text-left bg-transparent border-0 cursor-pointer hover:bg-white/5 transition-colors"
                          >
                            <span className="w-[68px] h-[54px] rounded-[6px] overflow-hidden shrink-0 bg-[var(--sawah)]">
                              {item.gambar ? (
                                <img src={item.gambar} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                              ) : (
                                <span className="block desa-noimg desa-noimg-thumb" aria-hidden="true" />
                              )}
                            </span>
                            <span className="min-w-0 flex flex-col justify-center">
                              <span className="text-[0.92rem] font-semibold leading-snug text-white line-clamp-2">
                                {item.judul}
                              </span>
                              <span className="mt-1 text-[0.78rem] text-white/75 inline-flex items-center gap-1.5">
                                <DesaIcon name="calendar" className="w-3.5 h-3.5 text-[var(--padi)]" />
                                {item.tanggal}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>

                    <div className="px-5 py-3.5 border-t border-white/10 bg-[#0f2f24]/50">
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'semuaberita' })}
                        className="inline-flex items-center gap-1.5 text-[0.9rem] font-bold text-[var(--padi)] hover:text-white bg-transparent border-0 p-0 cursor-pointer"
                      >
                        <span>Semua berita</span>
                        <DesaIcon name="arrow-right" className="w-4 h-4" />
                      </button>
                    </div>
                  </aside>
                </div>
              </div>
            </section>

            {/* Quick Access Strip */}
            <section className="relative z-20 -mt-9 mb-3" aria-label="Akses cepat layanan dan profil desa">
              <div className="desa-container">
                <nav
                  className="grid grid-cols-3 md:grid-cols-5 gap-2.5 bg-white p-3 md:p-3.5 rounded-[14px] border border-[var(--line)] shadow-[var(--shadow-md)]"
                  aria-label="Menu akses cepat"
                >
                  {quickMenus.map((qm) => (
                    <button
                      key={qm.id}
                      type="button"
                      onClick={() => navigate(qm.route)}
                      className="flex flex-col items-center text-center gap-2 py-3 px-2 rounded-[10px] bg-transparent border-0 cursor-pointer hover:bg-[var(--kabut)] transition-colors group"
                    >
                      <span className="w-11 h-11 rounded-[10px] bg-[var(--padi-soft)] text-[var(--sawah-dark)] group-hover:bg-[var(--sawah)] group-hover:text-white inline-flex items-center justify-center transition-colors">
                        <DesaIcon name={getMenuIconName(qm.label)} className="w-5 h-5" />
                      </span>
                      <span className="text-[0.84rem] md:text-[0.88rem] font-semibold leading-tight text-[var(--ink)]">
                        {qm.label}
                      </span>
                    </button>
                  ))}
                </nav>
              </div>
            </section>

            {/* Sambutan Kepala Desa */}
            <section className="py-14 desa-bg-contour-dark border-b border-[var(--line)]" aria-labelledby="judul-sambutan">
              <div className="desa-container">
                <div className="grid grid-cols-1 md:grid-cols-[260px_minmax(0,1fr)] gap-8 md:gap-11 items-center">
                  <div className="max-w-[260px] rounded-[10px] overflow-hidden bg-[var(--sawah-dark)] shadow-[12px_12px_0_var(--padi)] aspect-[4/5]">
                    <img
                      src={SAMBUTAN_KADES.gambar}
                      alt={SAMBUTAN_KADES.judul}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top block"
                    />
                  </div>

                  <div>
                    <span className="inline-block text-[0.8rem] font-bold uppercase tracking-widest text-[var(--sawah)] mb-1.5">
                      Sambutan Kepala Desa
                    </span>
                    <h2 id="judul-sambutan" className="desa-section-title">
                      Selayang pandang
                    </h2>
                    <p className="m-0 mb-5 text-[1.03rem] leading-[1.75] text-[var(--ink)]">
                      {sambutanExcerpt}
                    </p>
                    <div className="mb-6">
                      <strong className="block font-[family-name:var(--font-serif)] text-[1.15rem] font-normal text-[var(--sawah-deep)]">
                        {settings.sambutanJudul}
                      </strong>
                      <span className="block text-[0.9rem] text-[var(--ink-soft)]">
                        {settings.sambutanSubjudul}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'detailmenu', slug: SAMBUTAN_KADES.slug })}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white font-semibold border-0 cursor-pointer transition-colors"
                    >
                      <span>Baca selengkapnya</span>
                      <DesaIcon name="arrow-right" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Two Column Home Content */}
            <section className="py-14">
              <div className="desa-container">
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-9 items-start">
                  <div className="flex flex-col gap-12 min-w-0">
                    {/* Pengumuman */}
                    <div>
                      <div className="flex items-end justify-between gap-4 mb-5">
                        <h2 className="desa-section-title m-0">Pengumuman</h2>
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'detailkategori', id: 1 })}
                          className="inline-flex items-center gap-1.5 text-[0.9rem] font-bold text-[var(--sawah)] hover:text-[var(--genteng)] bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>Lihat semua</span>
                          <DesaIcon name="arrow-right" className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-col gap-5">
                        {pengumumanNews.map((b) => (
                          <article
                            key={b.id}
                            className="grid grid-cols-1 sm:grid-cols-[210px_minmax(0,1fr)] gap-5 pb-5 border-b border-[var(--line)] last:pb-0 last:border-b-0"
                          >
                            <button
                              type="button"
                              onClick={() => navigate({ page: 'detailberita', slug: b.slug })}
                              className="block w-full aspect-[16/10] rounded-[10px] overflow-hidden bg-[var(--sawah-dark)] border-0 p-0 cursor-pointer"
                              aria-label={`Baca ${b.judul}`}
                            >
                              {b.gambar ? (
                                <img
                                  src={b.gambar}
                                  alt={b.judul}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                                />
                              ) : (
                                <div className="desa-noimg" aria-hidden="true" />
                              )}
                            </button>
                            <div className="min-w-0">
                              <h3 className="m-0 mb-2 font-[family-name:var(--font-serif)] text-[1.2rem] font-normal leading-snug">
                                <button
                                  type="button"
                                  onClick={() => navigate({ page: 'detailberita', slug: b.slug })}
                                  className="text-left text-[var(--ink)] hover:text-[var(--sawah)] bg-transparent border-0 p-0 cursor-pointer"
                                >
                                  {b.judul}
                                </button>
                              </h3>
                              <p className="m-0 mb-2.5 text-[0.94rem] text-[var(--ink-soft)]">{b.ringkasan}</p>
                              <div className="flex flex-wrap items-center gap-3 text-[0.84rem] text-[var(--ink-soft)]">
                                <span className="inline-flex items-center gap-1.5">
                                  <DesaIcon name="calendar" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                                  {b.tanggal}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1.5 tabular-nums">
                                  <DesaIcon name="eye" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                                  {b.dibaca} pembaca
                                </span>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>

                    {/* Agenda Desa */}
                    <div>
                      <div className="flex items-end justify-between gap-4 mb-5">
                        <h2 className="desa-section-title m-0">Agenda desa</h2>
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'detailagenda' })}
                          className="inline-flex items-center gap-1.5 text-[0.9rem] font-bold text-[var(--sawah)] hover:text-[var(--genteng)] bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>Lihat semua</span>
                          <DesaIcon name="arrow-right" className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-col gap-4">
                        {agendas.map((ag) => (
                          <article
                            key={ag.id}
                            className="grid grid-cols-[68px_minmax(0,1fr)] sm:grid-cols-[82px_minmax(0,1fr)] gap-4 p-4 rounded-[10px] bg-[var(--kabut)] border border-[var(--line)] items-start"
                          >
                            <div className="bg-[var(--padi)] text-[var(--ink)] rounded-[6px] py-2.5 px-2 text-center leading-tight">
                              <span className="block font-[family-name:var(--font-serif)] text-[1.5rem]">{ag.day}</span>
                              <span className="block mt-0.5 text-[0.72rem] font-bold uppercase">{ag.monthYear}</span>
                            </div>
                            <div className="min-w-0">
                              <h3 className="m-0 mb-1.5 font-[family-name:var(--font-serif)] text-[1.15rem] font-normal">
                                <button
                                  type="button"
                                  onClick={() => navigate({ page: 'lihatdetailagenda', slug: ag.slug })}
                                  className="text-left text-[var(--ink)] hover:text-[var(--sawah)] bg-transparent border-0 p-0 cursor-pointer"
                                >
                                  {ag.tema}
                                </button>
                              </h3>
                              <div className="flex flex-wrap items-center gap-3 text-[0.84rem] text-[var(--ink-soft)]">
                                <span className="inline-flex items-center gap-1.5">
                                  <DesaIcon name="map-pin" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                                  {ag.tempat}
                                </span>
                                {ag.jam !== '' && (
                                  <span className="inline-flex items-center gap-1.5">
                                    <DesaIcon name="clock" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                                    {ag.jam}
                                  </span>
                                )}
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>

                    {/* Proyek & Galeri Desa (Mosaic 2x2) */}
                    <div>
                      <div className="flex items-end justify-between gap-4 mb-5">
                        <h2 className="desa-section-title m-0">Proyek &amp; galeri desa</h2>
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'album' })}
                          className="inline-flex items-center gap-1.5 text-[0.9rem] font-bold text-[var(--sawah)] hover:text-[var(--genteng)] bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>Semua album</span>
                          <DesaIcon name="arrow-right" className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {albums.slice(0, 4).map((alb) => (
                          <button
                            key={alb.id}
                            type="button"
                            onClick={() => navigate({ page: 'detailalbum', id: alb.id })}
                            className="group relative block aspect-[4/3] rounded-[10px] overflow-hidden bg-[var(--sawah-dark)] border-0 p-0 text-left cursor-pointer"
                          >
                            {alb.gambar ? (
                              <img
                                src={alb.gambar}
                                alt={alb.judul}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                            ) : (
                              <div className="desa-noimg" aria-hidden="true" />
                            )}
                            <div className="absolute inset-0 flex flex-col justify-end p-4.5 bg-gradient-to-t from-[#0f2f24]/95 via-[#0f2f24]/35 to-transparent text-white">
                              <span className="inline-flex items-center gap-1.5 text-[0.78rem] font-bold text-[var(--padi)] mb-1">
                                <DesaIcon name="image" className="w-3.5 h-3.5" />
                                {alb.fotos.length} foto
                              </span>
                              <h3 className="m-0 font-[family-name:var(--font-serif)] text-[1.1rem] font-normal leading-snug text-white">
                                {alb.judul}
                              </h3>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Video Terbaru */}
                    <div>
                      <h2 className="desa-section-title">Video terbaru</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {VIDEO_LIST.map((vid) => (
                          <article key={vid.id} className="rounded-[10px] overflow-hidden border border-[var(--line)] bg-white">
                            <button
                              type="button"
                              onClick={() => navigate({ page: 'play', id: vid.id })}
                              className="relative block w-full aspect-[16/9] bg-[var(--sawah-deep)] border-0 p-0 cursor-pointer group"
                              aria-label={`Putar video ${vid.judul}`}
                            >
                              <img src={vid.poster} alt={vid.judul} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                              <span className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-[#0f2f24]/85 text-[var(--padi)] border-2 border-[var(--padi)] flex items-center justify-center group-hover:scale-105 transition-transform">
                                <DesaIcon name="play" className="w-5 h-5" />
                              </span>
                            </button>
                            <div className="p-4">
                              <h3 className="m-0 mb-2 font-[family-name:var(--font-serif)] text-[1.06rem] font-normal leading-snug">
                                <button
                                  type="button"
                                  onClick={() => navigate({ page: 'play', id: vid.id })}
                                  className="text-left text-[var(--ink)] hover:text-[var(--sawah)] bg-transparent border-0 p-0 cursor-pointer"
                                >
                                  {vid.judul}
                                </button>
                              </h3>
                              <div className="flex flex-wrap items-center gap-3 text-[0.84rem] text-[var(--ink-soft)]">
                                <span className="inline-flex items-center gap-1.5">
                                  <DesaIcon name="calendar" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                                  {vid.tanggal}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1.5 tabular-nums">
                                  <DesaIcon name="eye" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                                  {vid.dilihat} ditonton
                                </span>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  </div>

                  {SidebarColumn}
                </div>
              </div>
            </section>

            {/* Lokasi Kantor Desa */}
            <section className="bg-[var(--sawah)] desa-bg-contour-light text-white py-14" aria-labelledby="judul-lokasi">
              <div className="desa-container">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-9 items-center">
                  <div>
                    <span className="inline-block text-[0.8rem] font-bold uppercase tracking-widest text-[var(--padi)] mb-1.5">
                      Kantor Pelayanan Publik
                    </span>
                    <h2 id="judul-lokasi" className="desa-section-title desa-section-title-light">
                      Lokasi kantor desa
                    </h2>
                    <p className="m-0 mb-2 text-[1.02rem] leading-relaxed text-white/90">{settings.alamat}</p>
                    <p className="m-0 mb-5 text-[0.9rem] text-[var(--padi-soft)]">
                      Jam Pelayanan: {settings.jamLayanan}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <a
                        href={`tel:${settings.telp.replace(/[^0-9+]/g, '')}`}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[6px] bg-[#0f2f24]/60 border border-white/20 text-[var(--padi-soft)] hover:bg-[var(--padi)] hover:text-[var(--ink)] font-semibold text-[0.9rem] transition-colors"
                      >
                        <DesaIcon name="phone" className="w-4 h-4" />
                        <span>{settings.telp}</span>
                      </a>
                      <a
                        href={`mailto:${settings.email}`}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[6px] bg-[#0f2f24]/60 border border-white/20 text-[var(--padi-soft)] hover:bg-[var(--padi)] hover:text-[var(--ink)] font-semibold text-[0.9rem] transition-colors"
                      >
                        <DesaIcon name="mail" className="w-4 h-4" />
                        <span>{settings.email}</span>
                      </a>
                    </div>
                  </div>

                  <div className="rounded-[10px] overflow-hidden border-[3px] border-white/20 bg-[var(--sawah-deep)] aspect-[16/9] relative">
                    <img
                      src={IMG_BALAI}
                      alt={`Lokasi Balai ${settings.nama}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-85"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f2f24]/90 via-[#0f2f24]/25 to-transparent flex items-end justify-between p-4">
                      <div>
                        <strong className="block text-white font-[family-name:var(--font-serif)] font-normal text-[1.08rem]">
                          Balai {settings.nama}
                        </strong>
                        <span className="text-[0.82rem] text-[var(--padi-soft)]">
                          {settings.kecamatan}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'hubungi' })}
                        className="px-3.5 py-2 rounded-[6px] bg-[var(--padi)] text-[var(--ink)] text-[0.84rem] font-bold border-0 cursor-pointer shrink-0"
                      >
                        Kirim Pesan
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : route.page === 'admin' ? (
          <div className="py-9 md:py-12">
            <div className="desa-container">
              <AdminPortal navigate={navigate} />
            </div>
          </div>
        ) : route.page === 'datapenduduk' ? (
          <div className="py-9 md:py-12">
            <div className="desa-container">
              <InnerPages key={JSON.stringify(route)} route={route} navigate={navigate} />
            </div>
          </div>
        ) : (
          <div className="py-9 md:py-12">
            <div className="desa-container">
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-9 items-start">
                <div className="min-w-0">
                  <InnerPages key={JSON.stringify(route)} route={route} navigate={navigate} />
                </div>
                {SidebarColumn}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Wavy Footer */}
      <footer className="relative bg-[var(--sawah-deep)] desa-bg-contour-light text-white/85 pt-14 pb-7 mt-6">
        <div className="absolute -top-8 left-0 right-0 h-[33px] text-[var(--sawah-deep)] overflow-hidden pointer-events-none" aria-hidden="true">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-full block">
            <path d="M0,24 C240,48 480,0 720,24 C960,48 1200,0 1440,24 L1440,48 L0,48 Z" fill="currentColor" />
          </svg>
        </div>

        <div className="desa-container">
          <div className="grid grid-cols-1 md:grid-cols-[1.3fr_0.9fr_1.1fr] gap-9 pb-8 border-b border-white/10">
            <div>
              <h2 className="m-0 mb-3 font-[family-name:var(--font-serif)] text-[1.45rem] font-normal text-white">
                {settings.nama}
              </h2>
              <p className="m-0 mb-4 text-[0.92rem] leading-relaxed text-white/75">{settings.deskripsi}</p>
              <div className="flex gap-2">
                {IDENTITAS.socials.map((sf) => (
                  <a
                    key={sf.id}
                    href={sf.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={sf.label}
                    className="w-9 h-9 rounded-full bg-white/10 text-white hover:bg-[var(--padi)] hover:text-[var(--ink)] inline-flex items-center justify-center transition-colors"
                  >
                    <DesaIcon name={sf.id} className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="m-0 mb-3.5 font-[family-name:var(--font-serif)] text-[1.12rem] font-normal text-[var(--padi-soft)]">
                Tautan menu
              </h3>
              <ul className="list-none m-0 p-0 grid gap-2">
                {MAIN_MENUS.map((fm) => (
                  <li key={fm.id}>
                    <button
                      type="button"
                      onClick={() => navigate(fm.route)}
                      className="text-left text-white/85 hover:text-[var(--padi)] text-[0.92rem] bg-transparent border-0 p-0 cursor-pointer"
                    >
                      {fm.label}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'admin' })}
                    className="text-left text-[var(--padi)] hover:underline text-[0.92rem] font-semibold bg-transparent border-0 p-0 cursor-pointer"
                  >
                    {user && isAdmin ? 'Dashboard Admin' : 'Login Admin Desa'}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="m-0 mb-3.5 font-[family-name:var(--font-serif)] text-[1.12rem] font-normal text-[var(--padi-soft)]">
                Layanan aspirasi
              </h3>
              <p className="m-0 mb-4 text-[0.92rem] text-white/80">
                Punya pertanyaan, usulan pembangunan, atau laporan warga? Sampaikan langsung kepada pemerintah desa.
              </p>
              <button
                type="button"
                onClick={() => navigate({ page: 'hubungi' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[6px] bg-[var(--padi)] hover:bg-[#f0c24d] text-[var(--ink)] font-semibold border-0 cursor-pointer transition-colors"
              >
                <DesaIcon name="send" className="w-4 h-4" />
                <span>Hubungi Kami</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-5 text-[0.84rem] text-white/70">
            <p className="m-0">&copy; {new Date().getFullYear()} {IDENTITAS.nama}. Seluruh hak cipta dilindungi.</p>
            <p className="m-0">Powered By : Radena Digital</p>
          </div>
        </div>
      </footer>

      {/* Back to Top */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Kembali ke atas"
        className={`fixed right-5 bottom-5 z-40 w-11 h-11 rounded-full border-2 border-[var(--padi)] bg-[var(--sawah-deep)] text-white hover:bg-[var(--padi)] hover:text-[var(--ink)] inline-flex items-center justify-center cursor-pointer shadow-lg transition-all ${
          showBackTop ? 'opacity-100 translate-y-0 visible' : 'opacity-0 translate-y-2.5 invisible'
        }`}
      >
        <DesaIcon name="arrow-up" className="w-[18px] h-[18px]" />
      </button>

      {/* Pop-up Menu WhatsApp Radena Digital */}
      {waModalOpen &&
        (() => {
          const waDefaultMessage = [
            'Halo *Radena Digital*,',
            '',
            `Saya tertarik dengan desain *Website Portal Desa* (${waTopik}).`,
            waNama.trim() ? `Nama: ${waNama.trim()}` : null,
            waDesa.trim() ? `Desa / Instansi: ${waDesa.trim()}` : null,
            '',
            'Mohon informasi detail paket, biaya, dan proses pemasangannya. Terima kasih.',
          ]
            .filter((line): line is string => line !== null)
            .join('\n');
          const waMessage = waPesanCustom !== null ? waPesanCustom : waDefaultMessage;
          const waHref = `https://wa.me/6285811391953?text=${encodeURIComponent(waMessage)}`;

          const closeWaModal = () => {
            setWaModalOpen(false);
            setTimeout(() => waTriggerRef.current?.focus(), 20);
          };

          const handleCopyPhone = () => {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText('085811391953').catch(() => undefined);
            }
            setWaCopied(true);
            setTimeout(() => setWaCopied(false), 2200);
          };

          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f2f24]/60"
              role="dialog"
              aria-modal="true"
              aria-labelledby="judul-popup-wa"
              onClick={closeWaModal}
            >
              <div
                className="w-full max-w-[520px] rounded-[12px] bg-white border border-[var(--line)] shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header Modal WhatsApp */}
                <div className="px-5 py-4 bg-[var(--sawah)] desa-bg-contour-light text-white flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-[#25D366] text-white inline-flex items-center justify-center shrink-0 shadow-sm">
                      <DesaIcon name="whatsapp" className="w-5 h-5" />
                    </span>
                    <div>
                      <h2
                        id="judul-popup-wa"
                        className="m-0 font-[family-name:var(--font-serif)] text-[1.18rem] font-normal text-white leading-tight"
                      >
                        Hubungi Radena Digital
                      </h2>
                      <p className="m-0 text-[0.82rem] text-[var(--padi-soft)] tabular-nums">
                        WhatsApp Resmi: +62 858-1139-1953
                      </p>
                    </div>
                  </div>
                  <button
                    ref={waCloseRef}
                    type="button"
                    onClick={closeWaModal}
                    aria-label="Tutup jendela WhatsApp"
                    className="w-9 h-9 rounded-[6px] border border-white/25 bg-[#0f2f24]/50 text-white hover:bg-[var(--padi)] hover:text-[var(--ink)] inline-flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <DesaIcon name="close" className="w-4 h-4" />
                  </button>
                </div>

                {/* Isi Form Format WhatsApp */}
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="wa-nama" className="block mb-1 text-[0.83rem] font-semibold text-[var(--ink)]">
                        Nama Anda (opsional)
                      </label>
                      <input
                        id="wa-nama"
                        type="text"
                        value={waNama}
                        onChange={(e) => setWaNama(e.target.value)}
                        placeholder="Misal: Bpk. Suryana"
                        className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem] text-[var(--ink)]"
                      />
                    </div>
                    <div>
                      <label htmlFor="wa-desa" className="block mb-1 text-[0.83rem] font-semibold text-[var(--ink)]">
                        Asal Desa / Instansi (opsional)
                      </label>
                      <input
                        id="wa-desa"
                        type="text"
                        value={waDesa}
                        onChange={(e) => setWaDesa(e.target.value)}
                        placeholder="Misal: Desa Caringin"
                        className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem] text-[var(--ink)]"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block mb-1.5 text-[0.83rem] font-semibold text-[var(--ink)]">
                      Pilih topik kebutuhan:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        'Konsultasi Desain Website Desa',
                        'Pesan Tema Website Desa Keren',
                        'Pembuatan Website Baru',
                        'Penyesuaian Fitur & Konten',
                      ].map((topik) => {
                        const active = waTopik === topik;
                        return (
                          <button
                            key={topik}
                            type="button"
                            onClick={() => {
                              setWaTopik(topik);
                              setWaPesanCustom(null);
                            }}
                            aria-pressed={active}
                            className={`text-left px-3 py-2 rounded-[6px] border text-[0.82rem] font-semibold cursor-pointer transition-colors ${
                              active
                                ? 'bg-[var(--padi-soft)] border-[var(--padi)] text-[var(--ink)]'
                                : 'bg-[var(--kabut)] border-[var(--line)] text-[var(--ink-soft)] hover:border-[var(--sawah)]'
                            }`}
                          >
                            {topik}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="wa-pesan" className="text-[0.83rem] font-semibold text-[var(--ink)]">
                        Format pesan WhatsApp:
                      </label>
                      {waPesanCustom !== null && (
                        <button
                          type="button"
                          onClick={() => setWaPesanCustom(null)}
                          className="text-[0.76rem] font-semibold text-[var(--sawah)] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                        >
                          Reset format bawaan
                        </button>
                      )}
                    </div>
                    <textarea
                      id="wa-pesan"
                      rows={5}
                      value={waMessage}
                      onChange={(e) => setWaPesanCustom(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-[6px] border border-[var(--line)] bg-[var(--kabut)]/50 text-[0.88rem] leading-relaxed text-[var(--ink)]"
                    />
                  </div>

                  {/* Aksi WhatsApp / Salin / Telepon */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[6px] bg-[#1b7a43] hover:bg-[#156336] text-white font-bold text-[0.92rem] transition-colors"
                    >
                      <DesaIcon name="whatsapp" className="w-4 h-4" />
                      <span>Kirim Pesan via WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-[6px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] text-[var(--ink)] font-semibold text-[0.86rem] cursor-pointer transition-colors"
                    >
                      <DesaIcon name={waCopied ? 'check' : 'copy'} className="w-4 h-4 text-[var(--sawah)]" />
                      <span>{waCopied ? 'Tersalin!' : 'Salin Nomor'}</span>
                    </button>

                    <a
                      href="tel:085811391953"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-[6px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] text-[var(--sawah)] font-semibold text-[0.86rem] transition-colors"
                    >
                      <DesaIcon name="phone" className="w-4 h-4" />
                      <span>Telepon</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
