import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, FolderPlus } from 'lucide-react';
import { slugify, skillSchema, skillCategorySchema, type Skill, type SkillCategory } from '@anojan/shared';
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

export function SkillsPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [editingCat, setEditingCat] = useState<SkillCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'skill' | 'category'; id: string; name: string } | null>(null);

  const [skillForm, setSkillForm] = useState({
    category_id: '',
    name: '',
    icon: '',
    proficiency: '' as string,
    experience_description: '',
    display_order: 0,
    is_visible: true,
    is_published: true,
  });

  const [catForm, setCatForm] = useState({
    name: '',
    slug: '',
    description: '',
    icon: '',
    display_order: 0,
    is_visible: true,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-skills'],
    queryFn: async () => {
      const sb = requireSupabase();
      const [catsRes, skillsRes] = await Promise.all([
        sb.from('skill_categories').select('*').order('display_order'),
        sb.from('skills').select('*').order('display_order'),
      ]);
      if (catsRes.error) throw catsRes.error;
      if (skillsRes.error) throw skillsRes.error;
      return {
        categories: (catsRes.data ?? []) as SkillCategory[],
        skills: (skillsRes.data ?? []) as Skill[],
      };
    },
  });

  const saveSkillMutation = useMutation({
    mutationFn: async () => {
      const parsed = skillSchema.parse({
        ...skillForm,
        icon: skillForm.icon || null,
        proficiency: skillForm.proficiency === '' ? null : Number(skillForm.proficiency),
        experience_description: skillForm.experience_description || null,
      });
      const sb = requireSupabase();
      if (editingSkill) {
        const { error } = await sb.from('skills').update(parsed).eq('id', editingSkill.id);
        if (error) throw error;
        await logActivity('update', 'skill', editingSkill.id, `Updated skill ${parsed.name}`);
      } else {
        const { error } = await sb.from('skills').insert(parsed);
        if (error) throw error;
        await logActivity('create', 'skill', null, `Created skill ${parsed.name}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] });
      setSkillModalOpen(false);
      showToast('Skill saved.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Failed to save skill', 'error'),
  });

  const saveCatMutation = useMutation({
    mutationFn: async () => {
      const parsed = skillCategorySchema.parse({
        ...catForm,
        slug: catForm.slug || slugify(catForm.name),
        description: catForm.description || null,
        icon: catForm.icon || null,
      });
      const sb = requireSupabase();
      if (editingCat) {
        const { error } = await sb.from('skill_categories').update(parsed).eq('id', editingCat.id);
        if (error) throw error;
        await logActivity('update', 'skill_category', editingCat.id, `Updated category ${parsed.name}`);
      } else {
        const { error } = await sb.from('skill_categories').insert(parsed);
        if (error) throw error;
        await logActivity('create', 'skill_category', null, `Created category ${parsed.name}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] });
      setCatModalOpen(false);
      showToast('Skill category saved.', 'success');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Failed to save category', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;
      const sb = requireSupabase();
      const table = deleteTarget.type === 'skill' ? 'skills' : 'skill_categories';
      const { error } = await sb.from(table).delete().eq('id', deleteTarget.id);
      if (error) throw error;
      await logActivity('delete', deleteTarget.type, deleteTarget.id, `Deleted ${deleteTarget.type} ${deleteTarget.name}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] });
      setDeleteTarget(null);
      showToast('Deleted successfully.', 'success');
    },
    onError: (err) => {
      showToast(
        err instanceof Error ? err.message : 'Cannot delete category with existing skills.',
        'error'
      );
    },
  });

  const toggleSkillPublish = async (skill: Skill) => {
    const sb = requireSupabase();
    const { error } = await sb
      .from('skills')
      .update({ is_published: !skill.is_published })
      .eq('id', skill.id);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    queryClient.invalidateQueries({ queryKey: ['admin-skills'] });
  };

  const moveSkill = async (skill: Skill, direction: -1 | 1) => {
    if (!data) return;
    const siblings = data.skills.filter((s) => s.category_id === skill.category_id);
    const idx = siblings.findIndex((s) => s.id === skill.id);
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= siblings.length) return;
    const other = siblings[swapIdx];
    const sb = requireSupabase();
    await Promise.all([
      sb.from('skills').update({ display_order: other.display_order }).eq('id', skill.id),
      sb.from('skills').update({ display_order: skill.display_order }).eq('id', other.id),
    ]);
    queryClient.invalidateQueries({ queryKey: ['admin-skills'] });
  };

  if (isLoading || !data) return <LoadingSpinner label="Loading skills..." />;

  const openNewSkill = (categoryId?: string) => {
    setEditingSkill(null);
    setSkillForm({
      category_id: categoryId ?? data.categories[0]?.id ?? '',
      name: '',
      icon: '',
      proficiency: '',
      experience_description: '',
      display_order: data.skills.length + 1,
      is_visible: true,
      is_published: true,
    });
    setSkillModalOpen(true);
  };

  const openEditSkill = (skill: Skill) => {
    setEditingSkill(skill);
    setSkillForm({
      category_id: skill.category_id,
      name: skill.name,
      icon: skill.icon ?? '',
      proficiency: skill.proficiency !== null ? String(skill.proficiency) : '',
      experience_description: skill.experience_description ?? '',
      display_order: skill.display_order,
      is_visible: skill.is_visible,
      is_published: skill.is_published,
    });
    setSkillModalOpen(true);
  };

  const openNewCat = () => {
    setEditingCat(null);
    setCatForm({
      name: '',
      slug: '',
      description: '',
      icon: '',
      display_order: data.categories.length + 1,
      is_visible: true,
    });
    setCatModalOpen(true);
  };

  const filteredSkills = data.skills.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchesCat = catFilter === 'all' || s.category_id === catFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skills & Categories"
        description="Manage technical skill domains, optional proficiency bars, and visibility."
        actions={
          <>
            <Button variant="secondary" onClick={openNewCat}>
              <FolderPlus className="h-4 w-4" /> New Category
            </Button>
            <Button onClick={() => openNewSkill()} disabled={data.categories.length === 0}>
              <Plus className="h-4 w-4" /> Add Skill
            </Button>
          </>
        }
      />

      {/* Filter Bar */}
      <Card className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          placeholder="Search skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-lg border px-3 py-2 text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-color)' }}
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm outline-none"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-color)' }}
        >
          <option value="all">All Categories ({data.categories.length})</option>
          {data.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Card>

      {/* Categories & Skills List */}
      {data.categories.length === 0 ? (
        <EmptyState
          title="No skill categories yet"
          description="Create a skill category first to organize your technical skills."
          action={<Button onClick={openNewCat}>Create Category</Button>}
        />
      ) : (
        <div className="space-y-4">
          {data.categories
            .filter((c) => catFilter === 'all' || c.id === catFilter)
            .map((cat) => {
              const catSkills = filteredSkills.filter((s) => s.category_id === cat.id);
              return (
                <Card key={cat.id} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: 'var(--border-color)' }}>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold">{cat.name}</h2>
                      {!cat.is_visible && <Badge variant="warning">Hidden</Badge>}
                      <Badge>{catSkills.length} skills</Badge>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="secondary" onClick={() => openNewSkill(cat.id)}>
                        <Plus className="h-3.5 w-3.5" /> Add
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingCat(cat);
                          setCatForm({
                            name: cat.name,
                            slug: cat.slug,
                            description: cat.description ?? '',
                            icon: cat.icon ?? '',
                            display_order: cat.display_order,
                            is_visible: cat.is_visible,
                          });
                          setCatModalOpen(true);
                        }}
                        aria-label={`Edit ${cat.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteTarget({ type: 'category', id: cat.id, name: cat.name })}
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-400" />
                      </Button>
                    </div>
                  </div>

                  {catSkills.length === 0 ? (
                    <p className="text-xs py-2" style={{ color: 'var(--text-secondary)' }}>
                      No matching skills in this category.
                    </p>
                  ) : (
                    <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
                      {catSkills.map((skill) => (
                        <div key={skill.id} className="py-2.5 flex items-center justify-between gap-4">
                          <div className="min-w-0 flex items-center gap-3">
                            <span className="font-medium text-sm truncate">{skill.name}</span>
                            {skill.proficiency !== null && (
                              <Badge variant="info">{skill.proficiency}%</Badge>
                            )}
                            {!skill.is_published && <Badge variant="warning">Draft</Badge>}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button size="sm" variant="ghost" onClick={() => moveSkill(skill, -1)} aria-label="Move up">
                              <ArrowUp className="h-3.5 w-3.5" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => moveSkill(skill, 1)} aria-label="Move down">
                              <ArrowDown className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => toggleSkillPublish(skill)}
                              aria-label={skill.is_published ? 'Hide skill' : 'Publish skill'}
                            >
                              {skill.is_published ? (
                                <Eye className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                              )}
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => openEditSkill(skill)} aria-label="Edit skill">
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setDeleteTarget({ type: 'skill', id: skill.id, name: skill.name })}
                              aria-label="Delete skill"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-red-400" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              );
            })}
        </div>
      )}

      {/* Skill Modal */}
      <Modal
        open={skillModalOpen}
        onClose={() => setSkillModalOpen(false)}
        title={editingSkill ? 'Edit Skill' : 'Add Skill'}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSkillMutation.mutate();
          }}
          className="space-y-4"
        >
          <Select
            label="Category"
            value={skillForm.category_id}
            onChange={(e) => setSkillForm({ ...skillForm, category_id: e.target.value })}
            required
          >
            {data.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Skill Name"
              required
              value={skillForm.name}
              onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
            />
            <Input
              label="Proficiency % (Optional — leave blank to omit)"
              type="number"
              min={0}
              max={100}
              value={skillForm.proficiency}
              onChange={(e) => setSkillForm({ ...skillForm, proficiency: e.target.value })}
              placeholder="e.g. 85"
            />
          </div>
          <Textarea
            label="Experience Description (Optional)"
            rows={2}
            value={skillForm.experience_description}
            onChange={(e) => setSkillForm({ ...skillForm, experience_description: e.target.value })}
          />
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={skillForm.is_published}
                onChange={(e) => setSkillForm({ ...skillForm, is_published: e.target.checked })}
              />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={skillForm.is_visible}
                onChange={(e) => setSkillForm({ ...skillForm, is_visible: e.target.checked })}
              />
              Visible
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setSkillModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveSkillMutation.isPending}>
              Save Skill
            </Button>
          </div>
        </form>
      </Modal>

      {/* Category Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCat ? 'Edit Category' : 'New Skill Category'}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveCatMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input
            label="Category Name"
            required
            value={catForm.name}
            onChange={(e) =>
              setCatForm({
                ...catForm,
                name: e.target.value,
                slug: editingCat ? catForm.slug : slugify(e.target.value),
              })
            }
          />
          <Input
            label="Slug"
            required
            value={catForm.slug}
            onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
          />
          <Textarea
            label="Description (Optional)"
            rows={2}
            value={catForm.description}
            onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={catForm.is_visible}
              onChange={(e) => setCatForm({ ...catForm, is_visible: e.target.checked })}
            />
            Visible on public portfolio
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCatModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveCatMutation.isPending}>
              Save Category
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.type === 'category' ? 'Category' : 'Skill'}`}
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
