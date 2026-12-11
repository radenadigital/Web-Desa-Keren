import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Terjadi gangguan saat memuat data aplikasi.',
    };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  override render(): React.ReactNode {
    if (this.state.hasError) {
      let friendly = 'Terjadi gangguan teknis sementara pada halaman ini.';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendly = 'Akses data ditolak oleh aturan keamanan. Silakan masuk sebagai Admin Desa yang terdaftar.';
      } else if (this.state.message.includes('Quota exceeded')) {
        friendly = 'Kuota harian database sedang penuh dan akan direset otomatis keesokan hari.';
      }

      return (
        <div className="min-h-screen bg-[var(--kabut)] flex items-center justify-center p-6">
          <div className="max-w-[520px] w-full rounded-[12px] border border-[var(--line)] bg-white p-6 shadow-sm">
            <h1 className="m-0 mb-2 font-[family-name:var(--font-serif)] text-[1.45rem] font-normal text-[var(--ink)]">
              Terjadi Kendala Tampilan
            </h1>
            <p className="m-0 mb-5 text-[0.95rem] text-[var(--ink-soft)] leading-relaxed">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-[6px] bg-[var(--sawah)] hover:bg-[var(--sawah-dark)] text-white font-semibold border-0 cursor-pointer transition-colors"
            >
              Muat ulang halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
