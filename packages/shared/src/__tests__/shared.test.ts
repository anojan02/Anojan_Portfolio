import { describe, expect, it } from 'vitest';
import {
  contactFormSchema,
  formatBytes,
  sanitizeFileName,
  sanitizeUrl,
  slugify,
} from '../index';

describe('shared utilities', () => {
  it('slugify normalizes titles', () => {
    expect(slugify('Agni Wing UAV Project — Fixed-Wing!')).toBe('agni-wing-uav-project-fixed-wing');
  });

  it('sanitizeUrl blocks javascript: and data: URLs while allowing https and relative paths', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeUrl('https://github.com/anojan02')).toBe('https://github.com/anojan02');
    expect(sanitizeUrl('mailto:anojrasan02@gmail.com')).toBe('mailto:anojrasan02@gmail.com');
    expect(sanitizeUrl('/images/profile.jpg')).toBe('/images/profile.jpg');
  });

  it('formatBytes formats file sizes', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1024)).toBe('1.0 KB');
    expect(formatBytes(1048576)).toBe('1.0 MB');
  });

  it('sanitizeFileName produces safe unique filenames', () => {
    const out = sanitizeFileName('My Resume (Final)!!.pdf');
    expect(out).toMatch(/^my-resume-final-\d+\.pdf$/);
  });
});

describe('contactFormSchema', () => {
  it('accepts valid submissions', () => {
    const res = contactFormSchema.safeParse({
      sender_name: 'Jane Doe',
      sender_email: 'jane@example.com',
      subject: 'Embedded Systems Internship',
      message: 'Hello Anojan, we would like to schedule an interview.',
      website: '',
    });
    expect(res.success).toBe(true);
  });

  it('rejects honeypot-filled submissions and invalid emails', () => {
    const res = contactFormSchema.safeParse({
      sender_name: 'Bot',
      sender_email: 'not-an-email',
      subject: 'Hi',
      message: 'short',
      website: 'https://spam.example.com',
    });
    expect(res.success).toBe(false);
  });
});
