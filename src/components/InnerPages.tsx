import React, { useEffect, useState } from 'react';
import {
  BeritaItem,
  HALAMAN_STATIS,
  IDENTITAS,
  KATEGORI_LIST,
  PENDUDUK_LIST,
  PendudukItem,
  RouteView,
  VIDEO_LIST,
} from '../data/portalData';
import { usePortal } from '../context/PortalContext';
import { fetchResidentsAdmin } from '../lib/portalService';
import { DesaIcon } from './Icons';

interface InnerProps {
  route: RouteView;
  navigate: (r: RouteView) => void;
}

const Breadcrumb: React.FC<{
  items: { label: string; route?: RouteView }[];
  navigate: (r: RouteView) => void;
}> = ({ items, navigate }) => (
  <nav className="mb-4 text-[0.86rem]" aria-label="Navigasi jejak halaman">
    <ol className="flex flex-wrap items-center gap-1.5 list-none m-0 p-0">
      {items.map((it, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <li key={idx} className="inline-flex items-center gap-1.5">
            {it.route && !isLast ? (
              <button
                type="button"
                onClick={() => navigate(it.route!)}
                className="text-[var(--sawah)] hover:underline font-medium bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                {it.label}
              </button>
            ) : (
              <span className="text-[var(--ink-soft)] font-medium" aria-current={isLast ? 'page' : undefined}>
                {it.label}
              </span>
            )}
            {!isLast && (
              <span className="text-[var(--ink-soft)] opacity-50" aria-hidden="true">
                /
              </span>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

const NewsListCard: React.FC<{ item: BeritaItem; navigate: (r: RouteView) => void }> = ({ item, navigate }) => (
  <article className="grid grid-cols-1 md:grid-cols-[230px_minmax(0,1fr)] gap-5 p-4 md:p-5 border border-[var(--line)] rounded-[10px] bg-white">
    <button
      type="button"
      onClick={() => navigate({ page: 'detailberita', slug: item.slug })}
      className="block w-full aspect-[16/10] rounded-[6px] overflow-hidden bg-[var(--sawah-dark)] border-0 p-0 cursor-pointer"
      aria-label={`Baca ${item.judul}`}
    >
      {item.gambar ? (
        <img
          src={item.gambar}
          alt={item.judul}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
        />
      ) : (
        <div className="desa-noimg" aria-hidden="true" />
      )}
    </button>

    <div className="min-w-0">
      <h2 className="m-0 mb-2 font-[family-name:var(--font-serif)] text-[1.25rem] font-normal leading-[1.3]">
        <button
          type="button"
          onClick={() => navigate({ page: 'detailberita', slug: item.slug })}
          className="text-left text-[var(--ink)] hover:text-[var(--sawah)] bg-transparent border-0 p-0 cursor-pointer"
        >
          {item.judul}
        </button>
      </h2>

      <div className="flex flex-wrap items-center gap-3 text-[0.84rem] text-[var(--ink-soft)] mb-2.5">
        <span className="inline-flex items-center gap-1.5">
          <DesaIcon name="user" className="w-3.5 h-3.5 text-[var(--sawah)]" />
          {item.penulis}
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1.5">
          <DesaIcon name="calendar" className="w-3.5 h-3.5 text-[var(--sawah)]" />
          {item.tanggal}
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <DesaIcon name="eye" className="w-3.5 h-3.5 text-[var(--sawah)]" />
          {item.dibaca} pembaca
        </span>
      </div>

      <p className="m-0 mb-3 text-[0.94rem] text-[var(--ink-soft)]">{item.ringkasan}</p>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-[0.8rem] text-[var(--ink-soft)]">
          Topik: {item.tag.join(' · ')}
        </div>
        <button
          type="button"
          onClick={() => navigate({ page: 'detailberita', slug: item.slug })}
          className="inline-flex items-center gap-1.5 text-[0.9rem] font-bold text-[var(--sawah)] hover:text-[var(--genteng)] bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Baca selengkapnya</span>
          <DesaIcon name="arrow-right" className="w-4 h-4" />
        </button>
      </div>
    </div>
  </article>
);

export const InnerPages: React.FC<InnerProps> = ({ route, navigate }) => {
  const { articles, agendas, albums, settings, isAdmin } = usePortal();
  const [galeriPage, setGaleriPage] = useState(1);
  const [listPage, setListPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [pageSize, setPageSize] = useState(5);
  const [pendudukPage, setPendudukPage] = useState(1);
  const [formState, setFormState] = useState({ nama: '', emailr: '', subjek: '', pesan: '', kode: '' });
  const [captchaVal, setCaptchaVal] = useState('S4W4H');
  const [formMsg, setFormMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [liveResidents, setLiveResidents] = useState<PendudukItem[] | null>(null);

  useEffect(() => {
    if (route.page === 'datapenduduk' && isAdmin) {
      fetchResidentsAdmin()
        .then((res) => {
          if (res.length > 0) setLiveResidents(res);
          else setLiveResidents(null);
        })
        .catch(() => setLiveResidents(null));
    }
  }, [route.page, isAdmin]);

  const activePendudukList = liveResidents || PENDUDUK_LIST;

  if (route.page === 'detailberita') {
    const idx = articles.findIndex((b) => b.slug === route.slug);
    const article = idx >= 0 ? articles[idx] : articles[0];
    const prev = idx > 0 ? articles[idx - 1] : null;
    const next = idx >= 0 && idx < articles.length - 1 ? articles[idx + 1] : null;

    return (
      <div>
        <Breadcrumb
          navigate={navigate}
          items={[
            { label: 'Beranda', route: { page: 'home' } },
            { label: article.kategori, route: { page: 'detailkategori', id: article.kategoriId } },
            { label: article.judul },
          ]}
        />

        <article>
          <header className="mb-6">
            <h1 className="desa-page-title">{article.judul}</h1>
            <div className="flex flex-wrap items-center gap-3.5 text-[0.86rem] text-[var(--ink-soft)]">
              <span className="inline-flex items-center gap-1.5">
                <DesaIcon name="user" className="w-4 h-4 text-[var(--sawah)]" />
                {article.penulis}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <DesaIcon name="folder" className="w-4 h-4 text-[var(--sawah)]" />
                <button
                  type="button"
                  onClick={() => navigate({ page: 'detailkategori', id: article.kategoriId })}
                  className="text-[var(--sawah)] font-medium hover:underline bg-transparent border-0 p-0 cursor-pointer"
                >
                  {article.kategori}
                </button>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <DesaIcon name="calendar" className="w-4 h-4 text-[var(--sawah)]" />
                {article.hari}, {article.tanggal} - {article.jam} WIB
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <DesaIcon name="eye" className="w-4 h-4 text-[var(--sawah)]" />
                Dibaca {article.dibaca + 1} kali
              </span>
            </div>
          </header>

          <figure className="m-0 mb-6 rounded-[10px] overflow-hidden border border-[var(--line)] bg-[var(--kabut)]">
            {article.gambar ? (
              <img
                src={article.gambar}
                alt={article.judul}
                referrerPolicy="no-referrer"
                className="w-full max-h-[460px] object-cover block"
              />
            ) : (
              <div className="desa-noimg aspect-[16/9]" aria-hidden="true" />
            )}
            {article.keteranganGambar && (
              <figcaption className="px-4 py-2.5 text-[0.84rem] text-[var(--ink-soft)] border-t border-[var(--line)]">
                {article.keteranganGambar}
              </figcaption>
            )}
          </figure>

          <div className="desa-prose">
            {article.isi.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {article.kutipan && <blockquote>&ldquo;{article.kutipan}&rdquo;</blockquote>}
          </div>

          <div className="mt-5 text-[0.86rem] text-[var(--ink-soft)] flex flex-wrap items-center gap-2">
            <DesaIcon name="tag" className="w-4 h-4 text-[var(--sawah)]" />
            <span className="font-semibold text-[var(--ink)]">Topik:</span>
            <span>{article.tag.join(' · ')}</span>
          </div>

          <div className="mt-8 p-5 bg-[var(--kabut)] border border-[var(--line)] rounded-[10px] flex flex-wrap items-center justify-between gap-4">
            <div>
              <strong className="block text-[var(--ink)]">Ikuti kabar resmi pemerintah desa</strong>
              <p className="m-0 mt-1 text-[0.9rem] text-[var(--ink-soft)]">
                Dapatkan pembaruan pengumuman, agenda, dan kegiatan warga melalui kanal resmi kami.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {IDENTITAS.socials.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-white border border-[var(--line)] text-[var(--ink)] text-[0.84rem] font-semibold hover:bg-[var(--sawah)] hover:text-white transition-colors"
                >
                  <DesaIcon name={s.id} className="w-4 h-4" />
                  <span>{s.label}</span>
                </a>
              ))}
            </div>
          </div>

          {(prev || next) && (
            <nav className="mt-8 pt-6 border-t border-[var(--line)] grid grid-cols-1 md:grid-cols-2 gap-4" aria-label="Navigasi berita lainnya">
              <div>
                {prev && (
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'detailberita', slug: prev.slug })}
                    className="w-full h-full text-left p-4 rounded-[10px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] cursor-pointer transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[0.78rem] font-bold uppercase text-[var(--sawah)] mb-1">
                      <DesaIcon name="arrow-left" className="w-3.5 h-3.5" />
                      Berita sebelumnya
                    </span>
                    <span className="block font-[family-name:var(--font-serif)] text-[1rem] text-[var(--ink)] leading-snug">
                      {prev.judul}
                    </span>
                  </button>
                )}
              </div>
              <div>
                {next && (
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'detailberita', slug: next.slug })}
                    className="w-full h-full text-right p-4 rounded-[10px] border border-[var(--line)] bg-white hover:bg-[var(--kabut)] cursor-pointer transition-colors"
                  >
                    <span className="inline-flex items-center justify-end gap-1.5 text-[0.78rem] font-bold uppercase text-[var(--sawah)] mb-1">
                      Berita berikutnya
                      <DesaIcon name="arrow-right" className="w-3.5 h-3.5" />
                    </span>
                    <span className="block font-[family-name:var(--font-serif)] text-[1rem] text-[var(--ink)] leading-snug">
                      {next.judul}
                    </span>
                  </button>
                )}
              </div>
            </nav>
          )}
        </article>
      </div>
    );
  }

  if (route.page === 'detailkategori' || route.page === 'semuaberita' || route.page === 'hasilcari') {
    let title = 'Semua berita desa';
    let filtered = articles;
    let subtitle = `${articles.length} kabar desa`;

    if (route.page === 'detailkategori') {
      const kat = KATEGORI_LIST.find((k) => k.id === route.id);
      title = kat ? kat.nama : 'Kategori Berita';
      filtered = articles.filter((b) => b.kategoriId === route.id);
      subtitle = `${filtered.length} artikel tersedia`;
    } else if (route.page === 'hasilcari') {
      const kw = route.kata.trim().toLowerCase();
      title = 'Hasil pencarian';
      filtered = kw
        ? articles.filter(
            (b) =>
              b.judul.toLowerCase().includes(kw) ||
              b.ringkasan.toLowerCase().includes(kw) ||
              b.tag.some((t) => t.toLowerCase().includes(kw))
          )
        : [];
      subtitle = `Kata kunci "${route.kata}" · ditemukan ${filtered.length} berita`;
    }

    const perPage = 4;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const currentPage = Math.min(listPage, totalPages);
    const paged = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

    return (
      <div>
        <Breadcrumb
          navigate={navigate}
          items={[{ label: 'Beranda', route: { page: 'home' } }, { label: title }]}
        />

        <header className="mb-6">
          <h1 className="desa-page-title">{title}</h1>
          <p className="m-0 text-[0.88rem] text-[var(--ink-soft)] inline-flex items-center gap-2">
            <DesaIcon name={route.page === 'hasilcari' ? 'search' : 'folder'} className="w-4 h-4 text-[var(--sawah)]" />
            <span>{subtitle}</span>
          </p>
        </header>

        {paged.length > 0 ? (
          <>
            <div className="flex flex-col gap-5">
              {paged.map((item) => (
                <NewsListCard key={item.id} item={item} navigate={navigate} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="mt-8 flex flex-wrap gap-1.5" aria-label="Navigasi halaman berita">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setListPage(p)}
                    className={`min-w-[38px] h-[38px] px-3 rounded-[6px] border text-[0.9rem] font-semibold cursor-pointer ${
                      p === currentPage
                        ? 'bg-[var(--sawah)] border-[var(--sawah)] text-white'
                        : 'bg-white border-[var(--line)] text-[var(--ink)] hover:bg-[var(--kabut)]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </nav>
            )}
          </>
        ) : (
          <div className="p-7 rounded-[10px] bg-[var(--kabut)] border border-[var(--line)]">
            <p className="m-0 mb-4 text-[var(--ink)]">
              Tidak ditemukan berita yang sesuai dengan kata kunci tersebut.
            </p>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="px-5 py-2.5 rounded-[6px] bg-[var(--sawah)] text-white font-semibold border-0 cursor-pointer"
            >
              Kembali ke Beranda
            </button>
          </div>
        )}
      </div>
    );
  }

  if (route.page === 'detailmenu') {
    const hal = HALAMAN_STATIS.find((h) => h.slug === route.slug) || HALAMAN_STATIS[0];
    return (
      <div>
        <Breadcrumb
          navigate={navigate}
          items={[{ label: 'Beranda', route: { page: 'home' } }, { label: hal.judul }]}
        />

        <article>
          <header className="mb-6">
            <h1 className="desa-page-title">{hal.judul}</h1>
            <div className="flex flex-wrap items-center gap-3 text-[0.86rem] text-[var(--ink-soft)]">
              <span className="inline-flex items-center gap-1.5">
                <DesaIcon name="calendar" className="w-4 h-4 text-[var(--sawah)]" />
                Diperbarui {hal.tanggal}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <DesaIcon name="user" className="w-4 h-4 text-[var(--sawah)]" />
                {hal.penulis}
              </span>
            </div>
          </header>

          {hal.gambar && (
            <figure className="m-0 mb-6 rounded-[10px] overflow-hidden border border-[var(--line)] bg-[var(--kabut)]">
              <img
                src={hal.gambar}
                alt={hal.judul}
                referrerPolicy="no-referrer"
                className="w-full max-h-[460px] object-cover object-top block"
              />
            </figure>
          )}

          <div className="desa-prose">
            {hal.subjudul && <p className="font-semibold text-[var(--sawah-dark)]">{hal.subjudul}</p>}
            {hal.isi.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </article>
      </div>
    );
  }

  if (route.page === 'album') {
    return (
      <div>
        <Breadcrumb
          navigate={navigate}
          items={[{ label: 'Beranda', route: { page: 'home' } }, { label: 'Galeri & Proyek Desa' }]}
        />

        <header className="mb-6">
          <h1 className="desa-page-title">Galeri &amp; proyek desa</h1>
          <p className="m-0 text-[0.88rem] text-[var(--ink-soft)] inline-flex items-center gap-1.5">
            <DesaIcon name="image" className="w-4 h-4 text-[var(--sawah)]" />
            <span>{albums.length} album dokumentasi</span>
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {albums.map((alb) => (
            <button
              key={alb.id}
              type="button"
              onClick={() => {
                setGaleriPage(1);
                navigate({ page: 'detailalbum', id: alb.id });
              }}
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
                <h2 className="m-0 font-[family-name:var(--font-serif)] text-[1.12rem] font-normal leading-snug text-white">
                  {alb.judul}
                </h2>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (route.page === 'detailalbum') {
    const alb = albums.find((a) => a.id === route.id) || albums[0];
    const total = alb.fotos.length;
    const safeIdx = Math.min(Math.max(1, galeriPage), total);
    const foto = alb.fotos[safeIdx - 1];

    return (
      <div>
        <Breadcrumb
          navigate={navigate}
          items={[
            { label: 'Beranda', route: { page: 'home' } },
            { label: 'Galeri & Proyek Desa', route: { page: 'album' } },
            { label: alb.judul },
          ]}
        />

        <header className="mb-5">
          <h1 className="desa-page-title">{alb.judul}</h1>
          <div className="flex flex-wrap items-center gap-3 text-[0.86rem] text-[var(--ink-soft)]">
            <span className="inline-flex items-center gap-1.5">
              <DesaIcon name="image" className="w-4 h-4 text-[var(--sawah)]" />
              Foto {safeIdx} dari {total}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <DesaIcon name="calendar" className="w-4 h-4 text-[var(--sawah)]" />
              {alb.tanggal}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <DesaIcon name="eye" className="w-4 h-4 text-[var(--sawah)]" />
              Dilihat {alb.hits + 1} kali
            </span>
          </div>
        </header>

        <div className="desa-prose mb-5">
          <p>{alb.keterangan}</p>
        </div>

        <figure className="m-0 rounded-[10px] overflow-hidden border border-[var(--line)] bg-[var(--kabut)]">
          <div className="bg-[var(--sawah-deep)]">
            <img
              src={foto.gambar}
              alt={foto.judul}
              referrerPolicy="no-referrer"
              className="w-full max-h-[500px] object-contain mx-auto block"
            />
          </div>
          <figcaption className="p-4">
            <h2 className="m-0 mb-1 font-[family-name:var(--font-serif)] text-[1.15rem] font-normal text-[var(--ink)]">
              {foto.judul}
            </h2>
            <p className="m-0 text-[0.92rem] text-[var(--ink-soft)]">{foto.keterangan}</p>
          </figcaption>
        </figure>

        {total > 1 && (
          <nav className="mt-6 flex items-center gap-2" aria-label="Navigasi foto album">
            {Array.from({ length: total }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setGaleriPage(num)}
                className={`min-w-[38px] h-[38px] px-3 rounded-[6px] border text-[0.9rem] font-semibold cursor-pointer ${
                  num === safeIdx
                    ? 'bg-[var(--sawah)] border-[var(--sawah)] text-white'
                    : 'bg-white border-[var(--line)] text-[var(--ink)] hover:bg-[var(--kabut)]'
                }`}
              >
                {num}
              </button>
            ))}
          </nav>
        )}
      </div>
    );
  }

  if (route.page === 'detailagenda') {
    return (
      <div>
        <Breadcrumb
          navigate={navigate}
          items={[{ label: 'Beranda', route: { page: 'home' } }, { label: 'Agenda Desa' }]}
        />

        <header className="mb-6">
          <h1 className="desa-page-title">Agenda kegiatan desa</h1>
          <p className="m-0 text-[0.88rem] text-[var(--ink-soft)] inline-flex items-center gap-1.5">
            <DesaIcon name="calendar" className="w-4 h-4 text-[var(--sawah)]" />
            <span>{agendas.length} jadwal agenda</span>
          </p>
        </header>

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
                <h2 className="m-0 mb-1.5 font-[family-name:var(--font-serif)] text-[1.15rem] font-normal">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'lihatdetailagenda', slug: ag.slug })}
                    className="text-left text-[var(--ink)] hover:text-[var(--sawah)] bg-transparent border-0 p-0 cursor-pointer"
                  >
                    {ag.tema}
                  </button>
                </h2>
                <p className="m-0 mb-2 text-[0.92rem] text-[var(--ink-soft)]">{ag.deskripsi}</p>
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
                  <span className="inline-flex items-center gap-1.5">
                    <DesaIcon name="user" className="w-3.5 h-3.5 text-[var(--sawah)]" />
                    {ag.pengirim}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (route.page === 'lihatdetailagenda') {
    const ag = agendas.find((a) => a.slug === route.slug) || agendas[0];
    return (
      <div>
        <Breadcrumb
          navigate={navigate}
          items={[
            { label: 'Beranda', route: { page: 'home' } },
            { label: 'Agenda Desa', route: { page: 'detailagenda' } },
            { label: ag.tema },
          ]}
        />

        <header className="mb-6">
          <h1 className="desa-page-title">{ag.tema}</h1>
          <div className="flex flex-wrap items-center gap-3 text-[0.86rem] text-[var(--ink-soft)]">
            <span className="inline-flex items-center gap-1.5">
              <DesaIcon name="calendar" className="w-4 h-4 text-[var(--sawah)]" />
              {ag.day} {ag.monthYear}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <DesaIcon name="user" className="w-4 h-4 text-[var(--sawah)]" />
              {ag.pengirim}
            </span>
          </div>
        </header>

        <dl className="m-0 mb-6 p-5 rounded-[10px] bg-[var(--kabut)] border border-[var(--line)] divide-y divide-[var(--line)]">
          <div className="grid grid-cols-1 sm:grid-cols-[160px_minmax(0,1fr)] gap-2 py-2.5">
            <dt className="inline-flex items-center gap-2 font-bold text-[var(--sawah-deep)]">
              <DesaIcon name="calendar" className="w-4 h-4" />
              Tanggal
            </dt>
            <dd className="m-0">
              {ag.tglMulai === ag.tglSelesai ? ag.tglMulai : `${ag.tglMulai} s.d. ${ag.tglSelesai}`}
            </dd>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[160px_minmax(0,1fr)] gap-2 py-2.5">
            <dt className="inline-flex items-center gap-2 font-bold text-[var(--sawah-deep)]">
              <DesaIcon name="map-pin" className="w-4 h-4" />
              Tempat
            </dt>
            <dd className="m-0">{ag.tempat}</dd>
          </div>
          {ag.jam !== '' && (
            <div className="grid grid-cols-1 sm:grid-cols-[160px_minmax(0,1fr)] gap-2 py-2.5">
              <dt className="inline-flex items-center gap-2 font-bold text-[var(--sawah-deep)]">
                <DesaIcon name="clock" className="w-4 h-4" />
                Pukul
              </dt>
              <dd className="m-0">{ag.jam}</dd>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-[160px_minmax(0,1fr)] gap-2 py-2.5">
            <dt className="inline-flex items-center gap-2 font-bold text-[var(--sawah-deep)]">
              <DesaIcon name="user" className="w-4 h-4" />
              Penyelenggara
            </dt>
            <dd className="m-0">{ag.pengirim}</dd>
          </div>
        </dl>

        <div className="desa-prose mb-6">
          <p>{ag.deskripsi}</p>
        </div>

        <button
          type="button"
          onClick={() => navigate({ page: 'detailagenda' })}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[6px] border-2 border-[var(--sawah)] text-[var(--sawah)] hover:bg-[var(--sawah)] hover:text-white font-semibold bg-transparent cursor-pointer transition-colors"
        >
          <DesaIcon name="arrow-left" className="w-4 h-4" />
          <span>Lihat semua agenda</span>
        </button>
      </div>
    );
  }

  if (route.page === 'play') {
    const vid = VIDEO_LIST.find((v) => v.id === route.id) || VIDEO_LIST[0];
    const other = VIDEO_LIST.filter((v) => v.id !== vid.id);

    return (
      <div>
        <Breadcrumb
          navigate={navigate}
          items={[
            { label: 'Beranda', route: { page: 'home' } },
            { label: vid.playlist },
            { label: vid.judul },
          ]}
        />

        <header className="mb-6">
          <h1 className="desa-page-title">{vid.judul}</h1>
          <div className="flex flex-wrap items-center gap-3 text-[0.86rem] text-[var(--ink-soft)]">
            <span className="inline-flex items-center gap-1.5">
              <DesaIcon name="user" className="w-4 h-4 text-[var(--sawah)]" />
              {vid.penulis}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <DesaIcon name="calendar" className="w-4 h-4 text-[var(--sawah)]" />
              {vid.tanggal}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <DesaIcon name="eye" className="w-4 h-4 text-[var(--sawah)]" />
              {vid.dilihat + 1} kali ditonton
            </span>
          </div>
        </header>

        <div className="relative aspect-[16/9] rounded-[10px] overflow-hidden border border-[var(--line)] bg-[var(--sawah-deep)] mb-6">
          <img
            src={vid.poster}
            alt={vid.judul}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0f2f24]/55 flex flex-col items-center justify-center text-white p-6 text-center">
            <button
              type="button"
              onClick={() => setVideoPlaying((p) => !p)}
              aria-label={videoPlaying ? 'Jeda pratinjau video' : 'Putar pratinjau video'}
              className="w-16 h-16 rounded-full bg-[var(--padi)] text-[var(--ink)] flex items-center justify-center border-0 cursor-pointer shadow-lg hover:scale-105 transition-transform"
            >
              <DesaIcon name={videoPlaying ? 'clock' : 'play'} className="w-7 h-7" />
            </button>
            <p className="mt-3 mb-0 text-[0.92rem] text-[var(--padi-soft)] font-medium">
              {videoPlaying
                ? `Sedang memutar pratinjau: ${vid.judul} (${vid.durasi})`
                : `Pratinjau Pemutar Video Responsif 16:9 · Durasi ${vid.durasi}`}
            </p>
          </div>
        </div>

        <div className="desa-prose mb-8">
          <p>{vid.keterangan}</p>
        </div>

        {other.length > 0 && (
          <section>
            <h2 className="desa-section-title">Video lainnya</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {other.map((ov) => (
                <button
                  key={ov.id}
                  type="button"
                  onClick={() => {
                    setVideoPlaying(false);
                    navigate({ page: 'play', id: ov.id });
                  }}
                  className="text-left rounded-[10px] overflow-hidden border border-[var(--line)] bg-white p-0 cursor-pointer hover:border-[var(--sawah)] transition-colors"
                >
                  <div className="relative aspect-[16/9] bg-[var(--sawah-deep)]">
                    <img src={ov.poster} alt={ov.judul} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    <span className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-[#0f2f24]/85 text-[var(--padi)] border-2 border-[var(--padi)] flex items-center justify-center">
                      <DesaIcon name="play" className="w-5 h-5" />
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="m-0 mb-1 font-[family-name:var(--font-serif)] text-[1.05rem] font-normal text-[var(--ink)]">
                      {ov.judul}
                    </h3>
                    <span className="text-[0.82rem] text-[var(--ink-soft)]">{ov.dilihat} ditonton</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (route.page === 'hubungi') {
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!formState.nama.trim()) {
        setFormMsg({ type: 'error', text: 'Anda belum mengisikan Nama lengkap.' });
        return;
      }
      if (!formState.emailr.trim()) {
        setFormMsg({ type: 'error', text: 'Anda belum mengisikan Alamat email.' });
        return;
      }
      if (!formState.subjek.trim()) {
        setFormMsg({ type: 'error', text: 'Anda belum mengisikan Subjek pesan.' });
        return;
      }
      if (!formState.pesan.trim()) {
        setFormMsg({ type: 'error', text: 'Anda belum mengisikan Isi pesan.' });
        return;
      }
      if (formState.kode.trim().toUpperCase() !== captchaVal) {
        setFormMsg({ type: 'error', text: 'Kode keamanan (Captcha) belum sesuai. Silakan periksa kembali.' });
        return;
      }
      setFormMsg({
        type: 'success',
        text: `Terima kasih, ${formState.nama}. Pesan Anda telah kami terima dan akan segera ditindaklanjuti oleh perangkat desa.`,
      });
      setFormState({ nama: '', emailr: '', subjek: '', pesan: '', kode: '' });
    };

    const refreshCaptcha = () => {
      const pool = ['S4W4H', 'PAD19', 'D3S4K', 'GUYU8'];
      const next = pool[(pool.indexOf(captchaVal) + 1) % pool.length];
      setCaptchaVal(next);
    };

    return (
      <div>
        <Breadcrumb
          navigate={navigate}
          items={[{ label: 'Beranda', route: { page: 'home' } }, { label: 'Hubungi Kami' }]}
        />

        <header className="mb-6">
          <h1 className="desa-page-title">Hubungi kami</h1>
          <p className="m-0 text-[0.88rem] text-[var(--ink-soft)] inline-flex items-center gap-1.5">
            <DesaIcon name="mail" className="w-4 h-4 text-[var(--sawah)]" />
            <span>Layanan aspirasi &amp; informasi warga desa</span>
          </p>
        </header>

        <div className="p-5 rounded-[10px] bg-[var(--kabut)] border border-[var(--line)] mb-6">
          <p className="m-0 mb-2 font-medium text-[var(--ink)]">{settings.alamat}</p>
          <div className="flex flex-wrap gap-4 text-[0.88rem] text-[var(--ink-soft)]">
            <a href={`tel:${settings.telp.replace(/[^0-9+]/g, '')}`} className="inline-flex items-center gap-1.5 text-[var(--sawah)] font-semibold">
              <DesaIcon name="phone" className="w-4 h-4" />
              {settings.telp}
            </a>
            <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-1.5 text-[var(--sawah)] font-semibold">
              <DesaIcon name="mail" className="w-4 h-4" />
              {settings.email}
            </a>
          </div>
        </div>

        {formMsg && (
          <div
            role={formMsg.type === 'error' ? 'alert' : 'status'}
            className={`p-4 rounded-[10px] border mb-6 ${
              formMsg.type === 'success'
                ? 'bg-[var(--kabut)] border-[var(--sawah)] text-[var(--ink)]'
                : 'bg-[#fdf1ef] border-[var(--genteng)] text-[var(--ink)]'
            }`}
          >
            {formMsg.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="max-w-[720px]" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="prev-nama" className="block mb-1.5 font-semibold text-[0.93rem]">
                Nama lengkap <span className="text-[var(--genteng)]">*</span>
              </label>
              <input
                id="prev-nama"
                name="nama"
                type="text"
                value={formState.nama}
                onChange={(e) => setFormState({ ...formState, nama: e.target.value })}
                placeholder="Masukkan nama lengkap Anda"
                className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)]"
                required
              />
            </div>
            <div>
              <label htmlFor="prev-emailr" className="block mb-1.5 font-semibold text-[0.93rem]">
                Alamat email <span className="text-[var(--genteng)]">*</span>
              </label>
              <input
                id="prev-emailr"
                name="emailr"
                type="email"
                value={formState.emailr}
                onChange={(e) => setFormState({ ...formState, emailr: e.target.value })}
                placeholder="nama@contoh.com"
                className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)]"
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="prev-subjek" className="block mb-1.5 font-semibold text-[0.93rem]">
              Subjek pesan <span className="text-[var(--genteng)]">*</span>
            </label>
            <input
              id="prev-subjek"
              name="subjek"
              type="text"
              value={formState.subjek}
              onChange={(e) => setFormState({ ...formState, subjek: e.target.value })}
              placeholder="Misal: Pertanyaan layanan surat keterangan"
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)]"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="prev-pesan" className="block mb-1.5 font-semibold text-[0.93rem]">
              Isi pesan / aspirasi <span className="text-[var(--genteng)]">*</span>
            </label>
            <textarea
              id="prev-pesan"
              name="pesan"
              rows={5}
              value={formState.pesan}
              onChange={(e) => setFormState({ ...formState, pesan: e.target.value })}
              placeholder="Tuliskan pesan Anda secara jelas..."
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)]"
              required
            />
          </div>

          <div className="mb-5">
            <label htmlFor="prev-kode" className="block mb-1.5 font-semibold text-[0.93rem]">
              Kode keamanan (Captcha) <span className="text-[var(--genteng)]">*</span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={refreshCaptcha}
                title="Klik untuk ganti kode captcha"
                className="h-[44px] px-4 rounded-[6px] border border-[var(--line)] bg-[var(--padi-soft)] text-[var(--sawah-deep)] font-mono font-bold tracking-[0.28em] text-[1.05rem] cursor-pointer select-none"
              >
                {captchaVal}
              </button>
              <input
                id="prev-kode"
                name="kode"
                type="text"
                value={formState.kode}
                onChange={(e) => setFormState({ ...formState, kode: e.target.value })}
                placeholder="Ketik kode di samping"
                className="w-[220px] px-3.5 py-2.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)]"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white font-semibold border-0 cursor-pointer transition-colors"
          >
            <DesaIcon name="send" className="w-4 h-4" />
            <span>Kirim pesan</span>
          </button>
        </form>
      </div>
    );
  }

  if (route.page === 'datapenduduk') {
    if (route.kk) {
      const anggota = activePendudukList.filter((p) => p.noKk === route.kk);
      const kepala = anggota[0];

      return (
        <div>
          <Breadcrumb
            navigate={navigate}
            items={[
              { label: 'Beranda', route: { page: 'home' } },
              { label: 'Data Penduduk', route: { page: 'datapenduduk' } },
              { label: 'Detail Keluarga' },
            ]}
          />

          <header className="mb-5">
            <h1 className="desa-page-title">Detail kartu keluarga</h1>
            <p className="m-0 text-[0.88rem] text-[var(--ink-soft)] inline-flex items-center gap-2 tabular-nums">
              <DesaIcon name="users" className="w-4 h-4 text-[var(--sawah)]" />
              <span>
                Nomor KK: <strong className="text-[var(--ink)]">{route.kk}</strong> · {anggota.length} anggota tercatat
              </span>
            </p>
          </header>

          {kepala && (
            <div className="flex flex-wrap gap-6 p-4 rounded-[10px] bg-[var(--kabut)] border border-[var(--line)] mb-5 text-[0.92rem]">
              <div>
                <strong>Alamat:</strong> {kepala.alamat}
              </div>
              <div>
                <strong>RT / RW:</strong> {kepala.rt} / {kepala.rw}
              </div>
              <div>
                <strong>Dusun:</strong> {kepala.dusun}
              </div>
            </div>
          )}

          <div className="w-full overflow-x-auto border border-[var(--line)] rounded-[10px] bg-white p-3">
            <table className="w-full min-w-[780px] border-collapse text-[0.9rem]">
              <thead>
                <tr className="bg-[var(--sawah-dark)] text-white text-left">
                  <th className="p-3 font-semibold">No</th>
                  <th className="p-3 font-semibold">NIK</th>
                  <th className="p-3 font-semibold">Nama Lengkap</th>
                  <th className="p-3 font-semibold">Jenis Kelamin</th>
                  <th className="p-3 font-semibold">Tempat, Tgl Lahir</th>
                  <th className="p-3 font-semibold">Agama</th>
                  <th className="p-3 font-semibold">Pendidikan</th>
                  <th className="p-3 font-semibold">Pekerjaan</th>
                  <th className="p-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {anggota.map((a, idx) => (
                  <tr key={a.id} className="border-t border-[var(--line)] odd:bg-[var(--kabut)]/50">
                    <td className="p-3 tabular-nums">{idx + 1}</td>
                    <td className="p-3 font-mono tabular-nums text-[0.84rem]">{a.nik}</td>
                    <td className="p-3 font-semibold">{a.nama}</td>
                    <td className="p-3">{a.jk}</td>
                    <td className="p-3">
                      {a.tempatLahir}, {a.tglLahir}
                    </td>
                    <td className="p-3">{a.agama}</td>
                    <td className="p-3">{a.pendidikan}</td>
                    <td className="p-3">{a.pekerjaan}</td>
                    <td className="p-3">{a.statusNikah}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => navigate({ page: 'datapenduduk' })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white font-semibold border-0 cursor-pointer transition-colors"
            >
              <DesaIcon name="arrow-left" className="w-4 h-4" />
              <span>Kembali ke Data Penduduk</span>
            </button>
          </div>
        </div>
      );
    }

    const q = searchTerm.trim().toLowerCase();
    const filtered = q
      ? activePendudukList.filter(
          (p) =>
            p.nama.toLowerCase().includes(q) ||
            p.nik.includes(q) ||
            p.noKk.includes(q) ||
            p.alamat.toLowerCase().includes(q) ||
            p.pekerjaan.toLowerCase().includes(q)
        )
      : activePendudukList;

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(pendudukPage, totalPages);
    const pagedRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
      <div>
        <Breadcrumb
          navigate={navigate}
          items={[{ label: 'Beranda', route: { page: 'home' } }, { label: 'Data Penduduk' }]}
        />

        <header className="mb-5">
          <h1 className="desa-page-title">Data kependudukan desa</h1>
          <p className="m-0 text-[0.88rem] text-[var(--ink-soft)] inline-flex items-center gap-2 tabular-nums">
            <DesaIcon name="users" className="w-4 h-4 text-[var(--sawah)]" />
            <span>
              {activePendudukList.length} penduduk tercatat{' '}
              {liveResidents ? '(database admin)' : '(contoh pratinjau)'}
            </span>
          </p>
        </header>

        <div className="w-full border border-[var(--line)] rounded-[10px] bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4 text-[0.9rem]">
            <label className="inline-flex items-center gap-2">
              <span>Tampilkan</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPendudukPage(1);
                }}
                className="px-2.5 py-1.5 rounded-[6px] border border-[var(--line)] bg-white"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
              </select>
              <span>data</span>
            </label>

            <label className="inline-flex items-center gap-2">
              <span>Cari penduduk:</span>
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPendudukPage(1);
                }}
                placeholder="Nama, NIK, KK, alamat..."
                className="px-3 py-1.5 rounded-[6px] border border-[var(--line)] bg-white min-w-[200px]"
              />
            </label>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-[0.9rem]">
              <thead>
                <tr className="bg-[var(--sawah-dark)] text-white text-left">
                  <th className="p-3 font-semibold">No</th>
                  <th className="p-3 font-semibold">No. KK</th>
                  <th className="p-3 font-semibold">NIK</th>
                  <th className="p-3 font-semibold">Nama Lengkap</th>
                  <th className="p-3 font-semibold">Jenis Kelamin</th>
                  <th className="p-3 font-semibold">Tempat, Tgl Lahir</th>
                  <th className="p-3 font-semibold">Pekerjaan</th>
                  <th className="p-3 font-semibold">Alamat</th>
                  <th className="p-3 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {pagedRows.length > 0 ? (
                  pagedRows.map((dp, idx) => (
                    <tr key={dp.id} className="border-t border-[var(--line)] odd:bg-[var(--kabut)]/50">
                      <td className="p-3 tabular-nums">{(safePage - 1) * pageSize + idx + 1}</td>
                      <td className="p-3 font-mono tabular-nums text-[0.84rem]">{dp.noKk}</td>
                      <td className="p-3 font-mono tabular-nums text-[0.84rem]">{dp.nik}</td>
                      <td className="p-3 font-semibold">{dp.nama}</td>
                      <td className="p-3">{dp.jk}</td>
                      <td className="p-3">
                        {dp.tempatLahir}, {dp.tglLahir}
                      </td>
                      <td className="p-3">{dp.pekerjaan}</td>
                      <td className="p-3">{dp.alamat}</td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'datapenduduk', kk: dp.noKk })}
                          className="px-2.5 py-1.5 rounded-[4px] bg-[var(--padi-soft)] border border-[var(--padi)] text-[var(--ink)] text-[0.8rem] font-bold whitespace-nowrap cursor-pointer hover:bg-[var(--padi)] transition-colors"
                        >
                          Detail keluarga
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="p-6 text-center text-[var(--ink-soft)]">
                      Tidak ditemukan data penduduk yang sesuai.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-3 border-t border-[var(--line)] text-[0.86rem] text-[var(--ink-soft)]">
            <span className="tabular-nums">
              Menampilkan {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1} sampai{' '}
              {Math.min(safePage * pageSize, filtered.length)} dari {filtered.length} data
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPendudukPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)] disabled:opacity-45 cursor-pointer"
              >
                Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPendudukPage(n)}
                  className={`min-w-[34px] h-[34px] rounded-[6px] border font-semibold cursor-pointer ${
                    n === safePage
                      ? 'bg-[var(--sawah)] border-[var(--sawah)] text-white'
                      : 'bg-white border-[var(--line)] text-[var(--ink)]'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPendudukPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-[6px] border border-[var(--line)] bg-white text-[var(--ink)] disabled:opacity-45 cursor-pointer"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
