import { ExternalLink, FileText, Github, PlayCircle, X } from 'lucide-react';
import { sanitizeUrl, type ProjectWithRelations } from '@anojan/shared';

export function ProjectDetailModal({
  project,
  onClose,
}: {
  project: ProjectWithRelations | null;
  onClose: () => void;
}) {
  if (!project) return null;

  const githubUrl = sanitizeUrl(project.github_url);
  const demoUrl = sanitizeUrl(project.demo_url);
  const videoUrl = sanitizeUrl(project.video_url);
  const docUrl = sanitizeUrl(project.documentation_url);

  const infoBlocks = [
    { label: 'Problem Statement', value: project.problem_statement },
    { label: 'Proposed Solution', value: project.proposed_solution },
    { label: 'System Architecture', value: project.system_architecture },
    { label: 'Technical Challenges', value: project.technical_challenges },
    { label: 'Results & Outcomes', value: project.results },
    { label: 'Lessons Learned', value: project.lessons_learned },
  ].filter((b) => Boolean(b.value));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border shadow-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-start justify-between border-b px-6 py-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-xs text-sky-400 uppercase tracking-widest mb-1">
              {project.code && <span>{project.code}</span>}
              {project.category && <span>· {project.category.name}</span>}
              <span>· {project.status.replace('_', ' ')}</span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold">{project.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-white/10 cursor-pointer"
            aria-label="Close project details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-6">
          {project.thumbnail_url && (
            <img
              src={project.thumbnail_url}
              alt={project.title}
              className="w-full max-h-80 object-cover rounded-lg border"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
          )}

          <p className="text-sm sm:text-base opacity-85 leading-relaxed">
            {project.full_description || project.short_description}
          </p>

          {(project.duration || project.team_info) && (
            <div className="flex flex-wrap gap-4 text-xs font-mono-tech opacity-80">
              {project.duration && <span>Duration: {project.duration}</span>}
              {project.team_info && <span>Team: {project.team_info}</span>}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {project.hardware_components.length > 0 && (
              <div className="glass-panel rounded-lg p-4">
                <h3 className="font-mono-tech text-xs text-sky-400 uppercase tracking-wider mb-2">
                  Hardware Components
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.hardware_components.map((hw) => (
                    <span key={hw} className="font-mono-tech text-[11px] px-2.5 py-1 rounded border border-sky-500/30 bg-sky-500/10">
                      {hw}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {project.software_technologies.length > 0 && (
              <div className="glass-panel rounded-lg p-4">
                <h3 className="font-mono-tech text-xs text-sky-400 uppercase tracking-wider mb-2">
                  Software &amp; Technologies
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.software_technologies.map((sw) => (
                    <span key={sw} className="font-mono-tech text-[11px] px-2.5 py-1 rounded border border-cyan-500/30 bg-cyan-500/10">
                      {sw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {project.objectives.length > 0 && (
            <div>
              <h3 className="font-mono-tech text-xs text-sky-400 uppercase tracking-wider mb-2">Objectives</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm opacity-85">
                {project.objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </div>
          )}

          {project.features.length > 0 && (
            <div>
              <h3 className="font-mono-tech text-xs text-sky-400 uppercase tracking-wider mb-2">Key Features</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm opacity-85">
                {project.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          )}

          {infoBlocks.map((block) => (
            <div key={block.label} className="glass-panel rounded-lg p-4">
              <h3 className="font-mono-tech text-xs text-sky-400 uppercase tracking-wider mb-1.5">
                {block.label}
              </h3>
              <p className="text-sm opacity-85 whitespace-pre-line">{block.value}</p>
            </div>
          ))}

          {project.images.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-mono-tech text-xs text-sky-400 uppercase tracking-wider">Gallery</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {project.images.map((img) => (
                  <img
                    key={img.id}
                    src={img.image_url}
                    alt={img.alt_text || project.title}
                    loading="lazy"
                    className="w-full h-48 object-cover rounded-lg border"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                ))}
              </div>
            </div>
          )}

          {(githubUrl || demoUrl || videoUrl || docUrl) && (
            <div className="flex flex-wrap gap-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 text-xs font-mono-tech uppercase"
                >
                  <Github className="h-4 w-4" /> GitHub Repo
                </a>
              )}
              {demoUrl && (
                <a
                  href={demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-mono-tech uppercase hover:border-sky-400"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <ExternalLink className="h-4 w-4" /> Live Demo
                </a>
              )}
              {videoUrl && (
                <a
                  href={videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-mono-tech uppercase hover:border-sky-400"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <PlayCircle className="h-4 w-4" /> Demo Video
                </a>
              )}
              {docUrl && (
                <a
                  href={docUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-mono-tech uppercase hover:border-sky-400"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <FileText className="h-4 w-4" /> Documentation PDF
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
