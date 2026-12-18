import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react';
import type { BlogPost, DevelopmentUpdate, GameFeature, GameItem, GameScreenshot } from '../types/studio';
import { SeoHead } from '../components/SeoHead';
import { SafeMediaImage } from '../components/SafeMediaImage';
import { VideoEmbed } from '../components/VideoEmbed';
import { RichTextRenderer } from '../components/RichTextRenderer';

interface GameDetailPayload {
  game: GameItem;
  screenshots: GameScreenshot[];
  features: GameFeature[];
  updates: DevelopmentUpdate[];
  articles: BlogPost[];
}

export function GameDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<GameDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<GameScreenshot | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/games/${encodeURIComponent(slug ?? '')}`);
        if (!res.ok) {
          throw new Error(res.status === 404 ? 'Project not found.' : 'Failed to load project.');
        }
        const json = await res.json();
        if (active) setData(json);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load project.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="h-[420px] rounded-2xl bg-[#11131B] animate-pulse" />
        <div className="h-40 rounded-xl bg-[#11131B] animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-white">{error || 'Game not found'}</h1>
        <Link
          to="/games"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#181B25] border border-white/10 text-sm font-semibold text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Games</span>
        </Link>
      </div>
    );
  }

  const { game, screenshots, features, updates, articles } = data;

  return (
    <>
      <SeoHead
        title={game.seoTitle || `${game.title} — RexQuest`}
        description={game.seoDescription || game.shortDescription}
        ogImage={game.bannerImageUrl || game.coverImageUrl}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'VideoGame',
          name: game.title,
          description: game.shortDescription,
          genre: game.genres,
          gamePlatform: game.platforms,
          author: { '@type': 'Organization', name: 'RexQuest' },
        }}
      />

      {/* Hero Artwork */}
      <section className="relative min-h-[56vh] flex items-end border-b border-white/[0.08] overflow-hidden">
        <div className="absolute inset-0">
          <SafeMediaImage
            src={game.bannerImageUrl || game.coverImageUrl}
            alt={`${game.title} banner artwork`}
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090A0F] via-[#090A0F]/65 to-[#090A0F]/30" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 pb-12 space-y-5">
          <Link
            to="/games"
            className="inline-flex items-center gap-1.5 text-sm text-[#D1D5E2] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Games</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-sm text-[#D1D5E2]">
            <span className="font-semibold text-[#FF6B2C]">{game.developmentStatus}</span>
            {(game.genres ?? []).length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>{game.genres.join(', ')}</span>
              </>
            )}
            {(game.platforms ?? []).length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>{game.platforms.join(', ')}</span>
              </>
            )}
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight">
            {game.title}
          </h1>

          <p className="text-base sm:text-lg text-[#D1D5E2] max-w-3xl leading-relaxed">
            {game.shortDescription}
          </p>

          {game.wishlistUrl && (
            <div className="pt-2">
              <a
                href={game.wishlistUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] transition-colors"
              >
                <span>Wishlist / Follow</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Main Content + Specs Sidebar */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-14">
            {/* Overview */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">Overview</h2>
              <RichTextRenderer content={game.fullDescription} />
            </div>

            {/* Trailer */}
            {game.trailerUrl && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-white">Trailer & Footage</h2>
                <VideoEmbed url={game.trailerUrl} title={`${game.title} trailer`} />
              </div>
            )}

            {/* Key Features */}
            {features.length > 0 && (
              <div className="space-y-6">
                <h2 className="font-display text-2xl font-bold text-white">Core Features</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {features.map((feat, idx) => (
                    <div
                      key={feat.id ?? idx}
                      className="p-6 rounded-xl bg-[#181B25] border border-white/[0.08] space-y-2"
                    >
                      <h3 className="font-display text-lg font-semibold text-white">
                        {feat.title}
                      </h3>
                      <p className="text-sm text-[#A3A8B8] leading-relaxed">{feat.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Gameplay Screenshots */}
            {screenshots.length > 0 && (
              <div className="space-y-6">
                <h2 className="font-display text-2xl font-bold text-white">
                  Screenshots & Artwork
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {screenshots.map((shot, idx) => (
                    <button
                      key={shot.id ?? idx}
                      type="button"
                      onClick={() => setLightbox(shot)}
                      className="group text-left overflow-hidden rounded-xl bg-[#181B25] border border-white/[0.08] hover:border-white/25 transition-colors"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-[#11131B]">
                        <SafeMediaImage
                          src={shot.imageUrl}
                          alt={shot.caption || `${game.title} screenshot ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                      {shot.caption && (
                        <p className="px-4 py-3 text-xs text-[#A3A8B8]">{shot.caption}</p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Development History */}
            {game.developmentHistory && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-white">Development History</h2>
                <RichTextRenderer content={game.developmentHistory} />
              </div>
            )}

            {/* Linked Development Updates */}
            {updates.length > 0 && (
              <div className="space-y-6 pt-4 border-t border-white/[0.08]">
                <h2 className="font-display text-2xl font-bold text-white">Development Updates</h2>
                <div className="space-y-4">
                  {updates.map((upd) => (
                    <Link
                      key={upd.id}
                      to={`/development?update=${upd.slug}`}
                      className="block p-5 rounded-xl bg-[#181B25] border border-white/[0.08] hover:border-white/20 transition-colors space-y-2"
                    >
                      <div className="flex items-center gap-2 text-xs text-[#949AB0]">
                        <span className="text-[#FF6B2C] font-medium">{upd.milestoneLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {new Date(upd.publishedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-white">{upd.title}</h3>
                      <p className="text-sm text-[#A3A8B8]">{upd.summary}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Related Articles */}
            {articles.length > 0 && (
              <div className="space-y-5 pt-4 border-t border-white/[0.08]">
                <h2 className="font-display text-2xl font-bold text-white">Related Articles</h2>
                <div className="space-y-3">
                  {articles.map((art) => (
                    <Link
                      key={art.id}
                      to={`/blog/${art.slug}`}
                      className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#11131B] border border-white/[0.08] hover:border-white/20 transition-colors"
                    >
                      <div>
                        <p className="text-xs text-[#4D8DFF]">{art.categoryName || 'Journal'}</p>
                        <h3 className="font-display text-base font-semibold text-white">
                          {art.title}
                        </h3>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#A3A8B8] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Specifications Rail */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-xl bg-[#11131B] border border-white/[0.08] overflow-hidden">
              <div className="aspect-[16/10] bg-[#181B25]">
                <SafeMediaImage
                  src={game.coverImageUrl}
                  alt={game.title}
                  fallbackTitle={game.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <dl className="p-6 divide-y divide-white/[0.06] text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#949AB0]">Status</dt>
                  <dd className="font-medium text-[#FF6B2C] text-right">{game.developmentStatus}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#949AB0]">Target Release</dt>
                  <dd className="font-mono-tabular text-white text-right">
                    {game.estimatedRelease || 'TBA'}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#949AB0]">Platforms</dt>
                  <dd className="text-white text-right">
                    {(game.platforms ?? []).join(', ') || 'TBA'}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#949AB0]">Genres</dt>
                  <dd className="text-white text-right">
                    {(game.genres ?? []).join(', ') || 'Original'}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#949AB0]">Game Modes</dt>
                  <dd className="text-white text-right">
                    {(game.gameModes ?? []).join(', ') || 'Single-player'}
                  </dd>
                </div>
                {game.progressPercent > 0 && (
                  <div className="pt-4 space-y-2">
                    <div className="flex justify-between text-xs">
                      <dt className="text-[#949AB0]">Production Progress</dt>
                      <dd className="font-mono-tabular text-white">{game.progressPercent}%</dd>
                    </div>
                    <div className="h-2 rounded-full bg-[#090A0F] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#4D8DFF]"
                        style={{ width: `${Math.min(100, Math.max(0, game.progressPercent))}%` }}
                      />
                    </div>
                  </div>
                )}
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-5xl w-full rounded-xl overflow-hidden bg-[#11131B] border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close screenshot preview"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-lg bg-black/70 text-white flex items-center justify-center hover:bg-[#FF6B2C] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightbox.imageUrl}
              alt={lightbox.caption || game.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[80vh] object-contain bg-black"
            />
            {lightbox.caption && (
              <div className="px-5 py-3.5 text-sm text-[#D1D5E2] border-t border-white/10">
                {lightbox.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
