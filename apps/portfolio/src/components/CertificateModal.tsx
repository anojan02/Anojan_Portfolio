import { ExternalLink, X } from 'lucide-react';
import { sanitizeUrl, type Certificate } from '@anojan/shared';

export function CertificateModal({
  certificate,
  onClose,
}: {
  certificate: Certificate | null;
  onClose: () => void;
}) {
  if (!certificate) return null;
  const fileUrl = sanitizeUrl(certificate.file_url);
  const verifyUrl = sanitizeUrl(certificate.verification_url);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={certificate.title}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl border shadow-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <h2 className="font-display text-base font-bold">{certificate.title}</h2>
            <p className="font-mono-tech text-xs text-sky-400">{certificate.issuing_organization}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-white/10 cursor-pointer"
            aria-label="Close certificate preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-4">
          {fileUrl && certificate.file_type === 'pdf' && (
            <iframe src={fileUrl} title={certificate.title} className="w-full h-[60vh] rounded-lg border" style={{ borderColor: 'var(--border-subtle)' }} />
          )}
          {fileUrl && certificate.file_type !== 'pdf' && (
            <img src={fileUrl} alt={certificate.title} className="w-full rounded-lg border" style={{ borderColor: 'var(--border-subtle)' }} />
          )}
          {certificate.description && <p className="text-sm opacity-85">{certificate.description}</p>}
          {verifyUrl && (
            <a
              href={verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 text-xs font-mono-tech uppercase"
            >
              Verify Credential <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
