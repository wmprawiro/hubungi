import { useEffect, useRef, useState } from 'react';
import { Flag, X, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { orbClasses } from '@/lib/ui-classes';

interface Props {
  serviceId: string;
  serviceName: string;
  githubIssueUrl: string;
  turnstileSiteKey?: string;
}

const ISSUE_OPTIONS = [
  { value: 'phone_wrong', label: 'Nomor telepon salah / tidak aktif' },
  { value: 'whatsapp_wrong', label: 'WhatsApp salah / berubah' },
  { value: 'ivr_changed', label: 'Menu IVR berubah' },
  { value: 'other', label: 'Lainnya' },
] as const;

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: { sitekey: string; callback: (token: string) => void; 'expired-callback': () => void }
      ) => string;
      reset: (id?: string) => void;
    };
  }
}

export default function ReportModal({
  serviceId,
  serviceName,
  githubIssueUrl,
  turnstileSiteKey = '',
}: Props) {
  const [open, setOpen] = useState(false);
  const [issueType, setIssueType] = useState<string>('phone_wrong');
  const [details, setDetails] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open || !turnstileSiteKey || !turnstileRef.current) return;

    const mountWidget = () => {
      if (!window.turnstile || !turnstileRef.current || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        callback: (token) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      mountWidget();
      return;
    }

    const existing = document.querySelector('script[data-turnstile]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.turnstile = 'true';
      script.onload = mountWidget;
      document.head.appendChild(script);
    } else {
      existing.addEventListener('load', mountWidget, { once: true });
    }
  }, [open, turnstileSiteKey]);

  const resetForm = () => {
    setDetails('');
    setEvidenceUrl('');
    setErrorMessage('');
    setStatus('idle');
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
      setTurnstileToken('');
    }
  };

  const handleOpen = () => {
    resetForm();
    widgetIdRef.current = null;
    setOpen(true);
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');

    if (details.trim().length < 8) {
      setErrorMessage('Tulis keterangan minimal 8 karakter.');
      setStatus('error');
      return;
    }
    if (evidenceUrl.trim() && !evidenceUrl.trim().startsWith('https://')) {
      setErrorMessage('Tautan bukti harus diawali https://.');
      setStatus('error');
      return;
    }
    if (turnstileSiteKey && !turnstileToken) {
      setErrorMessage('Selesaikan verifikasi anti-spam terlebih dahulu.');
      setStatus('error');
      return;
    }

    setStatus('submitting');
    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId,
          serviceName,
          issueType,
          details: details.trim(),
          evidenceUrl: evidenceUrl.trim() || undefined,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMessage(
          data.error ?? 'Laporan belum bisa dikirim dari mode lokal. Gunakan tautan GitHub di bawah.'
        );
        setStatus('error');
        return;
      }
      setStatus('success');
    } catch {
      setErrorMessage(
        'Endpoint /api/report aktif saat dijalankan di Cloudflare Pages. Kamu tetap bisa lapor lewat GitHub di bawah.'
      );
      setStatus('error');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="inline-flex cursor-pointer items-center justify-between gap-3 rounded-pill border border-border bg-surface py-1.5 pl-5 pr-1.5 text-base font-semibold text-ink-900 shadow-[var(--shadow-flip)] transition-colors hover:border-brand"
      >
        <span>Lapor Nomor Salah</span>
        <span aria-hidden="true" className={orbClasses('brand', 'sm')}>
          <Flag className="h-4 w-4" />
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-card border border-border bg-surface p-6 shadow-[var(--shadow-flip)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="report-modal-title" className="text-xl font-bold text-ink-900">
                  Lapor perubahan data
                </h3>
                <p className="mt-1 text-sm text-ink-500">{serviceName}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup form laporan"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-pill border border-border text-ink-500 transition-colors hover:border-brand hover:text-brand"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {status === 'success' ? (
              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3 rounded-card border border-success-border bg-success-soft p-4 text-sm text-success-ink">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>
                    Terima kasih. Laporanmu sudah diteruskan ke pengelola untuk dicek ulang.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex cursor-pointer items-center justify-center rounded-pill border border-border bg-tint px-5 py-2.5 text-sm font-semibold text-ink-700 hover:border-brand hover:text-brand"
                >
                  Tutup
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="report-type" className="block text-sm font-semibold text-ink-700">
                    Bagian yang berubah
                  </label>
                  <select
                    id="report-type"
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    className="w-full rounded-2xl border border-border bg-tint px-4 py-2.5 text-sm text-ink-900 focus:border-brand focus:outline-none"
                  >
                    {ISSUE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="report-details" className="block text-sm font-semibold text-ink-700">
                    Keterangan
                  </label>
                  <textarea
                    id="report-details"
                    rows={3}
                    required
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Contoh: Nomor telepon baru yang tertera di situs penyedia adalah ..."
                    className="w-full rounded-2xl border border-border bg-tint px-4 py-2.5 text-sm text-ink-900 placeholder:text-ink-500/75 focus:border-brand focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="report-evidence" className="block text-sm font-semibold text-ink-700">
                    Tautan bukti <span className="font-normal text-ink-500">(opsional)</span>
                  </label>
                  <input
                    id="report-evidence"
                    type="url"
                    value={evidenceUrl}
                    onChange={(e) => setEvidenceUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-2xl border border-border bg-tint px-4 py-2.5 text-sm text-ink-900 placeholder:text-ink-500/75 focus:border-brand focus:outline-none"
                  />
                </div>

                {turnstileSiteKey && <div ref={turnstileRef} className="pt-1" />}

                {status === 'error' && errorMessage && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-danger-border bg-danger-soft px-4 py-3 text-xs font-medium text-danger-ink">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <a
                    href={githubIssueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-ink-500 hover:text-brand hover:underline"
                  >
                    Atau lapor lewat GitHub
                  </a>
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-pill bg-brand px-5 py-2.5 text-sm font-bold text-surface transition-colors hover:bg-brand-hover disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    <span>{status === 'submitting' ? 'Mengirim...' : 'Kirim Laporan'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
