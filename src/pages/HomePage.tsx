import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStudio } from '../lib/studioContext';
import { SeoHead } from '../components/SeoHead';
import { SafeMediaImage } from '../components/SafeMediaImage';
import { GameCard } from '../components/GameCard';

function formatShortDate(iso?: string | null) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function HomePage() {
  const { bootstrap, loading, error } = useStudio();
  const { settings, sections, featuredGames, latestUpdates, latestPosts } = bootstrap;
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  const sectionMap = Object.fromEntries(sections.map((s) => [s.sectionKey, s]));
  const isSectionVisible = (key: string) => sectionMap[key]?.isVisible !== false;

  const activeSpotlight =
    featuredGames.length > 0 ? featuredGames[spotlightIndex % featuredGames.length] : null;

  const highlights = sectionMap['studio_highlights']?.config?.highlights ?? [];

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        <div className="h-[460px] rounded-2xl bg-[#11131B] animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 rounded-xl bg-[#11131B] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error && !settings) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">Unable to load studio content</h1>
        <p className="text-[#A3A8B8]">{error}</p>
      </div>
    );
  }

  const seoTitle = settings?.seoDefaultTitle || 'RexQuest — Independent Game Development Studio';
  const seoDescription =
    settings?.seoDefaultDescription ||
    'Explore original games in development, behind-the-scenes devlogs, and engineering insights from RexQuest.';

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        ogImage={settings?.heroBannerUrl}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: settings?.studioName || 'RexQuest',
          description: seoDescription,
          url: window.location.origin,
          email: settings?.contactEmail,
        }}
      />

      {/* 1. CINEMATIC HERO SECTION */}
      {isSectionVisible('hero') && (
        <section className="relative min-h-[76vh] flex items-end overflow-hidden border-b border-white/[0.08]">
          <div className="absolute inset-0">
            <SafeMediaImage
              src={settings?.heroBannerUrl}
              alt="RexQuest studio world concept artwork"
              loading="eager"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090A0F] via-[#090A0F]/70 to-[#090A0F]/35" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#090A0F]/95 via-[#090A0F]/55 to-transparent" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-14 lg:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 space-y-6"
              >
                <p className="text-sm font-medium text-[#FF6B2C]">
                  {settings?.studioName || 'RexQuest'} · Independent Game Development Studio
                </p>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.08]">
                  {settings?.heroHeading || 'Words to lose yourself in'}
                </h1>

                <p className="text-base sm:text-lg text-[#D1D5E2] leading-relaxed max-w-2xl">
                  {settings?.heroSubheading ||
                    settings?.tagline ||
                    'Crafting original worlds, tactile mechanics, and focused interactive experiences.'}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to={settings?.heroPrimaryCtaUrl || '/games'}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FF6B2C] text-white font-semibold text-sm hover:bg-[#ff7d45] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{settings?.heroPrimaryCtaLabel || 'Explore Our Games'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={settings?.heroSecondaryCtaUrl || '/about'}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#181B25]/90 text-white border border-white/15 font-semibold text-sm hover:border-white/35 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{settings?.heroSecondaryCtaLabel || 'About RexQuest'}</span>
                  </Link>
                </div>
              </motion.div>

              {/* Featured Game Development Banner / Switcher */}
              {activeSpotlight && (
                <div className="lg:col-span-5">
                  <div className="overflow-hidden rounded-xl bg-[#11131B]/95 border border-white/12 backdrop-blur-md">
                    <div className="relative aspect-[16/9] overflow-hidden bg-[#181B25]">
                      <SafeMediaImage
                        src={activeSpotlight.bannerImageUrl || activeSpotlight.coverImageUrl}
                        alt={activeSpotlight.title}
                        fallbackTitle={activeSpotlight.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#11131B] via-transparent to-transparent" />
                    </div>
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-medium text-[#FF6B2C]">
                          Featured in Production · {activeSpotlight.developmentStatus}
                        </span>
                        {featuredGames.length > 1 && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label="Previous featured project"
                              onClick={() =>
                                setSpotlightIndex(
                                  (i) => (i - 1 + featuredGames.length) % featuredGames.length,
                                )
                              }
                              className="w-8 h-8 rounded-md bg-[#181B25] border border-white/10 flex items-center justify-center text-[#A3A8B8] hover:text-white"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="Next featured project"
                              onClick={() =>
                                setSpotlightIndex((i) => (i + 1) % featuredGames.length)
                              }
                              className="w-8 h-8 rounded-md bg-[#181B25] border border-white/10 flex items-center justify-center text-[#A3A8B8] hover:text-white"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex items-baseline justify-between gap-3">
                        <h2 className="font-display text-xl font-semibold text-white">
                          {activeSpotlight.title}
                        </h2>
                        <span className="text-xs font-mono-tabular text-[#A3A8B8]">
                          {(activeSpotlight.platforms ?? []).join(' / ')}
                        </span>
                      </div>

                      <p className="text-sm text-[#A3A8B8] line-clamp-2 leading-relaxed">
                        {activeSpotlight.shortDescription}
                      </p>

                      <div className="pt-1 flex items-center justify-between gap-4">
                        <span className="text-xs text-[#949AB0]">
                          {(activeSpotlight.genres ?? []).join(' · ')}
                        </span>
                        <Link
                          to={`/games/${activeSpotlight.slug}`}
                          className="text-sm font-semibold text-[#4D8DFF] hover:text-white transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <span>View Project</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 2. FEATURED GAMES IN DEVELOPMENT */}
      {isSectionVisible('featured_games') && (
        <section className="py-20 lg:py-24 bg-[#090A0F]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-sm font-medium text-[#FF6B2C]">
                  {sectionMap['featured_games']?.subtitle || 'Active Slate'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                  {sectionMap['featured_games']?.title || 'Games in Production'}
                </h2>
                <p className="text-base text-[#A3A8B8] leading-relaxed">
                  {sectionMap['featured_games']?.description ||
                    'Original worlds currently being designed, prototyped, and built inside RexQuest.'}
                </p>
              </div>
              <Link
                to="/games"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#FF6B2C] transition-colors whitespace-nowrap shrink-0"
              >
                <span>All Studio Projects</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {featuredGames.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredGames.map((game) => (
                  <GameCard key={game.id} game={game} featured />
                ))}
              </div>
            ) : (
              <div className="p-10 rounded-xl bg-[#11131B] border border-white/[0.08] text-center text-[#A3A8B8]">
                No featured games published yet. Publish games in the Studio CMS to display them here.
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. ABOUT THE STUDIO */}
      {isSectionVisible('about_studio') && (
        <section className="py-20 bg-[#11131B] border-y border-white/[0.08]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              <div className="lg:col-span-5 space-y-3">
                <p className="text-sm font-medium text-[#4D8DFF]">
                  {sectionMap['about_studio']?.subtitle || 'The Studio'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                  {sectionMap['about_studio']?.title || 'Built Around Craft & Curiosity'}
                </h2>
              </div>
              <div className="lg:col-span-7 space-y-6">
                <p className="text-base sm:text-lg text-[#D1D5E2] leading-relaxed">
                  {settings?.aboutShortIntro}
                </p>
                <p className="text-base text-[#A3A8B8] leading-relaxed">
                  {settings?.creativePhilosophy}
                </p>
                <div>
                  <Link
                    to={sectionMap['about_studio']?.config?.ctaUrl || '/about'}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#181B25] border border-white/10 text-sm font-semibold text-white hover:border-[#FF6B2C] transition-colors"
                  >
                    <span>{sectionMap['about_studio']?.config?.ctaLabel || 'About RexQuest'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. LATEST STUDIO UPDATES (DEVLOGS) */}
      {isSectionVisible('latest_updates') && (
        <section className="py-20 lg:py-24 bg-[#090A0F]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-sm font-medium text-[#FF6B2C]">
                  {sectionMap['latest_updates']?.subtitle || 'Inside Production'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                  {sectionMap['latest_updates']?.title || 'Latest Development Updates'}
                </h2>
                <p className="text-base text-[#A3A8B8]">
                  {sectionMap['latest_updates']?.description}
                </p>
              </div>
              <Link
                to="/development"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#FF6B2C] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View Development Logs</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {latestUpdates.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {latestUpdates.slice(0, 3).map((update) => (
                  <article
                    key={update.id}
                    className="flex flex-col overflow-hidden rounded-xl bg-[#181B25] border border-white/[0.08] hover:border-white/20 transition-colors"
                  >
                    <Link
                      to={`/development?update=${update.slug}`}
                      className="block aspect-[4/3] overflow-hidden bg-[#11131B]"
                    >
                      <SafeMediaImage
                        src={update.featuredImageUrl}
                        alt={update.title}
                        fallbackTitle={update.title}
                        className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                      />
                    </Link>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#949AB0]">
                          <span className="text-[#FF6B2C] font-medium">{update.milestoneLabel}</span>
                          {update.gameTitle && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#D1D5E2]">{update.gameTitle}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{formatShortDate(update.publishedAt)}</span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-white leading-snug">
                          <Link
                            to={`/development?update=${update.slug}`}
                            className="hover:text-[#FF6B2C] transition-colors"
                          >
                            {update.title}
                          </Link>
                        </h3>
                        <p className="text-sm text-[#A3A8B8] leading-relaxed line-clamp-3">
                          {update.summary}
                        </p>
                      </div>
                      <Link
                        to={`/development?update=${update.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4D8DFF] hover:text-white transition-colors"
                      >
                        <span>Read Devlog</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="p-8 rounded-xl bg-[#11131B] border border-white/[0.08] text-center text-[#A3A8B8]">
                No development updates published yet.
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. STUDIO HIGHLIGHTS / DISCIPLINES */}
      {isSectionVisible('studio_highlights') && highlights.length > 0 && (
        <section className="py-20 bg-[#11131B] border-y border-white/[0.08]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-medium text-[#4D8DFF]">
                {sectionMap['studio_highlights']?.subtitle || 'What We Build'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                {sectionMap['studio_highlights']?.title || 'Core Studio Disciplines'}
              </h2>
              <p className="text-base text-[#A3A8B8]">
                {sectionMap['studio_highlights']?.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {highlights.map((item, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-xl bg-[#181B25] border border-white/[0.08] flex flex-col"
                >
                  {item.imageUrl ? (
                    <div className="aspect-[16/9] overflow-hidden bg-[#090A0F]">
                      <SafeMediaImage
                        src={item.imageUrl}
                        alt={item.title}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="p-6 space-y-2 flex-1">
                    <p className="text-xs font-medium text-[#FF6B2C]">{item.discipline}</p>
                    <h3 className="font-display text-lg font-semibold text-white">{item.title}</h3>
                    <p className="text-sm text-[#A3A8B8] leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. LATEST ARTICLES (SECONDARY EDITORIAL STRIP) */}
      {isSectionVisible('latest_articles') && (
        <section className="py-20 bg-[#090A0F]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-sm font-medium text-[#949AB0]">
                  {sectionMap['latest_articles']?.subtitle || 'Editorial & Notes'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {sectionMap['latest_articles']?.title || 'From the Studio Journal'}
                </h2>
                <p className="text-sm sm:text-base text-[#A3A8B8]">
                  {sectionMap['latest_articles']?.description}
                </p>
              </div>
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#A3A8B8] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <span>Browse All Articles</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {latestPosts.length > 0 ? (
              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {latestPosts.slice(0, 3).map((post) => (
                  <article
                    key={post.id}
                    className="py-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
                  >
                    <div className="md:col-span-3 text-xs text-[#949AB0] space-y-1">
                      <p className="text-[#4D8DFF] font-medium">
                        {post.categoryName || 'Journal'}
                      </p>
                      <p className="font-mono-tabular">
                        {formatShortDate(post.publishedAt)} · {post.readingTimeMinutes} min read
                      </p>
                    </div>
                    <div className="md:col-span-7 space-y-1.5">
                      <h3 className="font-display text-xl font-semibold text-white">
                        <Link
                          to={`/blog/${post.slug}`}
                          className="hover:text-[#FF6B2C] transition-colors"
                        >
                          {post.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-[#A3A8B8] line-clamp-2">{post.excerpt}</p>
                    </div>
                    <div className="md:col-span-2 flex md:justify-end">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#FF6B2C] transition-colors"
                      >
                        <span>Read</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#949AB0]">No journal articles published yet.</p>
            )}
          </div>
        </section>
      )}
    </>
  );
}
