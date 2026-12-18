import { Download, FileText, X } from 'lucide-react';
import { formatBytes, formatDate, type ResumeVersion } from '@anojan/shared';

export function CvModal({
  open,
  onClose,
  resume,
}: {
  open: boolean;
  onClose: () => void;
  resume: ResumeVersion | null;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Curriculum Vitae Preview"
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border shadow-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-sky-400" />
            <div>
              <h2 className="font-display text-base font-bold">
                {resume ? resume.title : 'Curriculum Vitae'}
              </h2>
              {resume && (
                <p className="font-mono-tech text-xs opacity-70">
                  {resume.version_label} · {formatBytes(resume.file_size_bytes)} · Updated {formatDate(resume.updated_at)}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {resume?.public_url && (
              <a
                href={resume.public_url}
                download={resume.file_name}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 text-xs font-mono-tech uppercase tracking-wider rounded-lg"
              >
                <Download className="h-4 w-4" /> Download PDF
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 hover:bg-white/10 cursor-pointer"
              aria-label="Close CV preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {resume?.public_url ? (
            <iframe
              src={resume.public_url}
              title={resume.title}
              className="w-full h-[68vh] rounded-lg border"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
          ) : (
            <div className="py-16 text-center space-y-2">
              <p className="font-semibold">No CV is currently published.</p>
              <p className="text-sm opacity-70">
                Please check back soon or use the Contact section to request a copy directly.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
