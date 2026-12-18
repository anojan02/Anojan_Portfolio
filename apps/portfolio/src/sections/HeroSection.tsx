import { motion } from 'motion/react';
import { Download, Github, Linkedin, Mail, MapPin, ArrowRight } from 'lucide-react';
import { sanitizeUrl, type Profile, type ResumeVersion, type SocialLink } from '@anojan/shared';
import { CircuitCanvas } from '../components/CircuitCanvas';

export function HeroSection({
  profile,
  socials,
  activeResume,
  projectCount,
  skillDomainCount,
  onOpenCv,
}: {
  profile: Profile;
  socials: SocialLink[];
  activeResume: ResumeVersion | null;
  projectCount: number;
  skillDomainCount: number;
  onOpenCv: () => void;
}) {
  const nameParts = profile.full_name.split(' ');
  const firstName = nameParts[0] || profile.full_name;
  const restName = nameParts.slice(1).join(' ');

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center pt-24 pb-16 px-4 sm:px-8 lg:px-16 overflow-hidden"
    >
      <CircuitCanvas />
      <div className="circuit-grid-bg absolute inset-0 pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-8 space-y-6"
        >
          {profile.is_available && (
            <div className="inline-flex items-center gap-2.5 font-mono-tech text-xs tracking-[0.2em] uppercase px-4 py-1.5 rounded border border-cyan-500/30 bg-cyan-500/5 text-cyan-400">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              {profile.availability_status}
            </div>
          )}

          <div>
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05]">
              {firstName}
              {restName && (
                <>
                  <br />
                  <span className="text-sky-400">{restName}</span>
                </>
              )}
            </h1>
            <p className="font-mono-tech text-xs sm:text-sm tracking-[0.18em] uppercase text-sky-400 mt-4">
              {profile.professional_title}
            </p>
          </div>

          <p className="text-xl sm:text-2xl font-medium max-w-3xl leading-snug">
            {profile.hero_tagline}
          </p>

          <p className="text-sm sm:text-base max-w-2xl opacity-75 leading-relaxed">
            {profile.short_intro}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenCv}
              className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-mono-tech text-xs tracking-wider uppercase px-6 py-3.5 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" />
              {activeResume ? 'Download CV' : 'CV Status'}
            </button>
            <a
              href="#projects"
              className="inline-flex items-center gap-2 border px-6 py-3.5 rounded-lg font-mono-tech text-xs tracking-wider uppercase hover:border-sky-400 hover:text-sky-400 transition-colors"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              View Projects <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 border px-6 py-3.5 rounded-lg font-mono-tech text-xs tracking-wider uppercase hover:border-sky-400 hover:text-sky-400 transition-colors"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              Contact Me
            </a>
          </div>

          {/* Social Links */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {socials.map((s) => {
              const safeUrl = sanitizeUrl(s.url);
              if (!safeUrl) return null;
              const lower = s.platform.toLowerCase();
              const Icon = lower.includes('github')
                ? Github
                : lower.includes('linkedin')
                ? Linkedin
                : Mail;
              return (
                <a
                  key={s.id}
                  href={safeUrl}
                  target={safeUrl.startsWith('http') ? '_blank' : undefined}
                  rel={safeUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-2 text-xs font-mono-tech opacity-75 hover:opacity-100 hover:text-sky-400 transition-colors px-3 py-1.5 rounded border"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{s.platform}</span>
                </a>
              );
            })}
          </div>

          {/* Real Calculated Stats */}
          <div className="flex flex-wrap gap-8 sm:gap-12 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-cyan-400">
                {projectCount}
              </div>
              <div className="font-mono-tech text-[11px] uppercase tracking-widest opacity-70">
                Published Projects
              </div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-cyan-400">
                {skillDomainCount}
              </div>
              <div className="font-mono-tech text-[11px] uppercase tracking-widest opacity-70">
                Skill Domains
              </div>
            </div>
            {profile.study_year_label && (
              <div>
                <div className="font-display text-lg sm:text-xl font-bold text-cyan-400 pt-1">
                  {profile.study_year_label}
                </div>
                <div className="font-mono-tech text-[11px] uppercase tracking-widest opacity-70">
                  Academic Standing
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-4 flex flex-col items-center gap-4"
        >
          <div className="p-1 rounded-full bg-gradient-to-tr from-sky-500 via-cyan-400 to-blue-600 shadow-xl">
            <div className="h-48 w-48 sm:h-56 sm:w-56 rounded-full overflow-hidden bg-slate-950 flex items-center justify-center">
              {profile.profile_image_url ? (
                <img
                  src={profile.profile_image_url}
                  alt={profile.full_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-display text-4xl font-bold text-sky-400">
                  {profile.initials}
                </span>
              )}
            </div>
          </div>
          <div className="glass-panel rounded-xl px-5 py-3 text-center space-y-1">
            <div className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-widest opacity-80">
              <MapPin className="h-3.5 w-3.5 text-cyan-400" />
              <span>{profile.location}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
