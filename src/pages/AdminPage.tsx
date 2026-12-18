import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Gamepad2,
  Home,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useStudio } from '../lib/studioContext';
import { SeoHead } from '../components/SeoHead';
import { AdminOverviewPanel } from '../components/admin/AdminOverviewPanel';
import { AdminGamesPanel } from '../components/admin/AdminGamesPanel';
import { AdminUpdatesPanel } from '../components/admin/AdminUpdatesPanel';
import { AdminBlogPanel } from '../components/admin/AdminBlogPanel';
import { AdminHomepagePanel } from '../components/admin/AdminHomepagePanel';
import { AdminMediaPanel } from '../components/admin/AdminMediaPanel';
import { AdminSettingsPanel } from '../components/admin/AdminSettingsPanel';
import { AdminInboxPanel } from '../components/admin/AdminInboxPanel';

type AdminTab =
  | 'overview'
  | 'games'
  | 'updates'
  | 'blog'
  | 'homepage'
  | 'media'
  | 'inbox'
  | 'settings';

const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'games', label: 'Games', icon: Gamepad2 },
  { id: 'updates', label: 'Dev Updates', icon: FileText },
  { id: 'blog', label: 'Blog & Journal', icon: BookOpen },
  { id: 'homepage', label: 'Homepage', icon: Home },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'inbox', label: 'Submissions', icon: Inbox },
  { id: 'settings', label: 'Studio Settings', icon: Settings },
];

export function AdminPage() {
  const { firebaseUser, profile, authLoading, authError, signIn, signOut } = useStudio();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Loading auth state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#090A0F] flex items-center justify-center p-6">
        <SeoHead title="Studio CMS — RexQuest" description="RexQuest Studio Administration" />
        <div className="w-full max-w-md p-8 rounded-xl bg-[#11131B] border border-white/[0.08] text-center space-y-3">
          <div className="h-6 w-40 mx-auto rounded bg-[#181B25] animate-pulse" />
          <p className="text-sm text-[#A3A8B8]">Verifying studio session...</p>
        </div>
      </div>
    );
  }

  // Unauthenticated gate
  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-[#090A0F] flex items-center justify-center p-6">
        <SeoHead title="Admin Sign In — RexQuest" description="Sign in to RexQuest Studio CMS" />
        <div className="w-full max-w-md p-8 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#FF6B2C]">RexQuest Studio CMS</p>
            <h1 className="font-display text-2xl font-bold text-white">Administrator Sign In</h1>
            <p className="text-sm text-[#A3A8B8] leading-relaxed">
              Sign in with your authorized studio Google account to manage games, development logs,
              blog articles, media assets, and site settings.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={signIn}
            className="w-full py-3 px-4 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] transition-colors"
          >
            Sign in with Google
          </button>

          <div className="pt-2 border-t border-white/[0.06] flex justify-between items-center text-xs text-[#949AB0]">
            <span>First sign-in initializes studio admin.</span>
            <Link to="/" className="text-white hover:text-[#FF6B2C] inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Signed in, but not an authorized admin
  if (!profile || profile.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#090A0F] flex items-center justify-center p-6">
        <SeoHead title="Access Restricted — RexQuest" description="Admin privileges required" />
        <div className="w-full max-w-md p-8 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-5">
          <div className="flex items-center gap-3 text-[#FF6B2C]">
            <ShieldAlert className="w-6 h-6" />
            <h1 className="font-display text-xl font-bold text-white">Admin Access Required</h1>
          </div>
          <p className="text-sm text-[#A3A8B8] leading-relaxed">
            You are signed in as <strong className="text-white">{firebaseUser.email}</strong>, which
            currently holds the <span className="text-white">{profile?.role || 'viewer'}</span>{' '}
            role. Ask an existing RexQuest administrator to promote your account under Studio
            Settings, or configure <code className="text-[#FF8F5E]">ADMIN_EMAIL</code>.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={signOut}
              className="px-4 py-2 rounded-lg bg-[#181B25] border border-white/10 text-xs font-semibold text-white hover:border-[#FF6B2C]"
            >
              Sign Out
            </button>
            <Link
              to="/"
              className="px-4 py-2 rounded-lg bg-[#FF6B2C] text-xs font-semibold text-white"
            >
              Return to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentTabMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="min-h-screen bg-[#090A0F] text-white flex">
      <SeoHead title={`${currentTabMeta.label} — RexQuest CMS`} description="RexQuest Studio CMS" />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#11131B]">
        <div className="h-16 px-6 border-b border-white/[0.08] flex items-center justify-between">
          <Link to="/" className="font-display text-lg font-bold text-white">
            RexQuest CMS
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1" aria-label="Admin navigation">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#FF6B2C] text-white'
                    : 'text-[#A3A8B8] hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.08] space-y-3">
          <div className="px-2 space-y-0.5">
            <p className="text-xs font-semibold text-white truncate">{profile.displayName}</p>
            <p className="text-[11px] text-[#949AB0] truncate">{profile.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 text-center px-3 py-2 rounded-lg bg-[#181B25] border border-white/10 text-xs font-semibold text-white hover:border-white/25"
            >
              View Site
            </Link>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              className="p-2 rounded-lg bg-[#181B25] border border-white/10 text-[#A3A8B8] hover:text-white"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/75 backdrop-blur-sm flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 bg-[#11131B] border-r border-white/10 flex flex-col h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-5 border-b border-white/[0.08] flex items-center justify-between">
              <span className="font-display text-lg font-bold">RexQuest CMS</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-2 text-[#A3A8B8] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                      active ? 'bg-[#FF6B2C] text-white' : 'text-[#A3A8B8] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/[0.08] flex items-center gap-2">
              <Link
                to="/"
                className="flex-1 text-center px-3 py-2 rounded-lg bg-[#181B25] text-xs font-semibold"
              >
                View Site
              </Link>
              <button
                type="button"
                onClick={signOut}
                className="px-3 py-2 rounded-lg bg-[#181B25] text-xs text-[#A3A8B8]"
              >
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-8 border-b border-white/[0.08] bg-[#090A0F] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open CMS menu"
              className="lg:hidden p-2 rounded-lg bg-[#11131B] border border-white/10 text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-lg font-semibold text-white">
              Admin / {currentTabMeta.label}
            </h1>
          </div>

          <Link
            to="/"
            className="text-xs font-semibold text-[#A3A8B8] hover:text-white whitespace-nowrap shrink-0"
          >
            Open Public Studio Site
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <AdminOverviewPanel onNavigateTab={(tab) => setActiveTab(tab as AdminTab)} />
          )}
          {activeTab === 'games' && <AdminGamesPanel />}
          {activeTab === 'updates' && <AdminUpdatesPanel />}
          {activeTab === 'blog' && <AdminBlogPanel />}
          {activeTab === 'homepage' && <AdminHomepagePanel />}
          {activeTab === 'media' && <AdminMediaPanel />}
          {activeTab === 'inbox' && <AdminInboxPanel />}
          {activeTab === 'settings' && <AdminSettingsPanel />}
        </main>
      </div>
    </div>
  );
}
