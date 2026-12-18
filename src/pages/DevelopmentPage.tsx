import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { DevelopmentUpdate } from '../types/studio';
import { SeoHead } from '../components/SeoHead';
import { SafeMediaImage } from '../components/SafeMediaImage';
import { RichTextRenderer } from '../components/RichTextRenderer';
import { VideoEmbed } from '../components/VideoEmbed';

interface ActiveProjectSummary {
  id: string;
  title: string;
  slug: string;
  developmentStatus: string;
  progressPercent: number;
  coverImageUrl: string;
  estimatedRelease: string | null;
}

export function DevelopmentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [updates, setUpdates] = useState<DevelopmentUpdate[]>([]);
  const [activeGames, setActiveGames] = useState<ActiveProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGameId, setSelectedGameId] = useState('All');
  const [selectedTag, setSelectedTag] = useState('All');

  const focusedSlug = searchParams.get('update');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/updates');
        if (!res.ok) throw new Error('Failed to load development updates.');
        const json = await res.json();
        if (active) {
          setUpdates(json.updates ?? []);
          setActiveGames(json.activeGames ?? []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const allTags = useMemo(() => {
    const s = new Set<string>();
    updates.forEach((u) => (u.tags ?? []).forEach((t) => s.add(t)));
    return ['All', ...Array.from(s).sort()];
  }, [updates]);

  const filteredUpdates = useMemo(() => {
    return updates.filter((u) => {
      if (selectedGameId !== 'All' && u.gameId !== selectedGameId) return false;
      if (selectedTag !== 'All' && !(u.tags ?? []).includes(selectedTag)) return false;
      return true;
    });
  }, [updates, selectedGameId, selectedTag]);

  const focusedUpdate = useMemo(() => {
    if (!focusedSlug) return null;
    return updates.find((u) => u.slug === focusedSlug) ?? null;
  }, [updates, focusedSlug]);

  return (
    <>
      <SeoHead
        title="Development & Devlogs — RexQuest Studio"
        description="Follow active game production milestones, character rigging studies, greybox level passes, and technical prototypes at RexQuest."
      />

      <section className="py-16 lg:py-20 border-b border-white/[0.08] bg-[#11131B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#FF6B2C]">Behind the Scenes</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Inside Active Development
          </h1>
          <p className="text-base sm:text-lg text-[#A3A8B8] max-w-2xl leading-relaxed">
            Real production milestones, environment greybox tests, character topology breakdowns,
            and gameplay experiments across RexQuest’s active builds.
          </p>
        </div>
      </section>

      {/* Active Projects Milestone Strip */}
      {activeGames.length > 0 && (
        <section className="py-12 border-b border-white/[0.08] bg-[#090A0F]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <h2 className="font-display text-2xl font-bold text-white">Active Production Slate</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {activeGames.map((game) => (
                <Link
                  key={game.id}
                  to={`/games/${game.slug}`}
                  className="p-5 rounded-xl bg-[#181B25] border border-white/[0.08] hover:border-white/20 transition-colors space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#FF6B2C]">{game.developmentStatus}</span>
                    <span className="font-mono-tabular text-[#A3A8B8]">
                      {game.estimatedRelease || 'TBA'}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">{game.title}</h3>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-[#949AB0]">
                      <span>Milestone Progress</span>
                      <span className="font-mono-tabular text-white">{game.progressPercent}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#090A0F] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#4D8DFF]"
                        style={{ width: `${Math.min(100, Math.max(0, game.progressPercent))}%` }}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Devlogs Feed */}
      <section className="py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Filters */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedGameId('All')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  selectedGameId === 'All'
                    ? 'bg-[#FF6B2C] text-white'
                    : 'bg-[#181B25] text-[#A3A8B8] hover:text-white'
                }`}
              >
                All Projects
              </button>
              {activeGames.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGameId(g.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    selectedGameId === g.id
                      ? 'bg-[#FF6B2C] text-white'
                      : 'bg-[#181B25] text-[#A3A8B8] hover:text-white'
                  }`}
                >
                  {g.title}
                </button>
              ))}
            </div>

            {allTags.length > 1 && (
              <div className="flex items-center gap-2">
                <label htmlFor="devlog-tag-select" className="text-xs text-[#949AB0]">
                  Topic:
                </label>
                <select
                  id="devlog-tag-select"
                  value={selectedTag}
                  onChange={(e) => setSelectedTag(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#181B25] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
                >
                  {allTags.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {focusedUpdate && (
            <article className="rounded-2xl bg-[#11131B] border border-[#FF6B2C]/40 overflow-hidden">
              {focusedUpdate.featuredImageUrl && (
                <div className="aspect-[21/9] bg-[#181B25] overflow-hidden">
                  <SafeMediaImage
                    src={focusedUpdate.featuredImageUrl}
                    alt={focusedUpdate.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 sm:p-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#949AB0]">
                    <span className="text-[#FF6B2C] font-semibold">
                      {focusedUpdate.milestoneLabel}
                    </span>
                    {focusedUpdate.gameTitle && (
                      <>
                        <span aria-hidden="true">·</span>
                        <Link
                          to={`/games/${focusedUpdate.gameSlug}`}
                          className="text-white hover:text-[#4D8DFF]"
                        >
                          {focusedUpdate.gameTitle}
                        </Link>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {new Date(focusedUpdate.publishedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSearchParams({})}
                    className="text-xs font-semibold text-[#A3A8B8] hover:text-white"
                  >
                    Close Log View
                  </button>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  {focusedUpdate.title}
                </h2>
                <p className="text-base text-[#D1D5E2] leading-relaxed">{focusedUpdate.summary}</p>

                {focusedUpdate.videoEmbedUrl && (
                  <VideoEmbed url={focusedUpdate.videoEmbedUrl} title={focusedUpdate.title} />
                )}

                <RichTextRenderer content={focusedUpdate.content} />

                {(focusedUpdate.additionalImages ?? []).length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                    {focusedUpdate.additionalImages.map((img, i) => (
                      <div
                        key={i}
                        className="aspect-[16/10] rounded-xl overflow-hidden border border-white/10"
                      >
                        <SafeMediaImage
                          src={img}
                          alt={`${focusedUpdate.title} image ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {(focusedUpdate.tags ?? []).length > 0 && (
                  <p className="text-xs text-[#949AB0] pt-4 border-t border-white/[0.08]">
                    Topics: {focusedUpdate.tags.join(' · ')}
                  </p>
                )}
              </div>
            </article>
          )}

          {loading ? (
            <div className="space-y-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-56 rounded-xl bg-[#11131B] animate-pulse" />
              ))}
            </div>
          ) : filteredUpdates.length === 0 ? (
            <div className="p-12 rounded-xl bg-[#11131B] border border-white/[0.08] text-center text-[#A3A8B8]">
              No development updates found for this filter.
            </div>
          ) : (
            <div className="space-y-8">
              {filteredUpdates.map((upd) => (
                <article
                  key={upd.id}
                  className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-xl bg-[#181B25] border border-white/[0.08] hover:border-white/20 transition-colors"
                >
                  <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-full bg-[#11131B] overflow-hidden">
                    <SafeMediaImage
                      src={upd.featuredImageUrl}
                      alt={upd.title}
                      fallbackTitle={upd.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#949AB0]">
                        <span className="font-semibold text-[#FF6B2C]">{upd.milestoneLabel}</span>
                        {upd.gameTitle && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#D1D5E2]">{upd.gameTitle}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {new Date(upd.publishedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <h2 className="font-display text-2xl font-bold text-white">{upd.title}</h2>
                      <p className="text-sm sm:text-base text-[#A3A8B8] leading-relaxed">
                        {upd.summary}
                      </p>
                      {(upd.tags ?? []).length > 0 && (
                        <p className="text-xs text-[#949AB0] pt-1">
                          {upd.tags.join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/[0.06]">
                      <button
                        type="button"
                        onClick={() => {
                          setSearchParams({ update: upd.slug });
                          window.scrollTo({ top: 320, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#4D8DFF] hover:text-white transition-colors"
                      >
                        <span>Read Full Devlog</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      {upd.gameSlug && (
                        <Link
                          to={`/games/${upd.gameSlug}`}
                          className="text-xs font-medium text-[#A3A8B8] hover:text-white"
                        >
                          View Project: {upd.gameTitle}
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
