import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Pencil,
  Trash2,
  Copy,
  Star,
  Eye,
  EyeOff,
  Upload,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import {
  slugify,
  projectSchema,
  type Project,
  type ProjectCategory,
  type ProjectImage,
  type ProjectStatus,
} from '@anojan/shared';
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
  Select,
  TagInput,
  Textarea,
} from '../components/ui';

type EditorTab = 'overview' | 'technical' | 'media' | 'links';

const emptyProject = () => ({
  code: '',
  slug: '',
  title: '',
  category_id: '' as string,
  short_description: '',
  full_description: '',
  problem_statement: '',
  proposed_solution: '',
  objectives: [] as string[],
  features: [] as string[],
  hardware_components: [] as string[],
  software_technologies: [] as string[],
  system_architecture: '',
  technical_challenges: '',
  results: '',
  lessons_learned: '',
  highlights: [] as string[],
  thumbnail_url: '',
  video_url: '',
  documentation_url: '',
  github_url: '',
  demo_url: '',
  duration: '',
  team_info: '',
  status: 'completed' as ProjectStatus,
  is_featured: false,
  is_published: true,
  display_order: 0,
});

export function ProjectsPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTab>('overview');
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState(emptyProject());
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: async () => {
      const sb = requireSupabase();
      const [projRes, catRes, imgRes] = await Promise.all([
        sb.from('projects').select('*').order('display_order'),
        sb.from('project_categories').select('*').order('display_order'),
        sb.from('project_images').select('*').order('display_order'),
      ]);
      if (projRes.error) throw projRes.error;
      return {
        projects: (projRes.data ?? []) as Project[],
        categories: (catRes.data ?? []) as ProjectCategory[],
        images: (imgRes.data ?? []) as ProjectImage[],
      };
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = projectSchema.parse({
        ...form,
        code: form.code || null,
        slug: form.slug || slugify(form.title),
        category_id: form.category_id || null,
        full_description: form.full_description || null,
        problem_statement: form.problem_statement || null,
        proposed_solution: form.proposed_solution || null,
        system_architecture: form.system_architecture || null,
        technical_challenges: form.technical_challenges || null,
        results: form.results || null,
        lessons_learned: form.lessons_learned || null,
        thumbnail_url: form.thumbnail_url || null,
        video_url: form.video_url || null,
        documentation_url: form.documentation_url || null,
        github_url: form.github_url || null,
        demo_url: form.demo_url || null,
        duration: form.duration || null,
        team_info: form.team_info || null,
      });

      const sb = requireSupabase();
      let projectId = editing?.id;

      if (editing) {
        const { error } = await sb.from('projects').update(parsed).eq('id', editing.id);
        if (error) throw error;
        await logActivity('update', 'project', editing.id, `Updated project "${parsed.title}"`);
      } else {
        const { data: inserted, error } = await sb.from('projects').insert(parsed).select('id').single();
        if (error) throw error;
        projectId = inserted.id;
        await logActivity('create', 'project', projectId ?? null, `Created project "${parsed.title}"`);
      }

      if (projectId) {
        await sb.from('project_images').delete().eq('project_id', projectId);
        if (galleryUrls.length > 0) {
          await sb.from('project_images').insert(
            galleryUrls.map((url, idx) => ({
              project_id: projectId,
              image_url: url,
              display_order: idx + 1,
            }))
          );
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
      setModalOpen(false);
      showToast('Project saved.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Failed to save project', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;
      const sb = requireSupabase();
      const { error } = await sb.from('projects').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      await logActivity('delete', 'project', deleteTarget.id, `Deleted project "${deleteTarget.title}"`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
      setDeleteTarget(null);
      showToast('Project deleted.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Delete failed', 'error'),
  });

  const duplicateProject = async (proj: Project) => {
    const sb = requireSupabase();
    const copy: Partial<Project> = { ...proj };
    delete copy.id;
    delete copy.created_at;
    delete copy.updated_at;
    const { error } = await sb.from('projects').insert({
      ...copy,
      title: `${proj.title} (Copy)`,
      slug: `${proj.slug}-copy-${Date.now().toString().slice(-4)}`,
      is_published: false,
      display_order: (data?.projects.length ?? 0) + 1,
    });
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
    showToast('Project duplicated as draft.', 'success');
  };

  const toggleField = async (proj: Project, field: 'is_published' | 'is_featured') => {
    const sb = requireSupabase();
    const { error } = await sb.from('projects').update({ [field]: !proj[field] }).eq('id', proj.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
  };

  const moveProject = async (proj: Project, dir: -1 | 1) => {
    if (!data) return;
    const idx = data.projects.findIndex((p) => p.id === proj.id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= data.projects.length) return;
    const other = data.projects[swapIdx];
    const sb = requireSupabase();
    await Promise.all([
      sb.from('projects').update({ display_order: other.display_order }).eq('id', proj.id),
      sb.from('projects').update({ display_order: proj.display_order }).eq('id', other.id),
    ]);
    queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
  };

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'thumbnail' | 'gallery' | 'doc'
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      for (const file of files) {
        const res = await uploadValidatedFile({
          bucket: 'project-media',
          folder: form.slug || 'general',
          file,
          category: target === 'doc' ? 'document' : 'project',
          allowPdf: target === 'doc',
        });
        if (!res.publicUrl) continue;
        if (target === 'thumbnail') setForm((p) => ({ ...p, thumbnail_url: res.publicUrl ?? '' }));
        if (target === 'doc') setForm((p) => ({ ...p, documentation_url: res.publicUrl ?? '' }));
        if (target === 'gallery') setGalleryUrls((prev) => [...prev, res.publicUrl!]);
      }
      showToast('Upload complete.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  if (isLoading || !data) return <LoadingSpinner label="Loading projects..." />;

  const openNew = () => {
    setEditing(null);
    setForm({
      ...emptyProject(),
      category_id: data.categories[0]?.id ?? '',
      display_order: data.projects.length + 1,
    });
    setGalleryUrls([]);
    setActiveTab('overview');
    setModalOpen(true);
  };

  const openEdit = (proj: Project) => {
    setEditing(proj);
    setForm({
      code: proj.code ?? '',
      slug: proj.slug,
      title: proj.title,
      category_id: proj.category_id ?? '',
      short_description: proj.short_description,
      full_description: proj.full_description ?? '',
      problem_statement: proj.problem_statement ?? '',
      proposed_solution: proj.proposed_solution ?? '',
      objectives: proj.objectives ?? [],
      features: proj.features ?? [],
      hardware_components: proj.hardware_components ?? [],
      software_technologies: proj.software_technologies ?? [],
      system_architecture: proj.system_architecture ?? '',
      technical_challenges: proj.technical_challenges ?? '',
      results: proj.results ?? '',
      lessons_learned: proj.lessons_learned ?? '',
      highlights: proj.highlights ?? [],
      thumbnail_url: proj.thumbnail_url ?? '',
      video_url: proj.video_url ?? '',
      documentation_url: proj.documentation_url ?? '',
      github_url: proj.github_url ?? '',
      demo_url: proj.demo_url ?? '',
      duration: proj.duration ?? '',
      team_info: proj.team_info ?? '',
      status: proj.status,
      is_featured: proj.is_featured,
      is_published: proj.is_published,
      display_order: proj.display_order,
    });
    setGalleryUrls(
      data.images.filter((img) => img.project_id === proj.id).map((img) => img.image_url)
    );
    setActiveTab('overview');
    setModalOpen(true);
  };

  const filtered = data.projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.code ?? '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'published' && p.is_published) ||
      (statusFilter === 'draft' && !p.is_published) ||
      p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Create, edit, publish, feature, and organize your engineering projects."
        actions={
          <Button onClick={openNew}>
            <Plus className="h-4 w-4" /> Add Project
          </Button>
        }
      />

      <Card className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          placeholder="Search projects by title or code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-lg border px-3 py-2 text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-color)' }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-color)' }}
        >
          <option value="all">All ({data.projects.length})</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
          <option value="completed">Completed</option>
          <option value="in_progress">In Progress</option>
        </select>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Add a new engineering project or adjust your search filters."
          action={<Button onClick={openNew}>Add Project</Button>}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((proj) => {
            const cat = data.categories.find((c) => c.id === proj.category_id);
            return (
              <Card key={proj.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {proj.code && (
                      <span className="font-mono-code text-xs text-sky-400 font-semibold">
                        {proj.code}
                      </span>
                    )}
                    <h3 className="font-semibold text-base truncate">{proj.title}</h3>
                    {proj.is_featured && <Badge variant="info">Featured</Badge>}
                    <Badge variant={proj.is_published ? 'success' : 'warning'}>
                      {proj.is_published ? 'Published' : 'Draft'}
                    </Badge>
                    {cat && <Badge>{cat.name}</Badge>}
                  </div>
                  <p className="text-xs line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                    {proj.short_description}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0 flex-wrap">
                  <Button size="sm" variant="ghost" onClick={() => moveProject(proj, -1)} aria-label="Move up">
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => moveProject(proj, 1)} aria-label="Move down">
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleField(proj, 'is_featured')}
                    aria-label="Toggle featured"
                  >
                    <Star
                      className={`h-4 w-4 ${proj.is_featured ? 'fill-amber-400 text-amber-400' : ''}`}
                    />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleField(proj, 'is_published')}
                    aria-label="Toggle publish"
                  >
                    {proj.is_published ? (
                      <Eye className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-amber-400" />
                    )}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => duplicateProject(proj)} aria-label="Duplicate">
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => openEdit(proj)} aria-label="Edit project">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteTarget(proj)}
                    aria-label="Delete project"
                  >
                    <Trash2 className="h-4 w-4 text-red-400" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Tabbed Project Editor */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Project: ${editing.title}` : 'New Project'}
        maxWidth="max-w-4xl"
      >
        <div className="flex gap-2 border-b pb-3 mb-4 overflow-x-auto" style={{ borderColor: 'var(--border-color)' }}>
          {(
            [
              ['overview', 'Overview'],
              ['technical', 'Technical & Architecture'],
              ['media', 'Media & Gallery'],
              ['links', 'Links & Metadata'],
            ] as [EditorTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                activeTab === key ? 'bg-sky-500/20 text-sky-400' : 'hover:bg-white/5'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Code (e.g. P01)"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                />
                <Input
                  label="Title"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      title: e.target.value,
                      slug: editing ? form.slug : slugify(e.target.value),
                    })
                  }
                  className="sm:col-span-2"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="URL Slug"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                />
                <Select
                  label="Category"
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                >
                  <option value="">Uncategorized</option>
                  {data.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <Textarea
                label="Short Description"
                rows={3}
                required
                value={form.short_description}
                onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              />
              <Textarea
                label="Full Description"
                rows={4}
                value={form.full_description}
                onChange={(e) => setForm({ ...form, full_description: e.target.value })}
              />
              <TagInput
                label="Highlights"
                values={form.highlights}
                onChange={(highlights) => setForm({ ...form, highlights })}
              />
            </>
          )}

          {activeTab === 'technical' && (
            <>
              <Textarea
                label="Problem Statement"
                rows={2}
                value={form.problem_statement}
                onChange={(e) => setForm({ ...form, problem_statement: e.target.value })}
              />
              <Textarea
                label="Proposed Solution"
                rows={2}
                value={form.proposed_solution}
                onChange={(e) => setForm({ ...form, proposed_solution: e.target.value })}
              />
              <TagInput
                label="Hardware Components"
                values={form.hardware_components}
                onChange={(hardware_components) => setForm({ ...form, hardware_components })}
              />
              <TagInput
                label="Software & Technologies"
                values={form.software_technologies}
                onChange={(software_technologies) => setForm({ ...form, software_technologies })}
              />
              <TagInput
                label="Objectives"
                values={form.objectives}
                onChange={(objectives) => setForm({ ...form, objectives })}
              />
              <TagInput
                label="Key Features"
                values={form.features}
                onChange={(features) => setForm({ ...form, features })}
              />
              <Textarea
                label="System Architecture"
                rows={3}
                value={form.system_architecture}
                onChange={(e) => setForm({ ...form, system_architecture: e.target.value })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Textarea
                  label="Technical Challenges"
                  rows={2}
                  value={form.technical_challenges}
                  onChange={(e) => setForm({ ...form, technical_challenges: e.target.value })}
                />
                <Textarea
                  label="Results & Outcomes"
                  rows={2}
                  value={form.results}
                  onChange={(e) => setForm({ ...form, results: e.target.value })}
                />
              </div>
              <Textarea
                label="Lessons Learned"
                rows={2}
                value={form.lessons_learned}
                onChange={(e) => setForm({ ...form, lessons_learned: e.target.value })}
              />
            </>
          )}

          {activeTab === 'media' && (
            <>
              <div className="space-y-2">
                <Input
                  label="Thumbnail URL"
                  value={form.thumbnail_url}
                  onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs hover:bg-white/5" style={{ borderColor: 'var(--border-color)' }}>
                  <Upload className="h-3.5 w-3.5" /> {uploading ? 'Uploading...' : 'Upload Thumbnail'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, 'thumbnail')} />
                </label>
              </div>
              <div className="space-y-2">
                <TagInput
                  label="Gallery Image URLs"
                  values={galleryUrls}
                  onChange={setGalleryUrls}
                  placeholder="Paste image URL and press Enter"
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs hover:bg-white/5" style={{ borderColor: 'var(--border-color)' }}>
                  <Upload className="h-3.5 w-3.5" /> Upload Gallery Images
                  <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleUpload(e, 'gallery')} />
                </label>
              </div>
              <div className="space-y-2">
                <Input
                  label="Documentation PDF URL"
                  value={form.documentation_url}
                  onChange={(e) => setForm({ ...form, documentation_url: e.target.value })}
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs hover:bg-white/5" style={{ borderColor: 'var(--border-color)' }}>
                  <Upload className="h-3.5 w-3.5" /> Upload Documentation PDF
                  <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleUpload(e, 'doc')} />
                </label>
              </div>
            </>
          )}

          {activeTab === 'links' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="GitHub Repository URL"
                  value={form.github_url}
                  onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                />
                <Input
                  label="Live Demo URL"
                  value={form.demo_url}
                  onChange={(e) => setForm({ ...form, demo_url: e.target.value })}
                />
                <Input
                  label="Demonstration Video URL"
                  value={form.video_url}
                  onChange={(e) => setForm({ ...form, video_url: e.target.value })}
                />
                <Select
                  label="Completion Status"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                >
                  <option value="completed">Completed</option>
                  <option value="in_progress">In Progress</option>
                  <option value="planned">Planned</option>
                  <option value="archived">Archived</option>
                </Select>
                <Input
                  label="Duration (e.g. 3 Months)"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                />
                <Input
                  label="Team Info (e.g. Individual / Team of 4)"
                  value={form.team_info}
                  onChange={(e) => setForm({ ...form, team_info: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  />
                  Published on portfolio
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  />
                  Featured project
                </label>
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              Save Project
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
