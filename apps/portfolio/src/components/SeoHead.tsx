import { useEffect } from 'react';
import type { Profile, SiteSettings, SocialLink } from '@anojan/shared';

export function SeoHead({
  profile,
  settings,
  socials,
}: {
  profile: Profile;
  settings: SiteSettings;
  socials: SocialLink[];
}) {
  useEffect(() => {
    document.title = settings.site_title || `${profile.full_name} — Portfolio`;

    const setMeta = (name: string, content: string, attr: 'name' | 'property' = 'name') => {
      let el = document.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('description', settings.site_description);
    if (settings.seo_keywords?.length) {
      setMeta('keywords', settings.seo_keywords.join(', '));
    }
    setMeta('og:title', settings.site_title, 'property');
    setMeta('og:description', settings.site_description, 'property');
    if (settings.og_image_url) {
      setMeta('og:image', settings.og_image_url, 'property');
    }

    const scriptId = 'person-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: profile.full_name,
      jobTitle: profile.professional_title,
      description: profile.short_intro,
      email: `mailto:${profile.email}`,
      address: {
        '@type': 'PostalAddress',
        addressCountry: profile.location,
      },
      sameAs: socials
        .filter((s) => s.url.startsWith('http'))
        .map((s) => s.url),
    });
  }, [profile, settings, socials]);

  return null;
}
