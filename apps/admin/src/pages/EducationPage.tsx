import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Eye, EyeOff, ArrowUp, ArrowDown } from 'lucide-react';
import { educationSchema, type Education } from '@anojan/shared';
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
  TagInput,
  Textarea,
} from '../components/ui';

const emptyEdu = () => ({
  institution: '',
  short_name: '',
  degree: '',
  specialization: '',
  start_date: '',
  end_date: '',
  is_current: true,
  status_label: '',
  gpa_or_grade: '',
  description: '',
  coursework: [] as string[],
  achievements: [] as string[],
  display_order: 0,
  is_published: true,
});

export function EducationPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Education | null>(null);
  const [form, setForm] = useState(emptyEdu());
  const [deleteTarget, setDeleteTarget] = useState<Education | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-education'],
    queryFn: async () => {
      const sb = requireSupabase();
      const { data, error } = await sb.from('education').select('*').order('display_order');
      if (error) throw error;
      return data as Education[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = educationSchema.parse({
        ...form,
        short_name: form.short_name || null,
        specialization: form.specialization || null,
        end_date: form.end_date || null,
        status_label: form.status_label || null,
        gpa_or_grade: form.gpa_or_grade || null,
        description: form.description || null,
      });
      const sb = requireSupabase();
      if (editing) {
        const { error } = await sb.from('education').update(parsed).eq('id', editing.id);
        if (error) throw error;
        await logActivity('update', 'education', editing.id, `Updated education at ${parsed.institution}`);
      } else {
        const { error } = await sb.from('education').insert(parsed);
        if (error) throw error;
        await logActivity('create', 'education', null, `Added education at ${parsed.institution}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-education'] });
      setModalOpen(false);
      showToast('Education record saved.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Save failed', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;
      const sb = requireSupabase();
      const { error } = await sb.from('education').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      await logActivity('delete', 'education', deleteTarget.id, `Deleted education at ${deleteTarget.institution}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-education'] });
      setDeleteTarget(null);
      showToast('Deleted.', 'success');
    },
  });

  const togglePublish = async (item: Education) => {
    const sb = requireSupabase();
    await sb.from('education').update({ is_published: !item.is_published }).eq('id', item.id);
    queryClient.invalidateQueries({ queryKey: ['admin-education'] });
  };

  const moveItem = async (item: Education, dir: -1 | 1) => {
    const idx = items.findIndex((x) => x.id === item.id);
    const other = items[idx + dir];
    if (!other) return;
    const sb = requireSupabase();
    await Promise.all([
      sb.from('education').update({ display_order: other.display_order }).eq('id', item.id),
      sb.from('education').update({ display_order: item.display_order }).eq('id', other.id),
    ]);
    queryClient.invalidateQueries({ queryKey: ['admin-education'] });
  };

  if (isLoading) return <LoadingSpinner label="Loading education records..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Education"
        description="Manage universities, degrees, coursework, and academic status."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setForm({ ...emptyEdu(), display_order: items.length + 1 });
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Add Education
          </Button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          title="No education records"
          description="Add your academic qualifications."
          action={
            <Button onClick={() => setModalOpen(true)}>Add Education</Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{item.institution}</h3>
                  <Badge variant={item.is_published ? 'success' : 'warning'}>
                    {item.is_published ? 'Published' : 'Hidden'}
                  </Badge>
                </div>
                <p className="text-sm text-sky-400">{item.degree}</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {item.start_date} – {item.is_current ? 'Present' : item.end_date || ''} · {item.coursework.length} courses
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button size="sm" variant="ghost" onClick={() => moveItem(item, -1)} aria-label="Move up">
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => moveItem(item, 1)} aria-label="Move down">
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => togglePublish(item)} aria-label="Toggle publish">
                  {item.is_published ? <Eye className="h-4 w-4 text-emerald-400" /> : <EyeOff className="h-4 w-4 text-amber-400" />}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditing(item);
                    setForm({
                      institution: item.institution,
                      short_name: item.short_name ?? '',
                      degree: item.degree,
                      specialization: item.specialization ?? '',
                      start_date: item.start_date,
                      end_date: item.end_date ?? '',
                      is_current: item.is_current,
                      status_label: item.status_label ?? '',
                      gpa_or_grade: item.gpa_or_grade ?? '',
                      description: item.description ?? '',
                      coursework: item.coursework ?? [],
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Education' : 'Add Education'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Institution"
              required
              value={form.institution}
              onChange={(e) => setForm({ ...form, institution: e.target.value })}
              className="sm:col-span-2"
            />
            <Input
              label="Short Name (e.g. SLIIT)"
              value={form.short_name}
              onChange={(e) => setForm({ ...form, short_name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Degree"
              required
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
            />
            <Input
              label="Specialization"
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Start Date"
              required
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              placeholder="2022"
            />
            <Input
              label="End Date"
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              disabled={form.is_current}
            />
            <Input
              label="Status Label"
              value={form.status_label}
              onChange={(e) => setForm({ ...form, status_label: e.target.value })}
              placeholder="Year 3 — Semester 2 · Active"
            />
          </div>
          <TagInput label="Relevant Coursework" values={form.coursework} onChange={(coursework) => setForm({ ...form, coursework })} />
          <TagInput label="Academic Achievements" values={form.achievements} onChange={(achievements) => setForm({ ...form, achievements })} />
          <Textarea label="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.is_current} onChange={(e) => setForm({ ...form, is_current: e.target.checked })} />
              Currently enrolled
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
        title="Delete Education"
        message={`Delete "${deleteTarget?.institution}"?`}
        confirmLabel="Delete"
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
