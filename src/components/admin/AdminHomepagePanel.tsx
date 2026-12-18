import React, { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import { useStudio } from '../../lib/studioContext';
import type { HomepageSection, StudioSettings } from '../../types/studio';
import { MediaPickerModal } from './MediaPickerModal';

export function AdminHomepagePanel() {
  const { refreshBootstrap } = useStudio();
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [settings, setSettings] = useState<StudioSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [heroPickerOpen, setHeroPickerOpen] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [hRes, sRes] = await Promise.all([
        authFetch('/api/admin/homepage'),
        authFetch('/api/admin/settings'),
      ]);
      const hJson = await hRes.json();
      const sJson = await sRes.json();
      setSections(hJson.sections ?? []);
      setSettings(sJson.settings ?? null);
      setLoading(false);
    })();
  }, []);

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage(null);

      const hRes = await authFetch('/api/admin/homepage', {
        method: 'PUT',
        body: JSON.stringify({ sections }),
      });
      if (!hRes.ok) throw new Error('Failed to update homepage sections.');

      if (settings) {
        const sRes = await authFetch('/api/admin/settings', {
          method: 'PUT',
          body: JSON.stringify(settings),
        });
        if (!sRes.ok) throw new Error('Failed to update hero content.');
      }

      await refreshBootstrap();
      setMessage('Homepage layout and hero content updated.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return <div className="h-64 rounded-xl bg-[#11131B] animate-pulse" />;
  }

  return (
    <form onSubmit={handleSaveAll} className="space-y-8">
      {message && (
        <div className="p-3.5 rounded-lg bg-[#181B25] border border-white/15 text-sm text-[#D1D5E2]">
          {message}
        </div>
      )}

      {/* Hero Editor */}
      <div className="p-6 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Hero Banner & CTAs</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Hero Heading</label>
            <input
              value={settings.heroHeading}
              onChange={(e) => setSettings({ ...settings, heroHeading: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Hero Banner Image URL</label>
            <div className="flex gap-2">
              <input
                value={settings.heroBannerUrl}
                onChange={(e) => setSettings({ ...settings, heroBannerUrl: e.target.value })}
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
              <button
                type="button"
                onClick={() => setHeroPickerOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-[#181B25] border border-white/10 text-white"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#D1D5E2]">Hero Subheading</label>
          <textarea
            rows={2}
            value={settings.heroSubheading}
            onChange={(e) => setSettings({ ...settings, heroSubheading: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Primary CTA Label</label>
            <input
              value={settings.heroPrimaryCtaLabel}
              onChange={(e) => setSettings({ ...settings, heroPrimaryCtaLabel: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Primary CTA Link</label>
            <input
              value={settings.heroPrimaryCtaUrl}
              onChange={(e) => setSettings({ ...settings, heroPrimaryCtaUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Secondary CTA Label</label>
            <input
              value={settings.heroSecondaryCtaLabel}
              onChange={(e) => setSettings({ ...settings, heroSecondaryCtaLabel: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Secondary CTA Link</label>
            <input
              value={settings.heroSecondaryCtaUrl}
              onChange={(e) => setSettings({ ...settings, heroSecondaryCtaUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>
        </div>
      </div>

      {/* Homepage Sections */}
      <div className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Homepage Sections</h3>
        {sections.map((sec, idx) => (
          <div
            key={sec.id}
            className="p-5 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-4"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono-tabular text-xs text-[#FF6B2C]">{sec.sectionKey}</span>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={sec.isVisible}
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...sec, isVisible: e.target.checked };
                    setSections(next);
                  }}
                  className="accent-[#FF6B2C] w-4 h-4"
                />
                <span>Visible on Homepage</span>
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={sec.title}
                onChange={(e) => {
                  const next = [...sections];
                  next[idx] = { ...sec, title: e.target.value };
                  setSections(next);
                }}
                placeholder="Section title"
                className="px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
              <input
                value={sec.subtitle}
                onChange={(e) => {
                  const next = [...sections];
                  next[idx] = { ...sec, subtitle: e.target.value };
                  setSections(next);
                }}
                placeholder="Section subtitle"
                className="px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <textarea
              rows={2}
              value={sec.description}
              onChange={(e) => {
                const next = [...sections];
                next[idx] = { ...sec, description: e.target.value };
                setSections(next);
              }}
              placeholder="Section description"
              className="w-full px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Save Homepage Configuration'}
      </button>

      <MediaPickerModal
        open={heroPickerOpen}
        onClose={() => setHeroPickerOpen(false)}
        onSelect={(asset) => {
          setSettings({ ...settings, heroBannerUrl: asset.url });
          setHeroPickerOpen(false);
        }}
      />
    </form>
  );
}
