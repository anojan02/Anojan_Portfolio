import { motion } from 'motion/react';
import { Award, ExternalLink, Eye } from 'lucide-react';
import { sanitizeUrl, type Certificate } from '@anojan/shared';

export function CertificatesSection({
  certificates,
  onSelectCertificate,
}: {
  certificates: Certificate[];
  onSelectCertificate: (c: Certificate) => void;
}) {
  if (certificates.length === 0) return null;

  return (
    <section id="certificates" className="py-20 px-4 sm:px-8 lg:px-16">
      <div className="max-w-7xl mx-auto">
        <div className="font-mono-tech text-xs tracking-[0.3em] uppercase text-cyan-400 mb-2">
          Verified Credentials
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-12">Certificates &amp; Awards</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {certificates.map((cert) => {
            const verifyUrl = sanitizeUrl(cert.verification_url);
            return (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                className="glass-panel rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-sky-500/45 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <Award className="h-6 w-6 text-cyan-400 shrink-0" />
                    {cert.category && (
                      <span className="font-mono-tech text-[10px] uppercase px-2 py-0.5 rounded border border-sky-500/30 text-sky-400">
                        {cert.category}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold leading-snug">{cert.title}</h3>
                  <p className="font-mono-tech text-xs text-sky-400">{cert.issuing_organization}</p>
                  {cert.issue_date && (
                    <p className="font-mono-tech text-[11px] opacity-65">
                      Issued {cert.issue_date} {cert.credential_id ? `· ID: ${cert.credential_id}` : ''}
                    </p>
                  )}
                  {cert.description && <p className="text-xs opacity-75">{cert.description}</p>}
                </div>

                <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  {cert.file_url ? (
                    <button
                      type="button"
                      onClick={() => onSelectCertificate(cert)}
                      className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase text-cyan-400 hover:underline cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" /> Preview
                    </button>
                  ) : (
                    <span />
                  )}
                  {verifyUrl && (
                    <a
                      href={verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono-tech text-xs uppercase opacity-75 hover:opacity-100 hover:text-sky-400"
                    >
                      Verify <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
