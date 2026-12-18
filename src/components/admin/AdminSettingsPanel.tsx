import React, { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import { useStudio } from '../../lib/studioContext';
import type { StudioSettings, UserProfile } from '../../types/studio';
import { MediaPickerModal } from './MediaPickerModal';

export function AdminSettingsPanel() {
  const { refreshBootstrap, profile: currentProfile } = useStudio();
  const [settings, setSettings] = useState<StudioSettings | null>(null);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [logoPickerOpen, setLogoPickerOpen] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [sRes, pRes] = await Promise.all([
        authFetch('/api/admin/settings'),
        authFetch('/api/admin/profiles'),
      ]);
      const sJson = await sRes.json();
      const pJson = await pRes.json();
      setSettings(sJson.settings ?? null);
      setProfiles(pJson.profiles ?? []);
      setLoading(false);
    })();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      setSaving(true);
      setMessage(null);
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save settings.');
      setSettings(json.settings);
      await refreshBootstrap();
      setMessage('Studio settings saved.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (id: string, role: 'admin' | 'user') => {
    const res = await authFetch(`/api/admin/profiles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, role } : p)));
    }
  };

  if (loading || !settings) {
    return <div className="h-64 rounded-xl bg-[#11131B] animate-pulse" />;
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="space-y-6">
        {message && (
          <div className="p-3.5 rounded-lg bg-[#181B25] border border-white/15 text-sm text-[#D1D5E2]">
            {message}
          </div>
        )}

        <div className="p-6 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-5">
          <h3 className="font-display text-lg font-semibold text-white">Brand & Identity</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Studio Name</label>
              <input
                value={settings.studioName}
                onChange={(e) => setSettings({ ...settings, studioName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Logo URL (optional)</label>
              <div className="flex gap-2">
                <input
                  value={settings.logoUrl ?? ''}
                  onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                  className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => setLogoPickerOpen(true)}
                  className="px-3.5 py-2 rounded-lg bg-[#181B25] border border-white/10 text-white"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Studio Tagline</label>
            <input
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#D1D5E2]">Contact Email</label>
            <input
              type="email"
              value={settings.contactEmail}
              onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(['twitter', 'youtube', 'discord', 'github', 'bluesky', 'itch'] as const).map(
              (network) => (
                <div key={network} className="space-y-1.5">
                  <label className="text-xs font-medium text-[#D1D5E2] capitalize">
                    {network === 'twitter' ? 'X / Twitter URL' : `${network} URL`}
                  </label>
                  <input
                    value={settings.socialLinks?.[network] ?? ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        socialLinks: { ...settings.socialLinks, [network]: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-xs text-white"
                  />
                </div>
              ),
            )}
          </div>
        </div>

        {/* About RexQuest Copy */}
        <div className="p-6 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-4">
          <h3 className="font-display text-lg font-semibold text-white">About RexQuest Content</h3>
          {(
            [
              ['aboutShortIntro', 'Homepage Short Studio Intro'],
              ['whoWeAre', '01. Who We Are'],
              ['ourVision', '02. Our Vision'],
              ['ourMission', '03. Our Mission'],
              ['creativePhilosophy', '04. Creative Philosophy'],
              ['whatWeCreate', '05. What We Create'],
              ['developmentApproach', '06. Development Approach'],
              ['futureGoals', '07. Future Goals'],
            ] as const
          ).map(([field, label]) => (
            <div key={field} className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">{label}</label>
              <textarea
                rows={3}
                value={settings[field]}
                onChange={(e) => setSettings({ ...settings, [field]: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
          ))}
        </div>

        {/* Footer & SEO Defaults */}
        <div className="p-6 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-4">
          <h3 className="font-display text-lg font-semibold text-white">Footer & SEO Defaults</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Footer Description</label>
              <input
                value={settings.footerDescription}
                onChange={(e) => setSettings({ ...settings, footerDescription: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Copyright Notice</label>
              <input
                value={settings.copyrightText}
                onChange={(e) => setSettings({ ...settings, copyrightText: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Default SEO Title</label>
              <input
                value={settings.seoDefaultTitle}
                onChange={(e) => setSettings({ ...settings, seoDefaultTitle: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#D1D5E2]">Default SEO Description</label>
              <input
                value={settings.seoDefaultDescription}
                onChange={(e) =>
                  setSettings({ ...settings, seoDefaultDescription: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-white"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Studio Settings'}
        </button>
      </form>

      {/* Admin Access / Profiles Table */}
      <div className="p-6 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Authorized Accounts</h3>
        <div className="divide-y divide-white/[0.06]">
          {profiles.map((p) => (
            <div key={p.id} className="py-3 flex items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-medium text-white">{p.displayName || p.email}</p>
                <p className="text-xs text-[#949AB0]">{p.email}</p>
              </div>
              <select
                value={p.role}
                disabled={p.id === currentProfile?.id}
                onChange={(e) => handleRoleChange(p.id, e.target.value as 'admin' | 'user')}
                className="px-3 py-1.5 rounded-lg bg-[#181B25] border border-white/10 text-xs text-white disabled:opacity-50"
              >
                <option value="admin">Admin</option>
                <option value="user">Viewer</option>
              </select>
            </div>
          ))}
        </div>
      </div>

      <MediaPickerModal
        open={logoPickerOpen}
        onClose={() => setLogoPickerOpen(false)}
        onSelect={(asset) => {
          setSettings({ ...settings, logoUrl: asset.url });
          setLogoPickerOpen(false);
        }}
      />
    </div>
  );
}
