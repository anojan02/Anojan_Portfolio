import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, Upload } from 'lucide-react';
import { profileSchema, type Profile } from '@anojan/shared';
import { requireSupabase } from '../lib/supabase';
import { uploadValidatedFile } from '../lib/storage';
import { logActivity } from '../lib/activity';
import { useToast } from '../lib/toast';
import { Button, Card, Input, LoadingSpinner, PageHeader, TagInput, Textarea } from '../components/ui';

export function ProfilePage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['admin-profile'],
    queryFn: async () => {
      const sb = requireSupabase();
      const { data, error } = await sb.from('profile').select('*').limit(1).maybeSingle();
      if (error) throw error;
      return data as Profile | null;
    },
  });

  const [form, setForm] = useState<Omit<Profile, 'id' | 'updated_at'>>({
    full_name: '',
    initials: 'AR // CSE',
    professional_title: '',
    hero_tagline: '',
    short_intro: '',
    biography: '',
    career_objectives: '',
    interests: [],
    profile_image_url: '',
    email: '',
    phone: '',
    location: '',
    availability_status: '',
    is_available: true,
    study_year_label: '',
  });

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name,
        initials: profile.initials,
        professional_title: profile.professional_title,
        hero_tagline: profile.hero_tagline,
        short_intro: profile.short_intro,
        biography: profile.biography,
        career_objectives: profile.career_objectives ?? '',
        interests: profile.interests ?? [],
        profile_image_url: profile.profile_image_url ?? '',
        email: profile.email,
        phone: profile.phone ?? '',
        location: profile.location,
        availability_status: profile.availability_status,
        is_available: profile.is_available,
        study_year_label: profile.study_year_label ?? '',
      });
    }
  }, [profile]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = profileSchema.parse({
        ...form,
        career_objectives: form.career_objectives || null,
        profile_image_url: form.profile_image_url || null,
        phone: form.phone || null,
        study_year_label: form.study_year_label || null,
      });
      const sb = requireSupabase();
      if (profile?.id) {
        const { error } = await sb.from('profile').update(parsed).eq('id', profile.id);
        if (error) throw error;
        await logActivity('update', 'profile', profile.id, `Updated profile for ${parsed.full_name}`);
      } else {
        const { error } = await sb.from('profile').insert(parsed);
        if (error) throw error;
        await logActivity('create', 'profile', null, `Created profile for ${parsed.full_name}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-profile'] });
      showToast('Profile saved and published.', 'success');
    },
    onError: (err) => {
      showToast(err instanceof Error ? err.message : 'Failed to save profile', 'error');
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadValidatedFile({
        bucket: 'portfolio-public',
        folder: 'profile',
        file,
        category: 'profile',
        altText: `${form.full_name} profile photo`,
      });
      if (res.publicUrl) {
        setForm((prev) => ({ ...prev, profile_image_url: res.publicUrl }));
        showToast('Profile photo uploaded. Click Save Changes to publish.', 'success');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  if (isLoading) return <LoadingSpinner label="Loading profile..." />;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveMutation.mutate();
      }}
      className="space-y-6"
    >
      <PageHeader
        title="Profile Management"
        description="Manage your hero identity, biography, availability, and profile photo."
        actions={
          <Button type="submit" loading={saveMutation.isPending}>
            <Save className="h-4 w-4" /> Save Changes
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="space-y-4">
          <h2 className="text-sm font-semibold">Profile Picture</h2>
          <div className="flex flex-col items-center gap-4">
            <div className="h-40 w-40 rounded-full overflow-hidden border-2 border-sky-500/40 bg-slate-900 flex items-center justify-center">
              {form.profile_image_url ? (
                <img
                  src={form.profile_image_url}
                  alt={form.full_name || 'Profile'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-sky-400">{form.initials}</span>
              )}
            </div>
            <label className="cursor-pointer">
              <span className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-white/5" style={{ borderColor: 'var(--border-color)' }}>
                <Upload className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload New Photo'}
              </span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImageUpload} disabled={uploading} />
            </label>
          </div>
          <Input
            label="Image URL"
            value={form.profile_image_url ?? ''}
            onChange={(e) => setForm({ ...form, profile_image_url: e.target.value })}
            placeholder="/images/profile.jpg or https://..."
          />
        </Card>

        <Card className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            />
            <Input
              label="Brand Initials"
              required
              value={form.initials}
              onChange={(e) => setForm({ ...form, initials: e.target.value })}
            />
          </div>
          <Input
            label="Professional Title"
            required
            value={form.professional_title}
            onChange={(e) => setForm({ ...form, professional_title: e.target.value })}
          />
          <Input
            label="Hero Tagline"
            required
            value={form.hero_tagline}
            onChange={(e) => setForm({ ...form, hero_tagline: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Availability Status"
              required
              value={form.availability_status}
              onChange={(e) => setForm({ ...form, availability_status: e.target.value })}
            />
            <Input
              label="Study Year Label"
              value={form.study_year_label ?? ''}
              onChange={(e) => setForm({ ...form, study_year_label: e.target.value })}
              placeholder="e.g. Year 3 — Semester 2"
            />
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
              className="rounded"
            />
            <span>Show active availability badge on hero section</span>
          </label>
        </Card>
      </div>

      <Card className="space-y-4">
        <Textarea
          label="Short Hero Introduction"
          rows={3}
          required
          value={form.short_intro}
          onChange={(e) => setForm({ ...form, short_intro: e.target.value })}
        />
        <Textarea
          label="About Me Biography (Separate paragraphs with blank lines)"
          rows={6}
          required
          value={form.biography}
          onChange={(e) => setForm({ ...form, biography: e.target.value })}
        />
        <Textarea
          label="Career Objectives"
          rows={3}
          value={form.career_objectives ?? ''}
          onChange={(e) => setForm({ ...form, career_objectives: e.target.value })}
        />
        <TagInput
          label="Engineering Interests"
          values={form.interests}
          onChange={(interests) => setForm({ ...form, interests })}
          placeholder="Add an interest (e.g. Embedded Systems)"
        />
      </Card>

      <Card className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          label="Contact Email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Input
          label="Phone (Optional)"
          value={form.phone ?? ''}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <Input
          label="Location"
          required
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
        />
      </Card>
    </form>
  );
}
