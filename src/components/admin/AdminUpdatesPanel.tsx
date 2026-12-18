import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import { useStudio } from '../../lib/studioContext';
import type { DevelopmentUpdate, GameItem } from '../../types/studio';
import { RichTextEditor } from './RichTextEditor';
import { MediaPickerModal } from './MediaPickerModal';

interface UpdateFormState {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  featuredImageUrl: string;
  additionalImagesText: string;
  videoEmbedUrl: string;
  milestoneLabel: string;
  tagsText: string;
  gameId: string;
  isFeatured: boolean;
  isPublished: boolean;
}

const emptyUpdateForm = (): UpdateFormState => ({
  title: '',
  slug: '',
  summary: '',
  content: '',
  featuredImageUrl: '',
  additionalImagesText: '',
  videoEmbedUrl: '',
  milestoneLabel: 'Devlog',
  tagsText: '',
  gameId: '',
  isFeatured: false,
  isPublished: true,
});

export function AdminUpdatesPanel() {
  const { refreshBootstrap } = useStudio();
  const [updates, setUpdates] = useState<DevelopmentUpdate[]>([]);
  const [games, setGames] = useState<GameItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<UpdateFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [mediaTarget, setMediaTarget] = useState<'featured' | 'additional' | null>(null);

  const loadData = async () => {
    setLoading(true);
    const [uRes, gRes] = await Promise.all([
      authFetch('/api/admin/updates'),
      authFetch('/api/admin/games'),
    ]);
    const uJson = await uRes.json();
    const gJson = await gRes.json();
    setUpdates(uJson.updates ?? []);
    setGames(gJson.games ?? []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openEdit = (u: DevelopmentUpdate) => {
    setEditing({
      id: u.id,
      title: u.title,
      slug: u.slug,
      summary: u.summary,
      content: u.content,
      featuredImageUrl: u.featuredImageUrl ?? '',
      additionalImagesText: (u.additionalImages ?? []).join('\n'),
      videoEmbedUrl: u.videoEmbedUrl ?? '',
      milestoneLabel: u.milestoneLabel,
      tagsText: (u.tags ?? []).join(', '),
      gameId: u.gameId ?? '',
      isFeatured: u.isFeatured,
      isPublished: u.isPublished,
    });
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      setSaving(true);
      setFeedback(null);
      const payload = {
        title: editing.title,
        slug: editing.slug,
        summary: editing.summary,
        content: editing.content,
        featuredImageUrl: editing.featuredImageUrl,
        additionalImages: editing.additionalImagesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        videoEmbedUrl: editing.videoEmbedUrl,
        milestoneLabel: editing.milestoneLabel || 'Devlog',
        tags: editing.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        gameId: editing.gameId || null,
        isFeatured: editing.isFeatured,
        isPublished: editing.isPublished,
      };
      const url = editing.id ? `/api/admin/updates/${editing.id}` : '/api/admin/updates';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(payload) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save development update.');
      setEditing(null);
      setFeedback('Development update saved.');
      await loadData();
      await refreshBootstrap();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await authFetch(`/api/admin/updates/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setUpdates((prev) => prev.filter((u) => u.id !== id));
      await refreshBootstrap();
    }
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-white">
            {editing.id ? 'Edit Development Update' : 'New Development Update'}
          </h3>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="px-4 py-2 rounded-lg bg-[#181B25] border border-white/10 text-xs font-semibold text-white"
          >
            Cancel
          </button>
        </div>

        {feedback && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-200">
            {feedback}
          </div>
        )}

        <div className="p-6 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Update Title</label>
              <input
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Linked Game</label>
              <select
                value={editing.gameId}
                onChange={(e) => setEditing({ ...editing, gameId: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              >
                <option value="">Studio-Wide Update</option>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Milestone / Discipline</label>
              <input
                value={editing.milestoneLabel}
                onChange={(e) => setEditing({ ...editing, milestoneLabel: e.target.value })}
                placeholder="Environment Art, Character Rigging..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Tags (comma-separated)</label>
              <input
                value={editing.tagsText}
                onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Video Embed URL</label>
              <input
                value={editing.videoEmbedUrl}
                onChange={(e) => setEditing({ ...editing, videoEmbedUrl: e.target.value })}
                placeholder="YouTube / Vimeo / MP4"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Featured Image URL</label>
            <div className="flex gap-2">
              <input
                value={editing.featuredImageUrl}
                onChange={(e) => setEditing({ ...editing, featuredImageUrl: e.target.value })}
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
              <button
                type="button"
                onClick={() => setMediaTarget('featured')}
                className="px-3.5 py-2 rounded-lg bg-[#181B25] border border-white/10 text-xs text-white"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#D1D5E2]">
                Additional Progress Screenshots (one URL per line)
              </label>
              <button
                type="button"
                onClick={() => setMediaTarget('additional')}
                className="text-xs text-[#4D8DFF] hover:text-white"
              >
                + Pick from Media Library
              </button>
            </div>
            <textarea
              rows={2}
              value={editing.additionalImagesText}
              onChange={(e) => setEditing({ ...editing, additionalImagesText: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Summary</label>
            <textarea
              required
              rows={2}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>

          <RichTextEditor
            label="Development Log Content"
            value={editing.content}
            onChange={(val) => setEditing({ ...editing, content: val })}
          />

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isPublished}
                onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })}
                className="accent-[#FF6B2C] w-4 h-4"
              />
              <span>Published</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isFeatured}
                onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                className="accent-[#FF6B2C] w-4 h-4"
              />
              <span>Featured</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Development Update'}
          </button>
        </div>

        <MediaPickerModal
          open={mediaTarget !== null}
          onClose={() => setMediaTarget(null)}
          onSelect={(asset) => {
            if (mediaTarget === 'featured') {
              setEditing({ ...editing, featuredImageUrl: asset.url });
            } else if (mediaTarget === 'additional') {
              const existing = editing.additionalImagesText.trim();
              setEditing({
                ...editing,
                additionalImagesText: existing ? `${existing}\n${asset.url}` : asset.url,
              });
            }
            setMediaTarget(null);
          }}
        />
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-[#A3A8B8]">
          Publish milestone logs, behind-the-scenes screenshots, and technical experiments.
        </p>
        <button
          type="button"
          onClick={() => setEditing(emptyUpdateForm())}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Update</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-lg bg-[#181B25] border border-white/15 text-sm text-[#D1D5E2]">
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="h-44 rounded-xl bg-[#11131B] animate-pulse" />
      ) : (
        <div className="space-y-3">
          {updates.map((u) => (
            <div
              key={u.id}
              className="p-4 rounded-xl bg-[#11131B] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <h3 className="font-display text-base font-semibold text-white">{u.title}</h3>
                <p className="text-xs text-[#A3A8B8]">
                  {u.milestoneLabel} · {u.gameTitle || 'Studio-Wide'} ·{' '}
                  <span className={u.isPublished ? 'text-emerald-400' : 'text-[#949AB0]'}>
                    {u.isPublished ? 'Published' : 'Draft'}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(u)}
                  className="px-3.5 py-2 rounded-lg bg-[#181B25] border border-white/10 text-xs font-semibold text-white hover:border-[#FF6B2C]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(u.id)}
                  aria-label={`Delete ${u.title}`}
                  className="p-2 rounded-lg bg-[#181B25] text-[#949AB0] hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
