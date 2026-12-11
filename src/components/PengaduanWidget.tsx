import React, { useEffect, useState } from 'react';
import { DesaIcon } from './Icons';

export interface PengaduanRecord {
  id: string;
  tiket: string;
  nama: string;
  telepon: string;
  kategori: string;
  lokasi: string;
  isi: string;
  tanggal: string;
  status: 'Diterima';
}

const STORAGE_KEY = 'desa_bogor_selatan_pengaduan';

const KATEGORI_PENGADUAN = [
  'Infrastruktur & Jalan',
  'Pelayanan & Administrasi',
  'Kebersihan & Drainase',
  'Keamanan & Ketertiban',
  'Bantuan Sosial & Kesehatan',
  'Lainnya',
];

function generateTicketCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `ADU-2026-${num}`;
}

function formatWaktuSingkat(): string {
  const bulan = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${now.getDate()} ${bulan[now.getMonth()]} ${now.getFullYear()}, ${hh}.${mm} WIB`;
}

export const PengaduanWidget: React.FC = () => {
  const [nama, setNama] = useState('');
  const [telepon, setTelepon] = useState('');
  const [kategori, setKategori] = useState(KATEGORI_PENGADUAN[0]);
  const [lokasi, setLokasi] = useState('');
  const [isi, setIsi] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<PengaduanRecord | null>(null);
  const [history, setHistory] = useState<PengaduanRecord[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setHistory(parsed);
        }
      }
    } catch {
      // Abaikan jika penyimpanan lokal tidak tersedia
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!nama.trim()) {
      setErrorMsg('Mohon isi nama lengkap pelapor.');
      return;
    }

    const digits = telepon.replace(/\D/g, '');
    if (digits.length < 9) {
      setErrorMsg('Mohon masukkan nomor HP / WhatsApp yang valid (minimal 9 digit).');
      return;
    }

    if (!isi.trim() || isi.trim().length < 10) {
      setErrorMsg('Mohon tuliskan uraian pengaduan minimal 10 karakter.');
      return;
    }

    const record: PengaduanRecord = {
      id: `${Date.now()}`,
      tiket: generateTicketCode(),
      nama: nama.trim(),
      telepon: telepon.trim(),
      kategori,
      lokasi: lokasi.trim(),
      isi: isi.trim(),
      tanggal: formatWaktuSingkat(),
      status: 'Diterima',
    };

    const nextHistory = [record, ...history].slice(0, 10);
    setHistory(nextHistory);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextHistory));
    } catch {
      // Abaikan jika penyimpanan lokal penuh
    }

    setSubmittedRecord(record);
    setNama('');
    setTelepon('');
    setLokasi('');
    setIsi('');
  };

  const resetToForm = () => {
    setSubmittedRecord(null);
    setErrorMsg(null);
    setShowHistory(false);
  };

  return (
    <section
      className="rounded-[10px] border border-[#efc496] bg-[#fff1e0] p-5"
      aria-labelledby="judul-pengaduan-masyarakat"
    >
      <div className="mb-3.5 pb-2.5 border-b-2 border-[#f2c89b]">
        <h3
          id="judul-pengaduan-masyarakat"
          className="m-0 font-[family-name:var(--font-serif)] text-[1.18rem] font-normal text-[var(--ink)]"
        >
          Form pengaduan masyarakat
        </h3>
        <p className="m-0 mt-1 text-[0.83rem] leading-snug text-[var(--ink-soft)]">
          Sampaikan laporan, keluhan fasilitas, atau aspirasi langsung kepada pemerintah desa.
        </p>
      </div>

      {submittedRecord ? (
        <div
          role="status"
          className="rounded-[8px] border border-[var(--sawah)]/35 bg-white p-4"
        >
          <div className="flex items-start gap-2.5 mb-2.5">
            <span className="w-7 h-7 rounded-full bg-[var(--sawah)] text-white inline-flex items-center justify-center shrink-0 mt-0.5">
              <DesaIcon name="check" className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <strong className="block text-[0.95rem] text-[var(--sawah-deep)] leading-snug">
                Pengaduan Anda telah tercatat
              </strong>
              <span className="block text-[0.8rem] font-bold text-[var(--sawah)] tabular-nums mt-0.5">
                No. Tiket: {submittedRecord.tiket}
              </span>
            </div>
          </div>

          <div className="text-[0.83rem] text-[var(--ink-soft)] space-y-1 mb-3.5 pt-2.5 border-t border-[var(--line)]">
            <div>
              <strong className="text-[var(--ink)]">{submittedRecord.nama}</strong>
              <span aria-hidden="true"> · </span>
              <span>{submittedRecord.kategori}</span>
            </div>
            {submittedRecord.lokasi && (
              <div>Lokasi: {submittedRecord.lokasi}</div>
            )}
            <p className="m-0 text-[var(--ink)] leading-relaxed pt-1">
              &ldquo;{submittedRecord.isi}&rdquo;
            </p>
          </div>

          <button
            type="button"
            onClick={resetToForm}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white text-[0.88rem] font-semibold border-0 cursor-pointer transition-colors"
          >
            <DesaIcon name="message-square" className="w-4 h-4" />
            <span>Buat pengaduan baru</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-[6px] border border-[var(--genteng)] bg-[#fdf1ef] text-[0.84rem] text-[var(--ink)]"
            >
              <DesaIcon name="alert-circle" className="w-4 h-4 text-[var(--genteng)] shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label htmlFor="adu-nama" className="block mb-1 text-[0.84rem] font-semibold text-[var(--ink)]">
              Nama pelapor <span className="text-[var(--genteng)]">*</span>
            </label>
            <input
              id="adu-nama"
              name="nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama lengkap Anda"
              className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem] text-[var(--ink)] focus:border-[var(--sawah)]"
              required
            />
          </div>

          <div>
            <label htmlFor="adu-telp" className="block mb-1 text-[0.84rem] font-semibold text-[var(--ink)]">
              No. HP / WhatsApp <span className="text-[var(--genteng)]">*</span>
            </label>
            <input
              id="adu-telp"
              name="telepon"
              type="tel"
              value={telepon}
              onChange={(e) => setTelepon(e.target.value)}
              placeholder="08xx-xxxx-xxxx"
              className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem] text-[var(--ink)] tabular-nums focus:border-[var(--sawah)]"
              required
            />
          </div>

          <div>
            <label htmlFor="adu-kategori" className="block mb-1 text-[0.84rem] font-semibold text-[var(--ink)]">
              Kategori pengaduan <span className="text-[var(--genteng)]">*</span>
            </label>
            <select
              id="adu-kategori"
              name="kategori"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem] text-[var(--ink)] focus:border-[var(--sawah)]"
            >
              {KATEGORI_PENGADUAN.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="adu-lokasi" className="block mb-1 text-[0.84rem] font-semibold text-[var(--ink)]">
              Lokasi kejadian (opsional)
            </label>
            <input
              id="adu-lokasi"
              name="lokasi"
              type="text"
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              placeholder="Misal: Dusun Krajan RT 02/01"
              className="w-full h-[40px] px-3 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem] text-[var(--ink)] focus:border-[var(--sawah)]"
            />
          </div>

          <div>
            <label htmlFor="adu-isi" className="block mb-1 text-[0.84rem] font-semibold text-[var(--ink)]">
              Isi pengaduan <span className="text-[var(--genteng)]">*</span>
            </label>
            <textarea
              id="adu-isi"
              name="isi"
              rows={3}
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              placeholder="Jelaskan keluhan atau informasi yang ingin dilaporkan..."
              className="w-full px-3 py-2 rounded-[6px] border border-[var(--line)] bg-white text-[0.9rem] leading-relaxed text-[var(--ink)] focus:border-[var(--sawah)]"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white text-[0.92rem] font-semibold border-0 cursor-pointer transition-colors"
          >
            <DesaIcon name="send" className="w-4 h-4" />
            <span>Kirim pengaduan</span>
          </button>
        </form>
      )}

      {history.length > 0 && (
        <div className="mt-4 pt-3 border-t border-[#f2c89b]">
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            aria-expanded={showHistory}
            className="w-full flex items-center justify-between text-[0.82rem] font-semibold text-[var(--sawah-dark)] hover:text-[var(--sawah-deep)] bg-transparent border-0 p-0 cursor-pointer"
          >
            <span>Riwayat pengaduan Anda ({history.length})</span>
            <DesaIcon
              name="chevron-down"
              className={`w-4 h-4 transition-transform ${showHistory ? 'rotate-180' : ''}`}
            />
          </button>

          {showHistory && (
            <ul className="list-none m-0 mt-2.5 p-0 divide-y divide-[#f2c89b]">
              {history.slice(0, 4).map((item) => (
                <li key={item.id} className="py-2 first:pt-0 last:pb-0 text-[0.81rem]">
                  <div className="flex items-center justify-between gap-2 text-[var(--sawah)] font-bold tabular-nums">
                    <span>{item.tiket}</span>
                    <span className="font-semibold text-[var(--ink-soft)]">{item.status}</span>
                  </div>
                  <div className="text-[var(--ink)] font-medium line-clamp-2 mt-0.5">
                    {item.isi}
                  </div>
                  <div className="text-[0.75rem] text-[var(--ink-soft)] mt-0.5">
                    {item.kategori} · {item.tanggal}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
};
