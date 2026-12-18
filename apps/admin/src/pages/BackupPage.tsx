import React, { useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { requireSupabase } from '../lib/supabase';
import { useToast } from '../lib/toast';
import { Button, Card, ConfirmDialog, PageHeader } from '../components/ui';

export function BackupPage() {
  const { showToast } = useToast();
  const [exporting, setExporting] = useState(false);
  const [importPayload, setImportPayload] = useState<Record<string, unknown[]> | null>(null);
  const [importing, setImporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const sb = requireSupabase();
      // Never export admin_users, contact_messages, or secrets
      const [profile, skillCategories, skills, projectCategories, projects, education, experience, certificates, milestones, socialLinks, siteSettings] =
        await Promise.all([
          sb.from('profile').select('*'),
          sb.from('skill_categories').select('*'),
          sb.from('skills').select('*'),
          sb.from('project_categories').select('*'),
          sb.from('projects').select('*'),
          sb.from('education').select('*'),
          sb.from('experience').select('*'),
          sb.from('certificates').select('*'),
          sb.from('milestones').select('*'),
          sb.from('social_links').select('*'),
          sb.from('site_settings').select('*'),
        ]);

      const backup = {
        exported_at: new Date().toISOString(),
        version: '1.0',
        data: {
          profile: profile.data ?? [],
          skill_categories: skillCategories.data ?? [],
          skills: skills.data ?? [],
          project_categories: projectCategories.data ?? [],
          projects: projects.data ?? [],
          education: education.data ?? [],
          experience: experience.data ?? [],
          certificates: certificates.data ?? [],
          milestones: milestones.data ?? [],
          social_links: socialLinks.data ?? [],
          site_settings: siteSettings.data ?? [],
        },
      };

      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `anojan-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Portfolio JSON backup exported.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Export failed', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed?.data || typeof parsed.data !== 'object') {
        throw new Error('Invalid backup format: missing "data" object.');
      }
      setImportPayload(parsed.data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid JSON backup file', 'error');
    }
  };

  const confirmImport = async () => {
    if (!importPayload) return;
    setImporting(true);
    try {
      const sb = requireSupabase();
      const tables = [
        'profile',
        'skill_categories',
        'skills',
        'project_categories',
        'projects',
        'education',
        'experience',
        'certificates',
        'milestones',
        'social_links',
        'site_settings',
      ];
      for (const table of tables) {
        const rows = importPayload[table];
        if (Array.isArray(rows) && rows.length > 0) {
          const { error } = await sb.from(table).upsert(rows as Record<string, unknown>[]);
          if (error) throw new Error(`Import failed on ${table}: ${error.message}`);
        }
      }
      setImportPayload(null);
      showToast('Backup imported successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Import failed', 'error');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Content Backup & Restore"
        description="Export portfolio content as JSON (excludes private contact messages and admin credentials)."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h2 className="text-base font-semibold">Export Portfolio Content</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Downloads a complete JSON snapshot of your profile, skills, projects, education, experience, certificates, milestones, social links, and site settings.
          </p>
          <Button onClick={handleExport} loading={exporting}>
            <Download className="h-4 w-4" /> Download JSON Backup
          </Button>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-base font-semibold">Restore from JSON Backup</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Upserts validated portfolio records from a previously exported backup file.
          </p>
          <label className="inline-flex cursor-pointer">
            <span className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-white/5" style={{ borderColor: 'var(--border-color)' }}>
              <Upload className="h-4 w-4" /> Select Backup JSON
            </span>
            <input type="file" accept="application/json" className="hidden" onChange={handleFileSelect} />
          </label>
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(importPayload)}
        title="Confirm Backup Restore"
        message="This will upsert records from the backup file into your live database. Continue?"
        confirmLabel="Restore Data"
        onConfirm={confirmImport}
        onCancel={() => setImportPayload(null)}
        loading={importing}
      />
    </div>
  );
}
