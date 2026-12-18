import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  Cpu,
  Award,
  Mail,
  FileText,
  Plus,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { formatDate } from '@anojan/shared';
import { requireSupabase } from '../lib/supabase';
import { Card, PageHeader, Button, Badge, LoadingSpinner } from '../components/ui';

export function OverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: async () => {
      const sb = requireSupabase();
      const [projectsRes, skillsRes, certsRes, msgsRes, cvRes, catsRes, skillCatsRes, logsRes] =
        await Promise.all([
          sb.from('projects').select('id, is_published, category_id'),
          sb.from('skills').select('id, category_id'),
          sb.from('certificates').select('id'),
          sb.from('contact_messages').select('id, status'),
          sb.from('resume_versions').select('*').eq('is_active', true).maybeSingle(),
          sb.from('project_categories').select('id, name'),
          sb.from('skill_categories').select('id, name'),
          sb.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(8),
        ]);

      const projects = projectsRes.data ?? [];
      const skills = skillsRes.data ?? [];
      const messages = msgsRes.data ?? [];
      const projCats = catsRes.data ?? [];
      const skillCats = skillCatsRes.data ?? [];

      const projectsByCategory = projCats.map((c) => ({
        name: c.name.length > 16 ? `${c.name.slice(0, 14)}…` : c.name,
        count: projects.filter((p) => p.category_id === c.id).length,
      }));

      const skillsByCategory = skillCats.map((c) => ({
        name: c.name.length > 16 ? `${c.name.slice(0, 14)}…` : c.name,
        count: skills.filter((s) => s.category_id === c.id).length,
      }));

      return {
        totalProjects: projects.length,
        publishedProjects: projects.filter((p) => p.is_published).length,
        draftProjects: projects.filter((p) => !p.is_published).length,
        totalSkills: skills.length,
        totalCertificates: (certsRes.data ?? []).length,
        unreadMessages: messages.filter((m) => m.status === 'unread').length,
        activeCv: cvRes.data,
        projectsByCategory,
        skillsByCategory,
        recentLogs: logsRes.data ?? [],
      };
    },
  });

  if (isLoading || !data) {
    return <LoadingSpinner label="Loading dashboard metrics..." />;
  }

  const statCards = [
    {
      label: 'Published Projects',
      value: data.publishedProjects,
      sub: `${data.draftProjects} drafts · ${data.totalProjects} total`,
      icon: FolderKanban,
      to: '/projects',
    },
    {
      label: 'Technical Skills',
      value: data.totalSkills,
      sub: 'Across all categories',
      icon: Cpu,
      to: '/skills',
    },
    {
      label: 'Certificates',
      value: data.totalCertificates,
      sub: 'Verified credentials',
      icon: Award,
      to: '/certificates',
    },
    {
      label: 'Unread Messages',
      value: data.unreadMessages,
      sub: 'Contact inbox',
      icon: Mail,
      to: '/messages',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        description="Real-time status of your dynamic engineering portfolio."
        actions={
          <>
            <Link to="/projects">
              <Button size="sm">
                <Plus className="h-4 w-4" /> Manage Projects
              </Button>
            </Link>
            <Link to="/cv">
              <Button variant="secondary" size="sm">
                <FileText className="h-4 w-4" /> CV Manager
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} to={s.to} className="block group">
              <Card className="h-full transition-colors group-hover:border-sky-500/50">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                      {s.label}
                    </p>
                    <p className="text-3xl font-bold mt-2">{s.value}</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {s.sub}
                    </p>
                  </div>
                  <div className="rounded-lg bg-sky-500/10 p-2.5 text-sky-400">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Active CV Status */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            {data.activeCv ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            )}
            <div>
              <h2 className="text-sm font-semibold">Current Published CV Status</h2>
              {data.activeCv ? (
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Active: <strong>{data.activeCv.title}</strong> ({data.activeCv.version_label}) · Updated{' '}
                  {formatDate(data.activeCv.updated_at)}
                </p>
              ) : (
                <p className="text-xs mt-1 text-amber-400">
                  No CV is currently published. Upload a PDF in CV Manager so visitors can download your resume.
                </p>
              )}
            </div>
          </div>
          <Link to="/cv">
            <Button variant="secondary" size="sm">
              {data.activeCv ? 'Manage CV Versions' : 'Upload CV'}
            </Button>
          </Link>
        </div>
      </Card>

      {/* Real Data Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-semibold mb-4">Projects by Category</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.projectsByCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1222',
                    borderColor: 'rgba(56,139,253,0.3)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#0d82ff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="text-sm font-semibold mb-4">Skills by Domain</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.skillsByCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a1222',
                    borderColor: 'rgba(56,139,253,0.3)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#00d4ff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Activity Logs */}
      <Card>
        <h2 className="text-sm font-semibold mb-4">Recent Content Changes</h2>
        {data.recentLogs.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            No recorded admin changes yet. Changes you publish will appear here.
          </p>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
            {data.recentLogs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Badge variant="info">{log.action}</Badge>
                  <span className="truncate">{log.summary}</span>
                </div>
                <span className="text-xs shrink-0" style={{ color: 'var(--text-secondary)' }}>
                  {formatDate(log.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
