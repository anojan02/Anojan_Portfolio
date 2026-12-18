import { sanitizeFileName } from '@anojan/shared';
import { requireSupabase } from './supabase';

export type BucketName =
  | 'portfolio-public'
  | 'project-media'
  | 'certificates-public'
  | 'resume-public'
  | 'private-vault';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
const ALLOWED_PDF_TYPES = ['application/pdf'];

export interface UploadOptions {
  bucket: BucketName;
  folder: string;
  file: File;
  category: string;
  altText?: string;
  isPublic?: boolean;
  allowPdf?: boolean;
  pdfOnly?: boolean;
  maxSizeMb?: number;
}

export interface UploadedAssetResult {
  storagePath: string;
  publicUrl: string | null;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
}

export async function uploadValidatedFile(opts: UploadOptions): Promise<UploadedAssetResult> {
  const supabase = requireSupabase();
  const maxBytes = (opts.maxSizeMb ?? 10) * 1024 * 1024;

  if (opts.file.size > maxBytes) {
    throw new Error(`File exceeds maximum size of ${opts.maxSizeMb ?? 10} MB.`);
  }

  const allowedTypes = opts.pdfOnly
    ? ALLOWED_PDF_TYPES
    : opts.allowPdf
    ? [...ALLOWED_IMAGE_TYPES, ...ALLOWED_PDF_TYPES]
    : ALLOWED_IMAGE_TYPES;

  if (!allowedTypes.includes(opts.file.type)) {
    throw new Error(`Unsupported file type: ${opts.file.type || 'unknown'}`);
  }

  const safeName = sanitizeFileName(opts.file.name);
  const storagePath = `${opts.folder}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(opts.bucket)
    .upload(storagePath, opts.file, {
      cacheControl: '3600',
      upsert: false,
      contentType: opts.file.type,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const isPublic = opts.isPublic ?? opts.bucket !== 'private-vault';
  let publicUrl: string | null = null;
  if (isPublic) {
    const { data } = supabase.storage.from(opts.bucket).getPublicUrl(storagePath);
    publicUrl = data.publicUrl;
  }

  const { data: userData } = await supabase.auth.getUser();
  await supabase.from('media_assets').insert({
    file_name: opts.file.name,
    bucket_name: opts.bucket,
    storage_path: storagePath,
    public_url: publicUrl,
    mime_type: opts.file.type,
    file_size_bytes: opts.file.size,
    category: opts.category,
    alt_text: opts.altText ?? null,
    is_public: isPublic,
    uploaded_by: userData.user?.id ?? null,
  });

  return {
    storagePath,
    publicUrl,
    fileName: opts.file.name,
    fileSizeBytes: opts.file.size,
    mimeType: opts.file.type,
  };
}

export async function getSignedPrivateUrl(bucket: BucketName, path: string): Promise<string> {
  const supabase = requireSupabase();
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 300);
  if (error || !data?.signedUrl) {
    throw new Error(error?.message ?? 'Failed to generate signed URL');
  }
  return data.signedUrl;
}
