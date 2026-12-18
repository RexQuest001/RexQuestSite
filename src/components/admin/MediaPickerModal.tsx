import React, { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import type { MediaAsset } from '../../types/studio';
import { SafeMediaImage } from '../SafeMediaImage';

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
}

export function MediaPickerModal({ open, onClose, onSelect }: MediaPickerModalProps) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAssets = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await authFetch('/api/admin/media');
      if (!res.ok) throw new Error('Failed to load media assets.');
      const json = await res.json();
      setAssets(json.assets ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load media.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) loadAssets();
  }, [open]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      setError(null);
      const form = new FormData();
      form.append('file', file);
      form.append('category', 'general');
      form.append('altText', file.name.replace(/\.[^.]+$/, ''));
      const res = await authFetch('/api/admin/media/upload', {
        method: 'POST',
        body: form,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Upload failed.');
      await loadAssets();
      if (json.asset) onSelect(json.asset);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[85vh] flex flex-col rounded-xl bg-[#11131B] border border-white/15 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
          <h3 className="font-display text-lg font-semibold text-white">Select Media Asset</h3>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#FF6B2C] text-white text-xs font-semibold cursor-pointer hover:bg-[#ff7d45]">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                onChange={handleUpload}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close media picker"
              className="p-2 rounded-lg bg-[#181B25] text-[#A3A8B8] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-200">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="aspect-[16/10] rounded-lg bg-[#181B25] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {assets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => onSelect(asset)}
                  className="group text-left overflow-hidden rounded-lg bg-[#181B25] border border-white/10 hover:border-[#FF6B2C] transition-colors"
                >
                  <div className="aspect-[16/10] bg-[#090A0F] overflow-hidden">
                    <SafeMediaImage
                      src={asset.url}
                      alt={asset.altText || asset.originalName}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-medium text-white truncate">{asset.originalName}</p>
                    <p className="text-[11px] text-[#949AB0] truncate">{asset.category}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
