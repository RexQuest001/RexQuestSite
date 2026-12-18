import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { ContactSubmission } from '../../types/studio';

export function AdminInboxPanel() {
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'new' | 'read' | 'archived'>('all');

  const load = async () => {
    setLoading(true);
    const res = await authFetch('/api/admin/submissions');
    const json = await res.json();
    setSubmissions(json.submissions ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: 'new' | 'read' | 'archived') => {
    const res = await authFetch(`/api/admin/submissions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setSubmissions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    }
  };

  const remove = async (id: string) => {
    const res = await authFetch(`/api/admin/submissions/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const filtered = filter === 'all' ? submissions : submissions.filter((s) => s.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(['all', 'new', 'read', 'archived'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold capitalize ${
              filter === f ? 'bg-[#FF6B2C] text-white' : 'bg-[#11131B] text-[#A3A8B8]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-40 rounded-xl bg-[#11131B] animate-pulse" />
      ) : filtered.length === 0 ? (
        <div className="p-10 rounded-xl bg-[#11131B] border border-white/[0.08] text-center text-sm text-[#949AB0]">
          No messages in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((sub) => (
            <div
              key={sub.id}
              className="p-6 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">{sub.subject}</h3>
                  <p className="text-xs text-[#A3A8B8]">
                    {sub.name} ·{' '}
                    <a href={`mailto:${sub.email}`} className="text-[#4D8DFF] hover:underline">
                      {sub.email}
                    </a>{' '}
                    · {sub.inquiryType} ·{' '}
                    <span className="font-mono-tabular">
                      {new Date(sub.createdAt).toLocaleString()}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={sub.status}
                    onChange={(e) =>
                      updateStatus(sub.id, e.target.value as 'new' | 'read' | 'archived')
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-[#181B25] border border-white/10 text-xs text-white"
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => remove(sub.id)}
                    aria-label="Delete submission"
                    className="p-2 rounded-lg bg-[#181B25] text-[#949AB0] hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-[#D1D5E2] leading-relaxed whitespace-pre-line">
                {sub.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
