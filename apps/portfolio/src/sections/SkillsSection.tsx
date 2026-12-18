import { motion } from 'motion/react';
import type { SkillCategoryWithSkills } from '@anojan/shared';

export function SkillsSection({ categories }: { categories: SkillCategoryWithSkills[] }) {
  if (categories.length === 0) return null;

  return (
    <section id="skills" className="py-20 px-4 sm:px-8 lg:px-16" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="font-mono-tech text-xs tracking-[0.3em] uppercase text-cyan-400 mb-2">
          Technical Stack
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-12">Skills &amp; Expertise</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => {
            if (cat.skills.length === 0) return null;
            const hasBars = cat.skills.some((s) => s.proficiency !== null);

            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                className="glass-panel rounded-xl p-6 hover:border-sky-500/45 transition-colors"
              >
                <h3 className="font-mono-tech text-xs tracking-[0.2em] uppercase text-cyan-400 pb-3 mb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  {cat.name}
                </h3>

                {hasBars ? (
                  <div className="space-y-4">
                    {cat.skills.map((skill) => (
                      <div key={skill.id} className="space-y-1.5">
                        <div className="flex justify-between text-sm">
                          <span>{skill.name}</span>
                          {skill.proficiency !== null && (
                            <span className="font-mono-tech text-xs text-sky-400">
                              {skill.proficiency}%
                            </span>
                          )}
                        </div>
                        {skill.proficiency !== null && (
                          <div className="h-1.5 rounded-full bg-slate-500/20 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${skill.proficiency}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.8 }}
                              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {cat.skills.map((skill) => (
                      <span
                        key={skill.id}
                        className="font-mono-tech text-xs px-3 py-1.5 rounded border opacity-85 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
