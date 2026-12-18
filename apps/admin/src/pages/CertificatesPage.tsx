import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Eye, EyeOff, Upload, ExternalLink } from 'lucide-react';
import { certificateSchema, type Certificate } from '@anojan/shared';
import { requireSupabase } from '../lib/supabase';
import { uploadValidatedFile } from '../lib/storage';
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
  Textarea,
} from '../components/ui';

const emptyCert = () => ({
  title: '',
  issuing_organization: '',
  issue_date: '',
  expiry_date: '',
  credential_id: '',
  verification_url: '',
  file_url: '',
  file_type: null as 'image' | 'pdf' | null,
  category: '',
  description: '',
  display_order: 0,
  is_published: true,
});

export function CertificatesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Certificate | null>(null);
  const [form, setForm] = useState(emptyCert());
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Certificate | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-certificates'],
    queryFn: async () => {
      const sb = requireSupabase();
      const { data, error } = await sb.from('certificates').select('*').order('display_order');
      if (error) throw error;
      return data as Certificate[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = certificateSchema.parse({
        ...form,
        issue_date: form.issue_date || null,
        expiry_date: form.expiry_date || null,
        credential_id: form.credential_id || null,
        verification_url: form.verification_url || null,
        file_url: form.file_url || null,
        category: form.category || null,
        description: form.description || null,
      });
      const sb = requireSupabase();
      if (editing) {
        const { error } = await sb.from('certificates').update(parsed).eq('id', editing.id);
        if (error) throw error;
        await logActivity('update', 'certificate', editing.id, `Updated certificate "${parsed.title}"`);
      } else {
        const { error } = await sb.from('certificates').insert(parsed);
        if (error) throw error;
        await logActivity('create', 'certificate', null, `Added certificate "${parsed.title}"`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-certificates'] });
      setModalOpen(false);
      showToast('Certificate saved.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Save failed', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;
      const sb = requireSupabase();
      const { error } = await sb.from('certificates').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      await logActivity('delete', 'certificate', deleteTarget.id, `Deleted certificate "${deleteTarget.title}"`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-certificates'] });
      setDeleteTarget(null);
      showToast('Certificate deleted.', 'success');
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadValidatedFile({
        bucket: 'certificates-public',
        folder: 'certs',
        file,
        category: 'certificate',
        allowPdf: true,
      });
      if (res.publicUrl) {
        setForm((p) => ({
          ...p,
          file_url: res.publicUrl!,
          file_type: file.type === 'application/pdf' ? 'pdf' : 'image',
        }));
        showToast('Certificate file uploaded.', 'success');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  if (isLoading) return <LoadingSpinner label="Loading certificates..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Certificates & Credentials"
        description="Upload certificate images or PDFs, add verification links, and control visibility."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setForm({ ...emptyCert(), display_order: items.length + 1 });
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Add Certificate
          </Button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          title="No certificates yet"
          description="Add your engineering certifications, online courses, or competition awards."
          action={<Button onClick={() => setModalOpen(true)}>Add Certificate</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{item.title}</h3>
                  <Badge variant={item.is_published ? 'success' : 'warning'}>
                    {item.is_published ? 'Published' : 'Hidden'}
                  </Badge>
                </div>
                <p className="text-sm text-sky-400">{item.issuing_organization}</p>
                {item.issue_date && (
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Issued: {item.issue_date} {item.credential_id ? `· ID: ${item.credential_id}` : ''}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <div className="flex gap-2">
                  {item.file_url && (
                    <a href={item.file_url} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-400 inline-flex items-center gap-1 hover:underline">
                      Preview <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      const sb = requireSupabase();
                      await sb.from('certificates').update({ is_published: !item.is_published }).eq('id', item.id);
                      queryClient.invalidateQueries({ queryKey: ['admin-certificates'] });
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
                        title: item.title,
                        issuing_organization: item.issuing_organization,
                        issue_date: item.issue_date ?? '',
                        expiry_date: item.expiry_date ?? '',
                        credential_id: item.credential_id ?? '',
                        verification_url: item.verification_url ?? '',
                        file_url: item.file_url ?? '',
                        file_type: item.file_type,
                        category: item.category ?? '',
                        description: item.description ?? '',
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
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Certificate' : 'Add Certificate'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input label="Certificate Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Issuing Organization" required value={form.issuing_organization} onChange={(e) => setForm({ ...form, issuing_organization: e.target.value })} />
            <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Embedded / Networking / Cloud" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Issue Date" value={form.issue_date} onChange={(e) => setForm({ ...form, issue_date: e.target.value })} placeholder="2025" />
            <Input label="Credential ID" value={form.credential_id} onChange={(e) => setForm({ ...form, credential_id: e.target.value })} />
          </div>
          <Input label="Verification URL" value={form.verification_url} onChange={(e) => setForm({ ...form, verification_url: e.target.value })} />
          <div className="space-y-2">
            <Input label="Certificate File URL" value={form.file_url} onChange={(e) => setForm({ ...form, file_url: e.target.value })} />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs hover:bg-white/5" style={{ borderColor: 'var(--border-color)' }}>
              <Upload className="h-3.5 w-3.5" /> {uploading ? 'Uploading...' : 'Upload Image or PDF'}
              <input type="file" accept="image/*,application/pdf" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
          <Textarea label="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
            Published on public portfolio
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saveMutation.isPending}>Save</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Certificate"
        message={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
