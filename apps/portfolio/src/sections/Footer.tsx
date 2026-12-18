import { ArrowUp } from 'lucide-react';
import { sanitizeUrl, type SiteSettings, type SocialLink } from '@anojan/shared';

export function Footer({
  settings,
  socials,
}: {
  settings: SiteSettings;
  socials: SocialLink[];
}) {
  const year = new Date().getFullYear();

  return (
    <footer
      className="border-t py-8 px-4 sm:px-8 lg:px-16"
      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="font-mono-tech text-xs opacity-75 text-center sm:text-left">
          © {year} <span className="text-cyan-400">{settings.footer_text}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {socials.map((s) => {
            const url = sanitizeUrl(s.url);
            if (!url) return null;
            return (
              <a
                key={s.id}
                href={url}
                target={url.startsWith('http') ? '_blank' : undefined}
                rel={url.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="font-mono-tech text-[11px] uppercase tracking-wider px-3 py-1.5 rounded border opacity-75 hover:opacity-100 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {s.platform}
              </a>
            );
          })}
          <a
            href="#hero"
            aria-label="Back to top"
            className="inline-flex items-center justify-center rounded border p-1.5 opacity-75 hover:opacity-100 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <ArrowUp className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
