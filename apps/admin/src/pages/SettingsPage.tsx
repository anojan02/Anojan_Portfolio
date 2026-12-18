import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { siteSettingsSchema, type SiteSettings, type ThemeMode } from '@anojan/shared';
import { requireSupabase } from '../lib/supabase';
import { logActivity } from '../lib/activity';
import { useToast } from '../lib/toast';
import { Button, Card, Input, LoadingSpinner, PageHeader, Select, TagInput, Textarea } from '../components/ui';

const SECTIONS = ['hero', 'about', 'education', 'skills', 'projects', 'experience', 'certificates', 'milestones', 'contact'];

export function SettingsPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: async () => {
      const sb = requireSupabase();
      const { data, error } = await sb.from('site_settings').select('*').limit(1).maybeSingle();
      if (error) throw error;
      return data as SiteSettings | null;
    },
  });

  const [form, setForm] = useState({
    site_title: '',
    site_description: '',
    brand_name: 'AR // CSE',
    logo_url: '',
    favicon_url: '',
    og_image_url: '',
    default_theme: 'dark' as ThemeMode,
    accent_color: '#00d4ff',
    footer_text: '',
    section_visibility: {} as Record<string, boolean>,
    section_order: SECTIONS,
    seo_keywords: [] as string[],
  });

  useEffect(() => {
    if (settings) {
      setForm({
        site_title: settings.site_title,
        site_description: settings.site_description,
        brand_name: settings.brand_name,
        logo_url: settings.logo_url ?? '',
        favicon_url: settings.favicon_url ?? '',
        og_image_url: settings.og_image_url ?? '',
        default_theme: settings.default_theme,
        accent_color: settings.accent_color,
        footer_text: settings.footer_text,
        section_visibility: settings.section_visibility ?? {},
        section_order: settings.section_order ?? SECTIONS,
        seo_keywords: settings.seo_keywords ?? [],
      });
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = siteSettingsSchema.parse({
        ...form,
        logo_url: form.logo_url || null,
        favicon_url: form.favicon_url || null,
        og_image_url: form.og_image_url || null,
      });
      const sb = requireSupabase();
      if (settings?.id) {
        const { error } = await sb.from('site_settings').update(parsed).eq('id', settings.id);
        if (error) throw error;
        await logActivity('update', 'site_settings', settings.id, 'Updated website & SEO settings');
      } else {
        const { error } = await sb.from('site_settings').insert(parsed);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      showToast('Site settings saved.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Save failed', 'error'),
  });

  if (isLoading) return <LoadingSpinner label="Loading settings..." />;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveMutation.mutate();
      }}
      className="space-y-6"
    >
      <PageHeader
        title="Website Settings & SEO"
        description="Configure metadata, branding, default theme, and section visibility."
        actions={
          <Button type="submit" loading={saveMutation.isPending}>
            <Save className="h-4 w-4" /> Save Settings
          </Button>
        }
      />

      <Card className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Website Title" required value={form.site_title} onChange={(e) => setForm({ ...form, site_title: e.target.value })} />
          <Input label="Brand Name" required value={form.brand_name} onChange={(e) => setForm({ ...form, brand_name: e.target.value })} />
        </div>
        <Textarea label="Meta Description" rows={3} required value={form.site_description} onChange={(e) => setForm({ ...form, site_description: e.target.value })} />
        <TagInput label="SEO Keywords" values={form.seo_keywords} onChange={(seo_keywords) => setForm({ ...form, seo_keywords })} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select label="Default Theme" value={form.default_theme} onChange={(e) => setForm({ ...form, default_theme: e.target.value as ThemeMode })}>
            <option value="dark">Dark (Default)</option>
            <option value="light">Light</option>
          </Select>
          <Input label="Accent Color (Hex)" value={form.accent_color} onChange={(e) => setForm({ ...form, accent_color: e.target.value })} />
          <Input label="Footer Text" value={form.footer_text} onChange={(e) => setForm({ ...form, footer_text: e.target.value })} />
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-sm font-semibold">Section Visibility</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {SECTIONS.map((sec) => (
            <label key={sec} className="flex items-center gap-2 text-sm capitalize cursor-pointer">
              <input
                type="checkbox"
                checked={form.section_visibility[sec] ?? true}
                onChange={(e) =>
                  setForm({
                    ...form,
                    section_visibility: { ...form.section_visibility, [sec]: e.target.checked },
                  })
                }
              />
              {sec}
            </label>
          ))}
        </div>
      </Card>
    </form>
  );
}
