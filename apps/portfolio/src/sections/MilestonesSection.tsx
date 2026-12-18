import { motion } from 'motion/react';
import type { Milestone } from '@anojan/shared';

export function MilestonesSection({
  statMilestones,
  computedStats,
}: {
  statMilestones: Milestone[];
  computedStats: { label: string; value: number }[];
}) {
  const allStats = [
    ...computedStats,
    ...statMilestones
      .filter((m) => m.metric_value !== null)
      .map((m) => ({ label: m.metric_label || m.title, value: m.metric_value! })),
  ];

  if (allStats.length === 0) return null;

  return (
    <section id="milestones" className="py-20 px-4 sm:px-8 lg:px-16" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="font-mono-tech text-xs tracking-[0.3em] uppercase text-cyan-400 mb-2">
          Engineering Journey
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-12">Milestones</h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {allStats.map((stat, idx) => (
            <motion.div
              key={`${stat.label}-${idx}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="glass-panel rounded-xl p-6 text-center hover:border-cyan-400/40 transition-colors"
            >
              <div className="font-display text-3xl sm:text-4xl font-black text-cyan-400 mb-2">
                {stat.value}
              </div>
              <div className="font-mono-tech text-[11px] uppercase tracking-wider opacity-75 leading-relaxed">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
