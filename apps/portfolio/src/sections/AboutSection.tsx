import { motion } from 'motion/react';
import type { Milestone, Profile } from '@anojan/shared';

export function AboutSection({
  profile,
  timeline,
}: {
  profile: Profile;
  timeline: Milestone[];
}) {
  const paragraphs = profile.biography.split(/\n\s*\n/).filter(Boolean);

  return (
    <section id="about" className="py-20 px-4 sm:px-8 lg:px-16" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="font-mono-tech text-xs tracking-[0.3em] uppercase text-cyan-400 mb-2">
          System Profile
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-12">About Me</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="space-y-5"
          >
            {paragraphs.map((p, idx) => (
              <p key={idx} className="text-sm sm:text-base opacity-80 leading-relaxed">
                {p}
              </p>
            ))}

            {profile.career_objectives && (
              <div className="glass-panel rounded-xl p-4">
                <h3 className="font-mono-tech text-xs uppercase tracking-widest text-sky-400 mb-1.5">
                  Career Objectives
                </h3>
                <p className="text-sm opacity-85">{profile.career_objectives}</p>
              </div>
            )}

            {profile.interests.length > 0 && (
              <div className="pt-2">
                <h3 className="font-mono-tech text-xs uppercase tracking-widest opacity-60 mb-3">
                  Engineering Focus &amp; Interests
                </h3>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono-tech text-[11px] tracking-wider uppercase px-3 py-1.5 rounded border border-cyan-500/25 bg-cyan-500/5 text-cyan-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {timeline.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="space-y-0"
            >
              {timeline.map((item, idx) => (
                <div key={item.id} className="grid grid-cols-[20px_1fr] gap-5 pb-8 last:pb-0">
                  <div className="flex flex-col items-center">
                    <div className="h-3 w-3 rounded-full bg-sky-500 shadow-[0_0_12px_rgba(13,130,255,0.5)] mt-1" />
                    {idx < timeline.length - 1 && (
                      <div className="w-px flex-1 bg-gradient-to-b from-sky-500/60 to-transparent mt-2" />
                    )}
                  </div>
                  <div>
                    <div className="font-mono-tech text-xs uppercase tracking-widest text-cyan-400 mb-1">
                      {item.year_label}
                    </div>
                    <h3 className="font-display text-base font-semibold mb-1">{item.title}</h3>
                    {item.description && (
                      <p className="text-sm opacity-75 leading-relaxed">{item.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
