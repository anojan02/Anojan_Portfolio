import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  LayoutDashboard,
  User,
  Cpu,
  FolderKanban,
  GraduationCap,
  Briefcase,
  Award,
  Milestone,
  FileText,
  Mail,
  Share2,
  Settings,
  Image as ImageIcon,
  DatabaseBackup,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/skills', label: 'Skills', icon: Cpu },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/education', label: 'Education', icon: GraduationCap },
  { to: '/experience', label: 'Experience', icon: Briefcase },
  { to: '/certificates', label: 'Certificates', icon: Award },
  { to: '/milestones', label: 'Milestones', icon: Milestone },
  { to: '/cv', label: 'CV Manager', icon: FileText },
  { to: '/messages', label: 'Messages', icon: Mail },
  { to: '/socials', label: 'Social Links', icon: Share2 },
  { to: '/media', label: 'Media Library', icon: ImageIcon },
  { to: '/settings', label: 'Site Settings', icon: Settings },
  { to: '/backup', label: 'Content Backup', icon: DatabaseBackup },
];

export function DashboardLayout() {
  const { adminProfile, user, signOut } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('admin-theme') as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('admin-theme', theme);
  }, [theme]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-messages-count'],
    queryFn: async () => {
      if (!supabase) return 0;
      const { count } = await supabase
        .from('contact_messages')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'unread');
      return count ?? 0;
    },
    refetchInterval: 30000,
  });

  const currentNav = NAV_ITEMS.find((item) => item.to === location.pathname) ?? NAV_ITEMS[0];
  const portfolioUrl = (import.meta.env.VITE_PORTFOLIO_URL as string | undefined) || 'http://localhost:5173';

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div
        className="flex h-16 items-center justify-between border-b px-4"
        style={{ borderColor: 'var(--border-color)' }}
      >
        {!collapsed && (
          <div className="font-mono-code text-sm font-semibold tracking-wider text-sky-400">
            AR // CMS
          </div>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:inline-flex rounded-lg p-1.5 hover:bg-white/10"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 hover:bg-white/10"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Admin Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                    : 'hover:bg-white/5 border border-transparent'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!collapsed && item.to === '/messages' && unreadCount > 0 && (
                <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t p-3 space-y-2" style={{ borderColor: 'var(--border-color)' }}>
        {!collapsed && (
          <div className="px-2 py-1">
            <p className="text-xs font-medium truncate">{adminProfile?.full_name || 'Administrator'}</p>
            <p className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
              {user?.email}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside
            className="relative z-10 w-64 border-r"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}
          >
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="sticky top-0 z-30 flex h-16 items-center justify-between border-b px-4 sm:px-6 backdrop-blur-md"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 hover:bg-white/10"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span style={{ color: 'var(--text-secondary)' }}>Admin</span>
              <span style={{ color: 'var(--text-secondary)' }}>/</span>
              <span className="font-medium">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-white/5"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <span>View Portfolio</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className="rounded-lg border p-2 hover:bg-white/5 cursor-pointer"
              style={{ borderColor: 'var(--border-color)' }}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
