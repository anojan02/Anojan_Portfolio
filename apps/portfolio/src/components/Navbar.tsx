import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
}

export function Navbar({
  brandName,
  items,
  theme,
  onToggleTheme,
  email,
}: {
  brandName: string;
  items: NavItem[];
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  email: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('hero');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });
    const heroEl = document.getElementById('hero');
    if (heroEl) observer.observe(heroEl);

    return () => observer.disconnect();
  }, [items]);

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b backdrop-blur-md" style={{ backgroundColor: 'var(--bg-glass)', borderColor: 'var(--border-subtle)' }}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between" aria-label="Main Navigation">
        <a href="#hero" className="font-display text-sm font-bold tracking-[0.2em] text-sky-400 uppercase">
          {brandName}
        </a>

        <ul className="hidden lg:flex items-center gap-7">
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`font-mono-tech text-xs tracking-[0.15em] uppercase transition-colors ${
                    isActive ? 'text-sky-400' : 'opacity-70 hover:opacity-100 hover:text-sky-400'
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="rounded-lg border p-2 hover:border-sky-400 transition-colors cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)' }}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href={`mailto:${email}`}
            className="hidden sm:inline-flex font-mono-tech text-[11px] tracking-[0.15em] uppercase px-4 py-2 border border-sky-500 text-sky-400 hover:bg-sky-500 hover:text-white transition-colors"
          >
            Hire Me
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden rounded-lg border p-2 cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)' }}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div
          className="lg:hidden border-t px-6 py-4 space-y-2"
          style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
        >
          {items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMobileOpen(false)}
              className="block py-2 font-mono-tech text-xs tracking-[0.15em] uppercase border-b opacity-85 hover:text-sky-400"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
