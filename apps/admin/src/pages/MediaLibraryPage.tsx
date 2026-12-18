import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Trash2, Upload, FileText } from 'lucide-react';
import { formatBytes, formatDate, type MediaAsset } from '@anojan/shared';
import { requireSupabase } from '../lib/supabase';
import { uploadValidatedFile, type BucketName } from '../lib/storage';
import { useToast } from '../lib/toast';
import { Badge, Button, Card, ConfirmDialog, EmptyState, LoadingSpinner, PageHeader } from '../components/ui';

export function MediaLibraryPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);

  const { data: assets = [], isLoading } = useQuery({
    queryKey: ['admin-media'],
    queryFn: async () => {
      const sb = requireSupabase();
      const { data, error } = await sb.from('media_assets').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data as MediaAsset[];
    },
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadValidatedFile({
        bucket: 'portfolio-public',
        folder: 'library',
        file,
        category: 'general',
        allowPdf: true,
      });
      queryClient.invalidateQueries({ queryKey: ['admin-media'] });
      showToast('Asset uploaded.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;
      const sb = requireSupabase();

      // Prevent accidental deletion if referenced by published profile/projects/certificates/active CV
      if (deleteTarget.public_url) {
        const url = deleteTarget.public_url;
        const [prof, projs, certs, cvs] = await Promise.all([
          sb.from('profile').select('id').eq('profile_image_url', url).limit(1),
          sb.from('projects').select('id').or(`thumbnail_url.eq.${url},documentation_url.eq.${url}`).limit(1),
          sb.from('certificates').select('id').eq('file_url', url).limit(1),
          sb.from('resume_versions').select('id').eq('public_url', url).eq('is_active', true).limit(1),
        ]);
        if ((prof.data?.length ?? 0) > 0 || (projs.data?.length ?? 0) > 0 || (certs.data?.length ?? 0) > 0 || (cvs.data?.length ?? 0) > 0) {
          throw new Error('This file is currently referenced by published portfolio content and cannot be deleted.');
        }
      }

      await sb.storage.from(deleteTarget.bucket_name as BucketName).remove([deleteTarget.storage_path]);
      const { error } = await sb.from('media_assets').delete().eq('id', deleteTarget.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-media'] });
      setDeleteTarget(null);
      showToast('Media asset deleted.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Cannot delete asset', 'error'),
  });

  if (isLoading) return <LoadingSpinner label="Loading media library..." />;

  const filtered = assets.filter((a) => a.file_name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media Library"
        description="Centralized file manager with reference protection for published assets."
        actions={
          <label className="cursor-pointer">
            <span className="inline-flex items-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 text-sm font-medium">
              <Upload className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Upload Asset'}
            </span>
            <input type="file" accept="image/*,application/pdf" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        }
      />

      <Card>
        <input
          type="search"
          placeholder="Search uploaded files..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-color)' }}
        />
      </Card>

      {filtered.length === 0 ? (
        <EmptyState title="No media assets" description="Uploaded images and PDFs will appear here." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((asset) => (
            <Card key={asset.id} className="space-y-3">
              <div className="h-36 rounded-lg overflow-hidden bg-slate-900 flex items-center justify-center">
                {asset.mime_type.startsWith('image/') && asset.public_url ? (
                  <img src={asset.public_url} alt={asset.alt_text || asset.file_name} className="h-full w-full object-cover" />
                ) : (
                  <FileText className="h-10 w-10 text-sky-400" />
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium truncate">{asset.file_name}</p>
                <div className="flex items-center gap-2">
                  <Badge>{asset.category}</Badge>
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {formatBytes(asset.file_size_bytes)} · {formatDate(asset.created_at)}
                  </span>
                </div>
              </div>
              <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
                {asset.public_url ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      navigator.clipboard.writeText(asset.public_url!);
                      showToast('URL copied to clipboard.', 'info');
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy URL
                  </Button>
                ) : (
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Private</span>
                )}
                <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(asset)} aria-label="Delete asset">
                  <Trash2 className="h-4 w-4 text-red-400" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        message={`Delete "${deleteTarget?.file_name}"? Referenced files in published content are protected.`}
        confirmLabel="Delete"
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
