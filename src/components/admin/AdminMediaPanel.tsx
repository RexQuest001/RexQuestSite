import React, { useEffect, useState } from 'react';
import { Copy, Check, Link as LinkIcon, Trash2, Upload } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { MediaAsset } from '../../types/studio';
import { SafeMediaImage } from '../SafeMediaImage';

const MEDIA_CATEGORIES = ['general', 'cover', 'banner', 'screenshot', 'article', 'studio', 'video-thumb'];

export function AdminMediaPanel() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [uploadCategory, setUploadCategory] = useState('general');
  const [altText, setAltText] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [externalAlt, setExternalAlt] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadAssets = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/api/admin/media');
      const json = await res.json();
      setAssets(json.assets ?? []);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to load media.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setBusy(true);
      setMessage(null);
      const form = new FormData();
      form.append('file', file);
      form.append('category', uploadCategory);
      form.append('altText', altText.trim() || file.name.replace(/\.[^.]+$/, ''));

      const res = await authFetch('/api/admin/media/upload', {
        method: 'POST',
        body: form,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Upload failed.');
      setAltText('');
      setMessage('Image uploaded to PostgreSQL media store.');
      await loadAssets();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleRegisterUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!externalUrl.trim()) return;
    try {
      setBusy(true);
      setMessage(null);
      const res = await authFetch('/api/admin/media/url', {
        method: 'POST',
        body: JSON.stringify({
          url: externalUrl.trim(),
          altText: externalAlt.trim() || 'Studio asset',
          category: uploadCategory,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to register URL.');
      setExternalUrl('');
      setExternalAlt('');
      setMessage('Asset URL added to library.');
      await loadAssets();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to register URL.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/media/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      setAssets((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const copyUrl = async (asset: MediaAsset) => {
    await navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const visibleAssets =
    categoryFilter === 'all' ? assets : assets.filter((a) => a.category === categoryFilter);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-4">
          <h3 className="font-display text-base font-semibold text-white">Upload Image File</h3>
          <p className="text-xs text-[#A3A8B8]">
            Supports JPEG, PNG, WebP, GIF, and SVG up to 5 MB. Stored persistently in Cloud SQL.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            >
              {MEDIA_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  Category: {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Alt text description"
              className="px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold cursor-pointer hover:bg-[#ff7d45]">
            <Upload className="w-4 h-4" />
            <span>{busy ? 'Uploading...' : 'Select & Upload File'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              onChange={handleFileUpload}
              disabled={busy}
              className="hidden"
            />
          </label>
        </div>

        <form
          onSubmit={handleRegisterUrl}
          className="p-6 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-4"
        >
          <h3 className="font-display text-base font-semibold text-white">Register Existing URL</h3>
          <div className="space-y-3">
            <input
              type="text"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://... or /src/assets/images/..."
              className="w-full px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
            <input
              type="text"
              value={externalAlt}
              onChange={(e) => setExternalAlt(e.target.value)}
              placeholder="Descriptive alt text"
              className="w-full px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#181B25] border border-white/10 text-sm font-semibold text-white hover:border-[#4D8DFF]"
          >
            <LinkIcon className="w-4 h-4 text-[#4D8DFF]" />
            <span>Add URL to Library</span>
          </button>
        </form>
      </div>

      {message && (
        <div className="p-3.5 rounded-lg bg-[#181B25] border border-white/15 text-sm text-[#D1D5E2]">
          {message}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
            categoryFilter === 'all' ? 'bg-[#FF6B2C] text-white' : 'bg-[#11131B] text-[#A3A8B8]'
          }`}
        >
          All ({assets.length})
        </button>
        {MEDIA_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategoryFilter(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
              categoryFilter === c ? 'bg-[#FF6B2C] text-white' : 'bg-[#11131B] text-[#A3A8B8]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-44 rounded-xl bg-[#11131B] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleAssets.map((asset) => (
            <div
              key={asset.id}
              className="rounded-xl overflow-hidden bg-[#11131B] border border-white/[0.08] flex flex-col"
            >
              <div className="aspect-[16/10] bg-[#090A0F]">
                <SafeMediaImage
                  src={asset.url}
                  alt={asset.altText || asset.originalName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-white truncate">{asset.originalName}</p>
                  <p className="text-[11px] text-[#949AB0]">
                    {asset.category} ·{' '}
                    {asset.sizeBytes ? `${Math.round(asset.sizeBytes / 1024)} KB` : 'External'}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset)}
                    className="inline-flex items-center gap-1 text-xs text-[#4D8DFF] hover:text-white"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    aria-label={`Delete ${asset.originalName}`}
                    className="p-1.5 rounded text-[#949AB0] hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
