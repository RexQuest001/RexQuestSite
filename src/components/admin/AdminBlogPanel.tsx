import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import { useStudio } from '../../lib/studioContext';
import type { BlogCategory, BlogPost, GameItem } from '../../types/studio';
import { RichTextEditor } from './RichTextEditor';
import { MediaPickerModal } from './MediaPickerModal';

interface BlogFormState {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImageUrl: string;
  videoEmbedUrl: string;
  authorName: string;
  categoryId: string;
  relatedGameId: string;
  status: 'draft' | 'published' | 'scheduled';
  publishedAt: string;
  isFeatured: boolean;
  tagsText: string;
  seoTitle: string;
  seoDescription: string;
}

const emptyBlogForm = (): BlogFormState => ({
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  featuredImageUrl: '',
  videoEmbedUrl: '',
  authorName: 'RexQuest Team',
  categoryId: '',
  relatedGameId: '',
  status: 'draft',
  publishedAt: new Date().toISOString().slice(0, 16),
  isFeatured: false,
  tagsText: '',
  seoTitle: '',
  seoDescription: '',
});

export function AdminBlogPanel() {
  const { refreshBootstrap } = useStudio();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [games, setGames] = useState<GameItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<BlogFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [mediaOpen, setMediaOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    const [bRes, gRes] = await Promise.all([
      authFetch('/api/admin/blog'),
      authFetch('/api/admin/games'),
    ]);
    const bJson = await bRes.json();
    const gJson = await gRes.json();
    setPosts(bJson.posts ?? []);
    setCategories(bJson.categories ?? []);
    setGames(gJson.games ?? []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openEdit = (p: BlogPost) => {
    const tagStrings = (p.tags ?? []).map((t) => (typeof t === 'string' ? t : t.name));
    setEditing({
      id: p.id,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      content: p.content,
      featuredImageUrl: p.featuredImageUrl ?? '',
      videoEmbedUrl: p.videoEmbedUrl ?? '',
      authorName: p.authorName,
      categoryId: p.categoryId ?? '',
      relatedGameId: p.relatedGameId ?? '',
      status: p.status,
      publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString().slice(0, 16) : '',
      isFeatured: p.isFeatured,
      tagsText: tagStrings.join(', '),
      seoTitle: p.seoTitle ?? '',
      seoDescription: p.seoDescription ?? '',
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
        excerpt: editing.excerpt,
        content: editing.content,
        featuredImageUrl: editing.featuredImageUrl,
        videoEmbedUrl: editing.videoEmbedUrl,
        authorName: editing.authorName,
        categoryId: editing.categoryId || null,
        relatedGameId: editing.relatedGameId || null,
        status: editing.status,
        publishedAt: editing.publishedAt ? new Date(editing.publishedAt).toISOString() : null,
        isFeatured: editing.isFeatured,
        tags: editing.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        seoTitle: editing.seoTitle,
        seoDescription: editing.seoDescription,
      };
      const url = editing.id ? `/api/admin/blog/${editing.id}` : '/api/admin/blog';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(payload) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save article.');
      setEditing(null);
      setFeedback('Article saved.');
      await loadData();
      await refreshBootstrap();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await authFetch(`/api/admin/blog/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
      await refreshBootstrap();
    }
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-white">
            {editing.id ? 'Edit Journal Article' : 'Compose New Article'}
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
              <label className="text-xs font-medium text-[#D1D5E2]">Title</label>
              <input
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Slug (auto if blank)</label>
              <input
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Status</label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value as 'draft' | 'published' | 'scheduled',
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Category</label>
              <select
                value={editing.categoryId}
                onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Related Game</label>
              <select
                value={editing.relatedGameId}
                onChange={(e) => setEditing({ ...editing, relatedGameId: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              >
                <option value="">None</option>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Publish / Schedule Date</label>
              <input
                type="datetime-local"
                value={editing.publishedAt}
                onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Author</label>
              <input
                value={editing.authorName}
                onChange={(e) => setEditing({ ...editing, authorName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Tags (comma-separated)</label>
              <input
                value={editing.tagsText}
                onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
                placeholder="Combat Design, 3D Pipeline"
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
                onClick={() => setMediaOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-[#181B25] border border-white/10 text-white"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Excerpt</label>
            <textarea
              required
              rows={2}
              value={editing.excerpt}
              onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>

          <RichTextEditor
            label="Article Content"
            value={editing.content}
            onChange={(val) => setEditing({ ...editing, content: val })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.06]">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">SEO Title</label>
              <input
                value={editing.seoTitle}
                onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">SEO Description</label>
              <input
                value={editing.seoDescription}
                onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer">
            <input
              type="checkbox"
              checked={editing.isFeatured}
              onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
              className="accent-[#FF6B2C] w-4 h-4"
            />
            <span>Feature on Homepage Journal Strip</span>
          </label>

          <div>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Article'}
            </button>
          </div>
        </div>

        <MediaPickerModal
          open={mediaOpen}
          onClose={() => setMediaOpen(false)}
          onSelect={(asset) => {
            setEditing({ ...editing, featuredImageUrl: asset.url });
            setMediaOpen(false);
          }}
        />
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-[#A3A8B8]">
          Write and schedule studio articles, tutorials, 3D breakdowns, and announcements.
        </p>
        <button
          type="button"
          onClick={() => setEditing(emptyBlogForm())}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Article</span>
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
          {posts.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-xl bg-[#11131B] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <h3 className="font-display text-base font-semibold text-white">{p.title}</h3>
                <p className="text-xs text-[#A3A8B8]">
                  {p.categoryName || 'Uncategorized'} · {p.authorName} ·{' '}
                  <span
                    className={
                      p.status === 'published'
                        ? 'text-emerald-400'
                        : p.status === 'scheduled'
                          ? 'text-[#4D8DFF]'
                          : 'text-[#949AB0]'
                    }
                  >
                    {p.status}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="px-3.5 py-2 rounded-lg bg-[#181B25] border border-white/10 text-xs font-semibold text-white hover:border-[#FF6B2C]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p.id)}
                  aria-label={`Delete ${p.title}`}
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
