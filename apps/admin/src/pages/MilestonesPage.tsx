import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { milestoneSchema, type Milestone, type MilestoneType } from '@anojan/shared';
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
  Textarea,
} from '../components/ui';

const emptyMilestone = () => ({
  year_label: '',
  title: '',
  description: '',
  icon: '',
  metric_value: '',
  metric_label: '',
  milestone_type: 'timeline' as MilestoneType,
  display_order: 0,
  is_published: true,
});

export function MilestonesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Milestone | null>(null);
  const [form, setForm] = useState(emptyMilestone());
  const [deleteTarget, setDeleteTarget] = useState<Milestone | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-milestones'],
    queryFn: async () => {
      const sb = requireSupabase();
      const { data, error } = await sb.from('milestones').select('*').order('display_order');
      if (error) throw error;
      return data as Milestone[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = milestoneSchema.parse({
        ...form,
        description: form.description || null,
        icon: form.icon || null,
        metric_value: form.metric_value === '' ? null : Number(form.metric_value),
        metric_label: form.metric_label || null,
      });
      const sb = requireSupabase();
      if (editing) {
        const { error } = await sb.from('milestones').update(parsed).eq('id', editing.id);
        if (error) throw error;
        await logActivity('update', 'milestone', editing.id, `Updated milestone "${parsed.title}"`);
      } else {
        const { error } = await sb.from('milestones').insert(parsed);
        if (error) throw error;
        await logActivity('create', 'milestone', null, `Created milestone "${parsed.title}"`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-milestones'] });
      setModalOpen(false);
      showToast('Milestone saved.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Save failed', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;
      const sb = requireSupabase();
      const { error } = await sb.from('milestones').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      await logActivity('delete', 'milestone', deleteTarget.id, `Deleted milestone "${deleteTarget.title}"`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-milestones'] });
      setDeleteTarget(null);
      showToast('Milestone deleted.', 'success');
    },
  });

  if (isLoading) return <LoadingSpinner label="Loading milestones..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Milestones & Timeline"
        description="Manage your academic/engineering timeline and milestone highlight cards."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setForm({ ...emptyMilestone(), display_order: items.length + 1 });
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Add Milestone
          </Button>
        }
      />

      {items.length === 0 ? (
        <EmptyState title="No milestones yet" description="Add timeline events or engineering milestones." action={<Button onClick={() => setModalOpen(true)}>Add Milestone</Button>} />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code text-xs text-sky-400">{item.year_label}</span>
                  <h3 className="font-semibold">{item.title}</h3>
                  <Badge variant="info">{item.milestone_type}</Badge>
                  {item.metric_value !== null && <Badge>{item.metric_value}</Badge>}
                  <Badge variant={item.is_published ? 'success' : 'warning'}>
                    {item.is_published ? 'Published' : 'Hidden'}
                  </Badge>
                </div>
                {item.description && (
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{item.description}</p>
                )}
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    const sb = requireSupabase();
                    await sb.from('milestones').update({ is_published: !item.is_published }).eq('id', item.id);
                    queryClient.invalidateQueries({ queryKey: ['admin-milestones'] });
                  }}
                  aria-label="Toggle publish"
                >
                  {item.is_published ? <Eye className="h-4 w-4 text-emerald-400" /> : <EyeOff className="h-4 w-4 text-amber-400" />}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditing(item);
                    setForm({
                      year_label: item.year_label,
                      title: item.title,
                      description: item.description ?? '',
                      icon: item.icon ?? '',
                      metric_value: item.metric_value !== null ? String(item.metric_value) : '',
                      metric_label: item.metric_label ?? '',
                      milestone_type: item.milestone_type,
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Milestone' : 'Add Milestone'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Type"
              value={form.milestone_type}
              onChange={(e) => setForm({ ...form, milestone_type: e.target.value as MilestoneType })}
            >
              <option value="timeline">Timeline Event</option>
              <option value="stat">Achievement Stat</option>
            </Select>
            <Input label="Year / Period" required value={form.year_label} onChange={(e) => setForm({ ...form, year_label: e.target.value })} placeholder="2024 — 2025" />
          </div>
          <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          {form.milestone_type === 'stat' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Metric Value" type="number" value={form.metric_value} onChange={(e) => setForm({ ...form, metric_value: e.target.value })} />
              <Input label="Metric Label" value={form.metric_label} onChange={(e) => setForm({ ...form, metric_label: e.target.value })} />
            </div>
          )}
          <Textarea label="Description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
            Published
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saveMutation.isPending}>Save</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Milestone"
        message={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
