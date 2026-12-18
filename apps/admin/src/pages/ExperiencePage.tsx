import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { experienceSchema, type Experience, type ExperienceType } from '@anojan/shared';
import { requireSupabase } from '../lib/supabase';
import { logActivity } from '../lib/activity';
import { useToast } from '../lib/toast';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  LoadingSpinner,
  Modal,
  PageHeader,
  Select,
  TagInput,
  Textarea,
} from '../components/ui';

const emptyExp = () => ({
  organization: '',
  position: '',
  experience_type: 'internship' as ExperienceType,
  location: '',
  start_date: '',
  end_date: '',
  is_current: false,
  description: '',
  responsibilities: [] as string[],
  achievements: [] as string[],
  display_order: 0,
  is_published: true,
});

export function ExperiencePage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Experience | null>(null);
  const [form, setForm] = useState(emptyExp());
  const [deleteTarget, setDeleteTarget] = useState<Experience | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-experience'],
    queryFn: async () => {
      const sb = requireSupabase();
      const { data, error } = await sb.from('experience').select('*').order('display_order');
      if (error) throw error;
      return data as Experience[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = experienceSchema.parse({
        ...form,
        location: form.location || null,
        end_date: form.end_date || null,
        description: form.description || null,
      });
      const sb = requireSupabase();
      if (editing) {
        const { error } = await sb.from('experience').update(parsed).eq('id', editing.id);
        if (error) throw error;
        await logActivity('update', 'experience', editing.id, `Updated experience at ${parsed.organization}`);
      } else {
        const { error } = await sb.from('experience').insert(parsed);
        if (error) throw error;
        await logActivity('create', 'experience', null, `Added experience at ${parsed.organization}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-experience'] });
      setModalOpen(false);
      showToast('Experience saved.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Save failed', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;
      const sb = requireSupabase();
      const { error } = await sb.from('experience').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      await logActivity('delete', 'experience', deleteTarget.id, `Deleted experience at ${deleteTarget.organization}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-experience'] });
      setDeleteTarget(null);
      showToast('Deleted.', 'success');
    },
  });

  const togglePublish = async (item: Experience) => {
    const sb = requireSupabase();
    await sb.from('experience').update({ is_published: !item.is_published }).eq('id', item.id);
    queryClient.invalidateQueries({ queryKey: ['admin-experience'] });
  };

  if (isLoading) return <LoadingSpinner label="Loading experience..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Experience"
        description="Manage internships, employment, research, volunteering, and engineering teams. Hidden on public site when empty."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setForm({ ...emptyExp(), display_order: items.length + 1 });
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Add Experience
          </Button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          title="No experience records yet"
          description="The Experience section on the public portfolio automatically stays hidden until you publish records here."
          action={<Button onClick={() => setModalOpen(true)}>Add First Experience</Button>}
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{item.position}</h3>
                  <Badge variant="info">{item.experience_type}</Badge>
                  <Badge variant={item.is_published ? 'success' : 'warning'}>
                    {item.is_published ? 'Published' : 'Hidden'}
                  </Badge>
                </div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {item.organization} · {item.start_date} – {item.is_current ? 'Present' : item.end_date || ''}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button size="sm" variant="ghost" onClick={() => togglePublish(item)} aria-label="Toggle publish">
                  {item.is_published ? <Eye className="h-4 w-4 text-emerald-400" /> : <EyeOff className="h-4 w-4 text-amber-400" />}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditing(item);
                    setForm({
                      organization: item.organization,
                      position: item.position,
                      experience_type: item.experience_type,
                      location: item.location ?? '',
                      start_date: item.start_date,
                      end_date: item.end_date ?? '',
                      is_current: item.is_current,
                      description: item.description ?? '',
                      responsibilities: item.responsibilities ?? [],
                      achievements: item.achievements ?? [],
                      display_order: item.display_order,
                      is_published: item.is_published,
                    });
                    setModalOpen(true);
                  }}
                  aria-label="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(item)} aria-label="Delete">
                  <Trash2 className="h-4 w-4 text-red-400" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Experience' : 'Add Experience'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Position / Role" required value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
            <Input label="Organization" required value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Type"
              value={form.experience_type}
              onChange={(e) => setForm({ ...form, experience_type: e.target.value as ExperienceType })}
            >
              <option value="internship">Internship</option>
              <option value="employment">Employment</option>
              <option value="freelance">Freelance</option>
              <option value="research">Research</option>
              <option value="volunteer">Volunteer</option>
              <option value="team">Engineering Team</option>
            </Select>
            <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Start Date" required value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} placeholder="Jan 2025" />
            <Input label="End Date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} disabled={form.is_current} />
          </div>
          <Textarea label="Description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TagInput label="Responsibilities" values={form.responsibilities} onChange={(responsibilities) => setForm({ ...form, responsibilities })} />
          <TagInput label="Key Achievements" values={form.achievements} onChange={(achievements) => setForm({ ...form, achievements })} />
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.is_current} onChange={(e) => setForm({ ...form, is_current: e.target.checked })} />
              Current role
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
              Published
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saveMutation.isPending}>Save</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experience"
        message={`Delete "${deleteTarget?.position}" at "${deleteTarget?.organization}"?`}
        confirmLabel="Delete"
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
