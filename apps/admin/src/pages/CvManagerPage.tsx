import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, CheckCircle2, FileText, Trash2, Download, ExternalLink } from 'lucide-react';
import { formatBytes, formatDate, type ResumeVersion } from '@anojan/shared';
import { requireSupabase } from '../lib/supabase';
import { getSignedPrivateUrl, uploadValidatedFile } from '../lib/storage';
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

export function CvManagerPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('Anojan Rasalingam — Engineering CV');
  const [versionLabel, setVersionLabel] = useState('v1.0');
  const [notes, setNotes] = useState('');
  const [publishImmediately, setPublishImmediately] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ResumeVersion | null>(null);

  const { data: versions = [], isLoading } = useQuery({
    queryKey: ['admin-resumes'],
    queryFn: async () => {
      const sb = requireSupabase();
      const { data, error } = await sb
        .from('resume_versions')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as ResumeVersion[];
    },
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const sb = requireSupabase();
      const bucket = publishImmediately ? 'resume-public' : 'private-vault';
      const uploaded = await uploadValidatedFile({
        bucket,
        folder: 'cv',
        file,
        category: 'resume',
        isPublic: publishImmediately,
        pdfOnly: true,
        maxSizeMb: 10,
      });

      if (publishImmediately) {
        await sb.from('resume_versions').update({ is_active: false }).eq('is_active', true);
      }

      const { data: userData } = await sb.auth.getUser();
      const { error } = await sb.from('resume_versions').insert({
        title: title.trim() || file.name,
        version_label: versionLabel.trim() || `v${versions.length + 1}.0`,
        file_name: uploaded.fileName,
        storage_path: `${bucket}:${uploaded.storagePath}`,
        public_url: uploaded.publicUrl,
        file_size_bytes: uploaded.fileSizeBytes,
        is_active: publishImmediately,
        notes: notes.trim() || null,
        uploaded_by: userData.user?.id ?? null,
      });
      if (error) throw error;

      await logActivity('upload', 'resume', null, `Uploaded CV ${versionLabel} (${file.name})`);
      queryClient.invalidateQueries({ queryKey: ['admin-resumes'] });
      showToast('CV uploaded successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'CV upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const setActiveMutation = useMutation({
    mutationFn: async (version: ResumeVersion) => {
      const sb = requireSupabase();
      // Copy to resume-public if it was in private-vault
      const [srcBucket, srcPath] = version.storage_path.includes(':')
        ? (version.storage_path.split(':') as ['resume-public' | 'private-vault', string])
        : (['resume-public', version.storage_path] as const);

      let publicUrl = version.public_url;
      let newStoragePath = version.storage_path;

      if (srcBucket === 'private-vault') {
        const { data: fileBlob, error: dlErr } = await sb.storage.from(srcBucket).download(srcPath);
        if (dlErr || !fileBlob) throw new Error('Could not read private CV file');
        const destPath = `cv/${Date.now()}-${version.file_name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
        const { error: upErr } = await sb.storage
          .from('resume-public')
          .upload(destPath, fileBlob, { contentType: 'application/pdf' });
        if (upErr) throw upErr;
        const { data: urlData } = sb.storage.from('resume-public').getPublicUrl(destPath);
        publicUrl = urlData.publicUrl;
        newStoragePath = `resume-public:${destPath}`;
      }

      await sb.from('resume_versions').update({ is_active: false }).eq('is_active', true);
      const { error } = await sb
        .from('resume_versions')
        .update({ is_active: true, public_url: publicUrl, storage_path: newStoragePath })
        .eq('id', version.id);
      if (error) throw error;

      await logActivity('publish', 'resume', version.id, `Activated CV ${version.version_label}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resumes'] });
      showToast('Active CV updated and published.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Activation failed', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;
      if (deleteTarget.is_active) {
        throw new Error('Cannot delete the currently active CV. Activate another version first.');
      }
      const sb = requireSupabase();
      const [bucket, path] = deleteTarget.storage_path.includes(':')
        ? (deleteTarget.storage_path.split(':') as ['resume-public' | 'private-vault', string])
        : (['resume-public', deleteTarget.storage_path] as const);
      await sb.storage.from(bucket).remove([path]);
      const { error } = await sb.from('resume_versions').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      await logActivity('delete', 'resume', deleteTarget.id, `Deleted CV ${deleteTarget.version_label}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resumes'] });
      setDeleteTarget(null);
      showToast('CV version deleted.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Delete failed', 'error'),
  });

  const openPreview = async (version: ResumeVersion) => {
    try {
      if (version.public_url && version.is_active) {
        setPreviewUrl(version.public_url);
        return;
      }
      const [bucket, path] = version.storage_path.includes(':')
        ? (version.storage_path.split(':') as ['resume-public' | 'private-vault', string])
        : (['resume-public', version.storage_path] as const);
      if (bucket === 'private-vault') {
        const signed = await getSignedPrivateUrl('private-vault', path);
        setPreviewUrl(signed);
      } else if (version.public_url) {
        setPreviewUrl(version.public_url);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not preview PDF', 'error');
    }
  };

  if (isLoading) return <LoadingSpinner label="Loading CV versions..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="CV / Resume Manager"
        description="Upload PDF versions, maintain version history, and control which CV is publicly downloadable."
      />

      <Card className="space-y-4">
        <h2 className="text-sm font-semibold">Upload New CV Version (PDF only, max 10 MB)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="CV Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input label="Version Label" value={versionLabel} onChange={(e) => setVersionLabel(e.target.value)} placeholder="v1.0" />
        </div>
        <Textarea label="Version Notes (Optional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={publishImmediately}
              onChange={(e) => setPublishImmediately(e.target.checked)}
            />
            Set as active published CV immediately
          </label>
          <label className="cursor-pointer">
            <span className="inline-flex items-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 text-sm font-medium">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading PDF...' : 'Select & Upload PDF'}
            </span>
            <input type="file" accept="application/pdf" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        </div>
      </Card>

      {versions.length === 0 ? (
        <EmptyState
          title="No CV versions uploaded"
          description="Upload your first PDF resume above to enable the Download CV button on your public portfolio."
        />
      ) : (
        <div className="space-y-3">
          {versions.map((v) => (
            <Card key={v.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <FileText className="h-4 w-4 text-sky-400" />
                  <h3 className="font-semibold">{v.title}</h3>
                  <Badge variant="info">{v.version_label}</Badge>
                  {v.is_active ? (
                    <Badge variant="success">Active &amp; Public</Badge>
                  ) : (
                    <Badge>Private Archive</Badge>
                  )}
                </div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {v.file_name} · {formatBytes(v.file_size_bytes)} · Uploaded {formatDate(v.created_at)}
                </p>
                {v.notes && <p className="text-xs italic" style={{ color: 'var(--text-secondary)' }}>{v.notes}</p>}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Button size="sm" variant="secondary" onClick={() => openPreview(v)}>
                  <ExternalLink className="h-3.5 w-3.5" /> Preview
                </Button>
                {v.public_url && (
                  <a
                    href={v.public_url}
                    download={v.file_name}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-white/5"
                    style={{ borderColor: 'var(--border-color)' }}
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>
                )}
                {!v.is_active && (
                  <Button
                    size="sm"
                    onClick={() => setActiveMutation.mutate(v)}
                    loading={setActiveMutation.isPending}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Set Active
                  </Button>
                )}
                {!v.is_active && (
                  <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(v)} aria-label="Delete version">
                    <Trash2 className="h-4 w-4 text-red-400" />
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={Boolean(previewUrl)} onClose={() => setPreviewUrl(null)} title="CV Preview" maxWidth="max-w-4xl">
        {previewUrl && (
          <iframe src={previewUrl} title="CV Preview" className="w-full h-[70vh] rounded-lg border" style={{ borderColor: 'var(--border-color)' }} />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete CV Version"
        message={`Delete "${deleteTarget?.version_label}" (${deleteTarget?.file_name})?`}
        confirmLabel="Delete"
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
