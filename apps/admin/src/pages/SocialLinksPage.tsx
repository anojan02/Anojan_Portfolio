import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Eye, EyeOff, ArrowUp, ArrowDown } from 'lucide-react';
import { socialLinkSchema, type SocialLink } from '@anojan/shared';
import { requireSupabase } from '../lib/supabase';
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
} from '../components/ui';

export function SocialLinksPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SocialLink | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SocialLink | null>(null);
  const [form, setForm] = useState({
    platform: '',
    label: '',
    url: '',
    icon: '',
    display_order: 0,
    is_visible: true,
  });

  const { data: links = [], isLoading } = useQuery({
    queryKey: ['admin-socials'],
    queryFn: async () => {
      const sb = requireSupabase();
      const { data, error } = await sb.from('social_links').select('*').order('display_order');
      if (error) throw error;
      return data as SocialLink[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = socialLinkSchema.parse({ ...form, icon: form.icon || null });
      const sb = requireSupabase();
      if (editing) {
        const { error } = await sb.from('social_links').update(parsed).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await sb.from('social_links').insert(parsed);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-socials'] });
      setModalOpen(false);
      showToast('Social link saved.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Save failed', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;
      const sb = requireSupabase();
      const { error } = await sb.from('social_links').delete().eq('id', deleteTarget.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-socials'] });
      setDeleteTarget(null);
      showToast('Social link deleted.', 'success');
    },
  });

  const moveItem = async (item: SocialLink, dir: -1 | 1) => {
    const idx = links.findIndex((l) => l.id === item.id);
    const other = links[idx + dir];
    if (!other) return;
    const sb = requireSupabase();
    await Promise.all([
      sb.from('social_links').update({ display_order: other.display_order }).eq('id', item.id),
      sb.from('social_links').update({ display_order: item.display_order }).eq('id', other.id),
    ]);
    queryClient.invalidateQueries({ queryKey: ['admin-socials'] });
  };

  if (isLoading) return <LoadingSpinner label="Loading social links..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Social Links"
        description="Manage GitHub, LinkedIn, Email, and custom external links."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setForm({ platform: '', label: '', url: '', icon: '', display_order: links.length + 1, is_visible: true });
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Add Link
          </Button>
        }
      />

      {links.length === 0 ? (
        <EmptyState title="No social links" description="Add your GitHub, LinkedIn, or other links." action={<Button onClick={() => setModalOpen(true)}>Add Link</Button>} />
      ) : (
        <div className="space-y-3">
          {links.map((item) => (
            <Card key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{item.platform}</h3>
                  <Badge variant={item.is_visible ? 'success' : 'warning'}>
                    {item.is_visible ? 'Visible' : 'Hidden'}
                  </Badge>
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  {item.label} · {item.url}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button size="sm" variant="ghost" onClick={() => moveItem(item, -1)} aria-label="Move up"><ArrowUp className="h-4 w-4" /></Button>
                <Button size="sm" variant="ghost" onClick={() => moveItem(item, 1)} aria-label="Move down"><ArrowDown className="h-4 w-4" /></Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    const sb = requireSupabase();
                    await sb.from('social_links').update({ is_visible: !item.is_visible }).eq('id', item.id);
                    queryClient.invalidateQueries({ queryKey: ['admin-socials'] });
                  }}
                  aria-label="Toggle visibility"
                >
                  {item.is_visible ? <Eye className="h-4 w-4 text-emerald-400" /> : <EyeOff className="h-4 w-4 text-amber-400" />}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditing(item);
                    setForm({
                      platform: item.platform,
                      label: item.label,
                      url: item.url,
                      icon: item.icon ?? '',
                      display_order: item.display_order,
                      is_visible: item.is_visible,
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Social Link' : 'Add Social Link'}>
        <form onSubmit={(e) => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-4">
          <Input label="Platform" required value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} placeholder="GitHub" />
          <Input label="Display Label" required value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="github.com/anojan02" />
          <Input label="URL" required value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://github.com/anojan02" />
          <Input label="Icon Key (github, linkedin, mail, globe)" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_visible} onChange={(e) => setForm({ ...form, is_visible: e.target.checked })} />
            Visible on public portfolio
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saveMutation.isPending}>Save</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Social Link"
        message={`Delete "${deleteTarget?.platform}"?`}
        confirmLabel="Delete"
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
