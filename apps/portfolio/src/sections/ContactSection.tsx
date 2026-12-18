import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Github, Linkedin, Mail, MapPin, Phone, Send } from 'lucide-react';
import {
  contactFormSchema,
  sanitizeUrl,
  type ContactFormValues,
  type Profile,
  type SocialLink,
} from '@anojan/shared';
import { submitContactMessage } from '../services/portfolioApi';

export function ContactSection({
  profile,
  socials,
}: {
  profile: Profile;
  socials: SocialLink[];
}) {
  const [submitState, setSubmitState] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      sender_name: '',
      sender_email: '',
      subject: '',
      message: '',
      website: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitState('idle');
    setErrorMsg('');
    try {
      await submitContactMessage(values);
      setSubmitState('success');
      reset();
    } catch (err) {
      setSubmitState('error');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send message.');
    }
  };

  return (
    <section id="contact" className="py-20 px-4 sm:px-8 lg:px-16">
      <div className="max-w-7xl mx-auto">
        <div className="font-mono-tech text-xs tracking-[0.3em] uppercase text-cyan-400 mb-2">
          Establish Link
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold mb-12">Contact Me</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Contact Cards */}
          <div className="space-y-4">
            <a
              href={`mailto:${profile.email}`}
              className="glass-panel rounded-xl p-5 flex items-center gap-4 hover:border-sky-500/50 transition-colors"
            >
              <Mail className="h-5 w-5 text-cyan-400 shrink-0" />
              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-widest text-cyan-400">
                  Email
                </div>
                <div className="text-sm font-medium">{profile.email}</div>
              </div>
            </a>

            {profile.phone && (
              <div className="glass-panel rounded-xl p-5 flex items-center gap-4">
                <Phone className="h-5 w-5 text-cyan-400 shrink-0" />
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-cyan-400">
                    Phone
                  </div>
                  <div className="text-sm font-medium">{profile.phone}</div>
                </div>
              </div>
            )}

            {socials
              .filter((s) => !s.url.startsWith('mailto:'))
              .map((s) => {
                const url = sanitizeUrl(s.url);
                if (!url) return null;
                const Icon = s.platform.toLowerCase().includes('github') ? Github : Linkedin;
                return (
                  <a
                    key={s.id}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-panel rounded-xl p-5 flex items-center gap-4 hover:border-sky-500/50 transition-colors"
                  >
                    <Icon className="h-5 w-5 text-cyan-400 shrink-0" />
                    <div>
                      <div className="font-mono-tech text-[10px] uppercase tracking-widest text-cyan-400">
                        {s.platform}
                      </div>
                      <div className="text-sm font-medium">{s.label}</div>
                    </div>
                  </a>
                );
              })}

            <div className="glass-panel rounded-xl p-5 flex items-center gap-4">
              <MapPin className="h-5 w-5 text-cyan-400 shrink-0" />
              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-widest text-cyan-400">
                  Location
                </div>
                <div className="text-sm font-medium">{profile.location}</div>
              </div>
            </div>
          </div>

          {/* Validated Contact Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="glass-panel rounded-xl p-6 sm:p-8 space-y-4" noValidate>
            {/* Honeypot for spam bots */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
              {...register('website')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="font-mono-tech text-[11px] uppercase tracking-wider opacity-75">
                  Your Name
                </span>
                <input
                  type="text"
                  placeholder="John Smith"
                  className="w-full rounded-lg border px-3.5 py-2.5 text-sm bg-transparent outline-none focus:border-sky-400"
                  style={{ borderColor: 'var(--border-subtle)' }}
                  {...register('sender_name')}
                />
                {errors.sender_name && (
                  <span className="text-xs text-red-400">{errors.sender_name.message}</span>
                )}
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono-tech text-[11px] uppercase tracking-wider opacity-75">
                  Your Email
                </span>
                <input
                  type="email"
                  placeholder="recruiter@company.com"
                  className="w-full rounded-lg border px-3.5 py-2.5 text-sm bg-transparent outline-none focus:border-sky-400"
                  style={{ borderColor: 'var(--border-subtle)' }}
                  {...register('sender_email')}
                />
                {errors.sender_email && (
                  <span className="text-xs text-red-400">{errors.sender_email.message}</span>
                )}
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider opacity-75">
                Subject
              </span>
              <input
                type="text"
                placeholder="Internship Opportunity / Collaboration"
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm bg-transparent outline-none focus:border-sky-400"
                style={{ borderColor: 'var(--border-subtle)' }}
                {...register('subject')}
              />
              {errors.subject && (
                <span className="text-xs text-red-400">{errors.subject.message}</span>
              )}
            </label>

            <label className="block space-y-1.5">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider opacity-75">
                Message
              </span>
              <textarea
                rows={5}
                placeholder="I'd like to discuss an engineering opportunity..."
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm bg-transparent outline-none focus:border-sky-400 resize-y"
                style={{ borderColor: 'var(--border-subtle)' }}
                {...register('message')}
              />
              {errors.message && (
                <span className="text-xs text-red-400">{errors.message.message}</span>
              )}
            </label>

            {submitState === 'success' && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Thank you! Your message has been securely delivered.</span>
              </div>
            )}

            {submitState === 'error' && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-400">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white font-mono-tech text-xs uppercase tracking-wider px-6 py-3 rounded-lg transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
