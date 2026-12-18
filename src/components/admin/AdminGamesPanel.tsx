import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Plus, Star, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import { useStudio } from '../../lib/studioContext';
import type { DevelopmentStatus, GameFeature, GameItem, GameScreenshot } from '../../types/studio';
import { MediaPickerModal } from './MediaPickerModal';
import { SafeMediaImage } from '../SafeMediaImage';

const STATUSES: DevelopmentStatus[] = [
  'Concept',
  'Pre-production',
  'In Development',
  'Early Access',
  'Coming Soon',
  'Released',
  'On Hold',
];

interface GameFormState {
  id?: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  coverImageUrl: string;
  bannerImageUrl: string;
  trailerUrl: string;
  developmentStatus: DevelopmentStatus;
  progressPercent: number;
  genresText: string;
  platformsText: string;
  gameModesText: string;
  estimatedRelease: string;
  developmentHistory: string;
  wishlistUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
  screenshots: GameScreenshot[];
  features: GameFeature[];
}

const emptyGameForm = (): GameFormState => ({
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  coverImageUrl: '',
  bannerImageUrl: '',
  trailerUrl: '',
  developmentStatus: 'In Development',
  progressPercent: 15,
  genresText: 'Action, Adventure',
  platformsText: 'PC',
  gameModesText: 'Single-player',
  estimatedRelease: 'TBA',
  developmentHistory: '',
  wishlistUrl: '',
  isFeatured: false,
  isPublished: false,
  sortOrder: 0,
  seoTitle: '',
  seoDescription: '',
  screenshots: [],
  features: [],
});

export function AdminGamesPanel() {
  const { refreshBootstrap } = useStudio();
  const [games, setGames] = useState<GameItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<GameFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<
    null | { kind: 'cover' | 'banner' } | { kind: 'screenshot'; index: number }
  >(null);

  const loadGames = async () => {
    setLoading(true);
    const res = await authFetch('/api/admin/games');
    const json = await res.json();
    setGames(json.games ?? []);
    setLoading(false);
  };

  useEffect(() => {
    loadGames();
  }, []);

  const openEdit = (g: GameItem) => {
    setEditing({
      id: g.id,
      title: g.title,
      slug: g.slug,
      shortDescription: g.shortDescription,
      fullDescription: g.fullDescription,
      coverImageUrl: g.coverImageUrl,
      bannerImageUrl: g.bannerImageUrl,
      trailerUrl: g.trailerUrl ?? '',
      developmentStatus: g.developmentStatus,
      progressPercent: g.progressPercent,
      genresText: (g.genres ?? []).join(', '),
      platformsText: (g.platforms ?? []).join(', '),
      gameModesText: (g.gameModes ?? []).join(', '),
      estimatedRelease: g.estimatedRelease ?? 'TBA',
      developmentHistory: g.developmentHistory ?? '',
      wishlistUrl: g.wishlistUrl ?? '',
      isFeatured: g.isFeatured,
      isPublished: g.isPublished,
      sortOrder: g.sortOrder,
      seoTitle: g.seoTitle ?? '',
      seoDescription: g.seoDescription ?? '',
      screenshots: g.screenshots ?? [],
      features: g.features ?? [],
    });
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      setSaving(true);
      setFeedback(null);
      const splitCsv = (s: string) =>
        s
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);

      const payload = {
        title: editing.title,
        slug: editing.slug,
        shortDescription: editing.shortDescription,
        fullDescription: editing.fullDescription,
        coverImageUrl: editing.coverImageUrl,
        bannerImageUrl: editing.bannerImageUrl,
        trailerUrl: editing.trailerUrl,
        developmentStatus: editing.developmentStatus,
        progressPercent: Number(editing.progressPercent) || 0,
        genres: splitCsv(editing.genresText),
        platforms: splitCsv(editing.platformsText),
        gameModes: splitCsv(editing.gameModesText),
        estimatedRelease: editing.estimatedRelease,
        developmentHistory: editing.developmentHistory,
        wishlistUrl: editing.wishlistUrl,
        isFeatured: editing.isFeatured,
        isPublished: editing.isPublished,
        sortOrder: Number(editing.sortOrder) || 0,
        seoTitle: editing.seoTitle,
        seoDescription: editing.seoDescription,
        screenshots: editing.screenshots.filter((s) => s.imageUrl.trim()),
        features: editing.features.filter((f) => f.title.trim() && f.description.trim()),
      };

      const url = editing.id ? `/api/admin/games/${editing.id}` : '/api/admin/games';
      const method = editing.id ? 'PUT' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(payload) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save game.');

      setEditing(null);
      setFeedback('Game saved successfully.');
      await loadGames();
      await refreshBootstrap();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await authFetch(`/api/admin/games/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setGames((prev) => prev.filter((g) => g.id !== id));
      await refreshBootstrap();
    }
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-xl font-bold text-white">
            {editing.id ? `Edit Game: ${editing.title}` : 'Create New Game'}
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
              <label className="text-xs font-medium text-[#D1D5E2]">URL Slug (auto if blank)</label>
              <input
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="ashfall-bastion"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Development Status</label>
              <select
                value={editing.developmentStatus}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    developmentStatus: e.target.value as DevelopmentStatus,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">
                Progress ({editing.progressPercent}%)
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={editing.progressPercent}
                onChange={(e) =>
                  setEditing({ ...editing, progressPercent: Number(e.target.value) })
                }
                className="w-full accent-[#FF6B2C] mt-2"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Estimated Release</label>
              <input
                value={editing.estimatedRelease}
                onChange={(e) => setEditing({ ...editing, estimatedRelease: e.target.value })}
                placeholder="2027 (Target) / TBA"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Genres (comma-separated)</label>
              <input
                value={editing.genresText}
                onChange={(e) => setEditing({ ...editing, genresText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">
                Platforms (comma-separated)
              </label>
              <input
                value={editing.platformsText}
                onChange={(e) => setEditing({ ...editing, platformsText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">
                Game Modes (comma-separated)
              </label>
              <input
                value={editing.gameModesText}
                onChange={(e) => setEditing({ ...editing, gameModesText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Short Description</label>
            <textarea
              required
              rows={2}
              value={editing.shortDescription}
              onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">
              Full Description (Markdown supported)
            </label>
            <textarea
              required
              rows={6}
              value={editing.fullDescription}
              onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Cover Image URL</label>
              <div className="flex gap-2">
                <input
                  value={editing.coverImageUrl}
                  onChange={(e) => setEditing({ ...editing, coverImageUrl: e.target.value })}
                  className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => setPickerTarget({ kind: 'cover' })}
                  className="px-3 py-2 rounded-lg bg-[#181B25] border border-white/10 text-xs text-white hover:border-[#FF6B2C]"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Promotional Banner URL</label>
              <div className="flex gap-2">
                <input
                  value={editing.bannerImageUrl}
                  onChange={(e) => setEditing({ ...editing, bannerImageUrl: e.target.value })}
                  className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => setPickerTarget({ kind: 'banner' })}
                  className="px-3 py-2 rounded-lg bg-[#181B25] border border-white/10 text-xs text-white hover:border-[#FF6B2C]"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">
                Trailer URL (YouTube / Vimeo / MP4)
              </label>
              <input
                value={editing.trailerUrl}
                onChange={(e) => setEditing({ ...editing, trailerUrl: e.target.value })}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Wishlist / External URL</label>
              <input
                value={editing.wishlistUrl}
                onChange={(e) => setEditing({ ...editing, wishlistUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Development History</label>
            <textarea
              rows={3}
              value={editing.developmentHistory}
              onChange={(e) => setEditing({ ...editing, developmentHistory: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>

          {/* Features list */}
          <div className="space-y-3 pt-2 border-t border-white/[0.06]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">Game Features</span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    features: [...editing.features, { title: '', description: '' }],
                  })
                }
                className="text-xs font-semibold text-[#4D8DFF] hover:text-white"
              >
                + Add Feature
              </button>
            </div>
            {editing.features.map((feat, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
                <input
                  value={feat.title}
                  onChange={(e) => {
                    const next = [...editing.features];
                    next[idx] = { ...feat, title: e.target.value };
                    setEditing({ ...editing, features: next });
                  }}
                  placeholder="Feature title"
                  className="sm:col-span-4 px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white"
                />
                <input
                  value={feat.description}
                  onChange={(e) => {
                    const next = [...editing.features];
                    next[idx] = { ...feat, description: e.target.value };
                    setEditing({ ...editing, features: next });
                  }}
                  placeholder="Feature description"
                  className="sm:col-span-7 px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      features: editing.features.filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 p-2 text-[#949AB0] hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Screenshots list */}
          <div className="space-y-3 pt-2 border-t border-white/[0.06]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">Gameplay Screenshots</span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    screenshots: [...editing.screenshots, { imageUrl: '', caption: '' }],
                  })
                }
                className="text-xs font-semibold text-[#4D8DFF] hover:text-white"
              >
                + Add Screenshot
              </button>
            </div>
            {editing.screenshots.map((shot, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-5 flex gap-2">
                  <input
                    value={shot.imageUrl}
                    onChange={(e) => {
                      const next = [...editing.screenshots];
                      next[idx] = { ...shot, imageUrl: e.target.value };
                      setEditing({ ...editing, screenshots: next });
                    }}
                    placeholder="Image URL"
                    className="flex-1 px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerTarget({ kind: 'screenshot', index: idx })}
                    className="px-2.5 py-2 rounded-lg bg-[#181B25] border border-white/10 text-white"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  value={shot.caption}
                  onChange={(e) => {
                    const next = [...editing.screenshots];
                    next[idx] = { ...shot, caption: e.target.value };
                    setEditing({ ...editing, screenshots: next });
                  }}
                  placeholder="Caption"
                  className="sm:col-span-6 px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      screenshots: editing.screenshots.filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 p-2 text-[#949AB0] hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* SEO & Publishing Flags */}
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

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isPublished}
                onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })}
                className="accent-[#FF6B2C] w-4 h-4"
              />
              <span>Published on Public Website</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isFeatured}
                onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                className="accent-[#FF6B2C] w-4 h-4"
              />
              <span>Featured on Homepage</span>
            </label>
            <div className="flex items-center gap-2">
              <label className="text-xs text-[#A3A8B8]">Sort Order:</label>
              <input
                type="number"
                value={editing.sortOrder}
                onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                className="w-20 px-2.5 py-1.5 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Game'}
            </button>
          </div>
        </div>

        <MediaPickerModal
          open={pickerTarget !== null}
          onClose={() => setPickerTarget(null)}
          onSelect={(asset) => {
            if (!pickerTarget) return;
            if (pickerTarget.kind === 'cover') {
              setEditing({ ...editing, coverImageUrl: asset.url });
            } else if (pickerTarget.kind === 'banner') {
              setEditing({ ...editing, bannerImageUrl: asset.url });
            } else if (pickerTarget.kind === 'screenshot') {
              const next = [...editing.screenshots];
              next[pickerTarget.index] = {
                ...next[pickerTarget.index],
                imageUrl: asset.url,
              };
              setEditing({ ...editing, screenshots: next });
            }
            setPickerTarget(null);
          }}
        />
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-[#A3A8B8]">
          Manage games in development, upcoming releases, screenshots, and homepage features.
        </p>
        <button
          type="button"
          onClick={() => setEditing(emptyGameForm())}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Game</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-lg bg-[#181B25] border border-white/15 text-sm text-[#D1D5E2]">
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="h-48 rounded-xl bg-[#11131B] animate-pulse" />
      ) : games.length === 0 ? (
        <div className="p-10 rounded-xl bg-[#11131B] border border-white/[0.08] text-center text-sm text-[#949AB0]">
          No games created yet.
        </div>
      ) : (
        <div className="space-y-3">
          {games.map((g) => (
            <div
              key={g.id}
              className="p-4 rounded-xl bg-[#11131B] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-24 aspect-[16/10] rounded-lg overflow-hidden bg-[#181B25] shrink-0">
                  <SafeMediaImage src={g.coverImageUrl} alt={g.title} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-semibold text-white truncate">
                      {g.title}
                    </h3>
                    {g.isFeatured && <Star className="w-3.5 h-3.5 text-[#FF6B2C] shrink-0" />}
                  </div>
                  <p className="text-xs text-[#A3A8B8]">
                    {g.developmentStatus} · {g.progressPercent}% ·{' '}
                    <span className={g.isPublished ? 'text-emerald-400' : 'text-[#949AB0]'}>
                      {g.isPublished ? 'Published' : 'Unpublished'}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(g)}
                  className="px-3.5 py-2 rounded-lg bg-[#181B25] border border-white/10 text-xs font-semibold text-white hover:border-[#FF6B2C]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(g.id)}
                  aria-label={`Delete ${g.title}`}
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
