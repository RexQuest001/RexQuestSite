import { useEffect, useState } from 'react';
import { authFetch } from '../../lib/firebase';
import type { ContactSubmission } from '../../types/studio';

interface OverviewStats {
  totalGames: number;
  publishedGames: number;
  inDevelopmentGames: number;
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  scheduledPosts: number;
  totalUpdates: number;
  totalMedia: number;
  totalSubmissions: number;
  unreadSubmissions: number;
}

export function AdminOverviewPanel({
  onNavigateTab,
}: {
  onNavigateTab: (tab: string) => void;
}) {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [recent, setRecent] = useState<ContactSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await authFetch('/api/admin/overview');
        if (!res.ok) throw new Error('Unable to load overview.');
        const json = await res.json();
        setStats(json.stats);
        setRecent(json.recentSubmissions ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load overview.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div key={n} className="h-28 rounded-xl bg-[#11131B] animate-pulse" />
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-200">
        {error || 'Overview unavailable.'}
      </div>
    );
  }

  const cards = [
    { label: 'Total Games', value: stats.totalGames, sub: `${stats.publishedGames} published`, tab: 'games' },
    { label: 'In Development', value: stats.inDevelopmentGames, sub: 'Active slate', tab: 'games' },
    { label: 'Total Blog Posts', value: stats.totalPosts, sub: `${stats.publishedPosts} published`, tab: 'blog' },
    { label: 'Draft Articles', value: stats.draftPosts, sub: `${stats.scheduledPosts} scheduled`, tab: 'blog' },
    { label: 'Development Updates', value: stats.totalUpdates, sub: 'Devlogs & milestones', tab: 'updates' },
    { label: 'Media Assets', value: stats.totalMedia, sub: 'Images & artwork', tab: 'media' },
    { label: 'Unread Submissions', value: stats.unreadSubmissions, sub: `${stats.totalSubmissions} total enquiries`, tab: 'inbox' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => onNavigateTab(c.tab)}
            className="text-left p-5 rounded-xl bg-[#11131B] border border-white/[0.08] hover:border-white/20 transition-colors space-y-2"
          >
            <p className="text-xs font-medium text-[#949AB0]">{c.label}</p>
            <p className="font-display text-3xl font-bold text-white font-mono-tabular">
              {c.value}
            </p>
            <p className="text-xs text-[#A3A8B8]">{c.sub}</p>
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-[#11131B] border border-white/[0.08] overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-white">
            Recent Contact Submissions
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('inbox')}
            className="text-xs font-semibold text-[#4D8DFF] hover:text-white"
          >
            View All
          </button>
        </div>
        {recent.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#949AB0]">
            No contact enquiries submitted yet.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {recent.map((sub) => (
              <div
                key={sub.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-white">{sub.subject}</p>
                  <p className="text-xs text-[#A3A8B8]">
                    {sub.name} ({sub.email}) · {sub.inquiryType}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span
                    className={
                      sub.status === 'new' ? 'text-[#FF6B2C] font-semibold' : 'text-[#949AB0]'
                    }
                  >
                    {sub.status}
                  </span>
                  <span className="font-mono-tabular text-[#949AB0]">
                    {new Date(sub.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
