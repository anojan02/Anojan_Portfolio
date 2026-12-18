import { motion } from 'motion/react';
import { Briefcase } from 'lucide-react';
import type { Experience } from '@anojan/shared';

export function ExperienceSection({ experience }: { experience: Experience[] }) {
  // Automatically hide this section if there are no published records
  if (experience.length === 0) return null;

  return (
    <section id="experience" className="py-20 px-4 sm:px-8 lg:px-16" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="font-mono-tech text-xs tracking-[0.3em] uppercase text-cyan-400 mb-2">
          Industry &amp; Leadership
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-12">Experience</h2>

        <div className="space-y-6">
          {experience.map((exp) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="glass-panel rounded-xl p-6 sm:p-8 border-l-4 border-l-cyan-400"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <Briefcase className="h-5 w-5 text-cyan-400 shrink-0" />
                  <div>
                    <h3 className="font-display text-lg font-bold">{exp.position}</h3>
                    <p className="font-mono-tech text-xs text-sky-400">
                      {exp.organization} {exp.location ? `· ${exp.location}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 font-mono-tech text-xs opacity-75">
                  <span className="uppercase px-2.5 py-0.5 rounded border border-sky-500/30 bg-sky-500/10 text-sky-400">
                    {exp.experience_type}
                  </span>
                  <span>
                    {exp.start_date} — {exp.is_current ? 'Present' : exp.end_date || ''}
                  </span>
                </div>
              </div>

              {exp.description && <p className="text-sm opacity-80 mb-4">{exp.description}</p>}

              {exp.responsibilities.length > 0 && (
                <ul className="list-disc pl-5 text-sm opacity-75 space-y-1 mb-3">
                  {exp.responsibilities.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              )}

              {exp.achievements.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {exp.achievements.map((a) => (
                    <span
                      key={a}
                      className="font-mono-tech text-[11px] px-2.5 py-1 rounded border border-cyan-500/25 bg-cyan-500/5 text-cyan-400"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
