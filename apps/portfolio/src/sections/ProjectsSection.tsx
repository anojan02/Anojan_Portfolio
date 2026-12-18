import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Github, Search, Sparkles } from 'lucide-react';
import { sanitizeUrl, type ProjectCategory, type ProjectWithRelations } from '@anojan/shared';

export function ProjectsSection({
  projects,
  categories,
  onSelectProject,
}: {
  projects: ProjectWithRelations[];
  categories: ProjectCategory[];
  onSelectProject: (p: ProjectWithRelations) => void;
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        p.hardware_components.some((h) => h.toLowerCase().includes(q)) ||
        p.software_technologies.some((s) => s.toLowerCase().includes(q));
      const matchesCat = categoryFilter === 'all' || p.category_id === categoryFilter;
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [projects, search, categoryFilter, statusFilter]);

  if (projects.length === 0) return null;

  return (
    <section id="projects" className="py-20 px-4 sm:px-8 lg:px-16">
      <div className="max-w-7xl mx-auto">
        <div className="font-mono-tech text-xs tracking-[0.3em] uppercase text-cyan-400 mb-2">
          Engineering Portfolio
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-8">Featured Projects</h2>

        {/* Search & Filters */}
        <div className="glass-panel rounded-xl p-4 mb-8 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 absolute left-3 top-3 opacity-50" />
            <input
              type="search"
              placeholder="Search projects, microcontrollers, technologies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search projects"
              className="w-full rounded-lg border pl-9 pr-3 py-2 text-sm bg-transparent outline-none focus:border-sky-400"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-lg border px-3 py-2 text-sm bg-transparent outline-none"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <option value="all" className="bg-slate-900">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id} className="bg-slate-900">
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-lg border px-3 py-2 text-sm bg-transparent outline-none"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <option value="all" className="bg-slate-900">All Statuses</option>
            <option value="completed" className="bg-slate-900">Completed</option>
            <option value="in_progress" className="bg-slate-900">In Progress</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="glass-panel rounded-xl p-10 text-center text-sm opacity-75">
            No projects match your current filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((proj) => {
              const tags = [...proj.hardware_components, ...proj.software_technologies].slice(0, 5);
              const githubUrl = sanitizeUrl(proj.github_url);
              const demoUrl = sanitizeUrl(proj.demo_url);

              return (
                <motion.article
                  key={proj.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  className={`glass-panel rounded-xl overflow-hidden flex flex-col justify-between transition-all hover:border-sky-500/50 hover:-translate-y-1 ${
                    proj.is_featured ? 'lg:col-span-2' : ''
                  }`}
                >
                  <div>
                    {proj.thumbnail_url && (
                      <img
                        src={proj.thumbnail_url}
                        alt={proj.title}
                        loading="lazy"
                        className="w-full h-48 object-cover border-b"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      />
                    )}
                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-xs font-bold text-sky-400 tracking-widest">
                          {proj.code || 'PROJ'}
                        </span>
                        <div className="flex items-center gap-2">
                          {proj.is_featured && (
                            <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                              <Sparkles className="h-3 w-3" /> Featured
                            </span>
                          )}
                          {proj.category && (
                            <span className="font-mono-tech text-[10px] uppercase opacity-70">
                              {proj.category.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className="font-display text-lg font-bold leading-snug">{proj.title}</h3>
                      <p className="text-sm opacity-75 leading-relaxed">{proj.short_description}</p>

                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="font-mono-tech text-[10px] uppercase tracking-wider px-2.5 py-1 rounded border border-sky-500/25 bg-sky-500/10 text-sky-400"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t flex items-center justify-between gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <button
                      type="button"
                      onClick={() => onSelectProject(proj)}
                      className="font-mono-tech text-xs uppercase tracking-wider text-cyan-400 hover:underline cursor-pointer"
                    >
                      Inspect Details →
                    </button>
                    <div className="flex items-center gap-3">
                      {githubUrl && (
                        <a href={githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub repository" className="opacity-70 hover:opacity-100 hover:text-sky-400">
                          <Github className="h-4 w-4" />
                        </a>
                      )}
                      {demoUrl && (
                        <a href={demoUrl} target="_blank" rel="noopener noreferrer" aria-label="Live demo" className="opacity-70 hover:opacity-100 hover:text-sky-400">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
