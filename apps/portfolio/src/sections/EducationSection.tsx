import { motion } from 'motion/react';
import { GraduationCap } from 'lucide-react';
import type { Education } from '@anojan/shared';

export function EducationSection({ education }: { education: Education[] }) {
  if (education.length === 0) return null;

  return (
    <section id="education" className="py-20 px-4 sm:px-8 lg:px-16">
      <div className="max-w-7xl mx-auto">
        <div className="font-mono-tech text-xs tracking-[0.3em] uppercase text-cyan-400 mb-2">
          Academic Record
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-12">Education</h2>

        <div className="space-y-6">
          {education.map((edu) => (
            <motion.div
              key={edu.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="glass-panel rounded-xl p-6 sm:p-10 relative overflow-hidden border-l-4 border-l-sky-500 max-w-4xl"
            >
              {edu.short_name && (
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute right-8 top-6 font-display text-5xl font-black opacity-5 pointer-events-none"
                >
                  {edu.short_name}
                </div>
              )}

              <div className="flex items-start gap-3 mb-2">
                <GraduationCap className="h-6 w-6 text-sky-400 shrink-0 mt-1" />
                <div>
                  <h3 className="font-display text-xl font-bold">{edu.institution}</h3>
                  <p className="font-mono-tech text-sm text-cyan-400 mt-1">{edu.degree}</p>
                </div>
              </div>

              {edu.specialization && (
                <p className="text-sm opacity-75 mt-2">{edu.specialization}</p>
              )}

              <div className="flex flex-wrap items-center gap-3 mt-4 mb-6">
                {edu.status_label && (
                  <span className="font-mono-tech text-[11px] uppercase tracking-wider px-3 py-1 rounded bg-sky-600 text-white">
                    {edu.status_label}
                  </span>
                )}
                <span className="font-mono-tech text-xs opacity-70">
                  {edu.start_date} — {edu.is_current ? 'Present' : edu.end_date || ''}
                </span>
                {edu.gpa_or_grade && (
                  <span className="font-mono-tech text-xs text-cyan-400">{edu.gpa_or_grade}</span>
                )}
              </div>

              {edu.coursework.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-mono-tech text-xs uppercase tracking-widest text-cyan-400">
                    Relevant Coursework
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                    {edu.coursework.map((course) => (
                      <div
                        key={course}
                        className="font-mono-tech text-xs px-3 py-2.5 rounded border flex items-center gap-2 opacity-85"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <span className="text-sky-400">▸</span>
                        <span>{course}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {edu.achievements.length > 0 && (
                <div className="mt-6 space-y-2">
                  <h4 className="font-mono-tech text-xs uppercase tracking-widest text-cyan-400">
                    Academic Achievements
                  </h4>
                  <ul className="list-disc pl-5 text-sm opacity-80 space-y-1">
                    {edu.achievements.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
