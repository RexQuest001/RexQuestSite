import { useEffect, useMemo, useState } from 'react';
import type { GameItem } from '../types/studio';
import { SeoHead } from '../components/SeoHead';
import { GameCard } from '../components/GameCard';

const STATUS_OPTIONS = [
  'All',
  'Concept',
  'Pre-production',
  'In Development',
  'Early Access',
  'Coming Soon',
  'Released',
  'On Hold',
];

export function GamesPage() {
  const [games, setGames] = useState<GameItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState('All');
  const [genreFilter, setGenreFilter] = useState('All');
  const [platformFilter, setPlatformFilter] = useState('All');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/games');
        if (!res.ok) throw new Error('Failed to load studio games.');
        const data = await res.json();
        if (active) setGames(data.games ?? []);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load games.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const allGenres = useMemo(() => {
    const set = new Set<string>();
    games.forEach((g) => (g.genres ?? []).forEach((x) => set.add(x)));
    return ['All', ...Array.from(set).sort()];
  }, [games]);

  const allPlatforms = useMemo(() => {
    const set = new Set<string>();
    games.forEach((g) => (g.platforms ?? []).forEach((x) => set.add(x)));
    return ['All', ...Array.from(set).sort()];
  }, [games]);

  const filteredGames = useMemo(() => {
    return games.filter((g) => {
      if (statusFilter !== 'All' && g.developmentStatus !== statusFilter) return false;
      if (genreFilter !== 'All' && !(g.genres ?? []).includes(genreFilter)) return false;
      if (platformFilter !== 'All' && !(g.platforms ?? []).includes(platformFilter)) return false;
      return true;
    });
  }, [games, statusFilter, genreFilter, platformFilter]);

  return (
    <>
      <SeoHead
        title="Our Games — RexQuest Studio"
        description="Browse original games in development, upcoming releases, and interactive experiments by RexQuest."
      />

      <section className="py-16 lg:py-20 border-b border-white/[0.08] bg-[#11131B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#FF6B2C]">Game Portfolio</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Our Games & Active Projects
          </h1>
          <p className="text-base sm:text-lg text-[#A3A8B8] max-w-2xl leading-relaxed">
            Every title at RexQuest is built around distinct world architecture and responsive core
            mechanics. Filter our portfolio by production stage, genre, or target platform.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Interactive Filter Controls */}
          <div className="p-5 rounded-xl bg-[#11131B] border border-white/[0.08] space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-medium text-[#949AB0]">Development Status</span>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      statusFilter === status
                        ? 'bg-[#FF6B2C] text-white'
                        : 'bg-[#181B25] text-[#A3A8B8] border border-white/[0.06] hover:text-white'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/[0.06]">
              <div className="space-y-2">
                <label htmlFor="genre-filter" className="block text-xs font-medium text-[#949AB0]">
                  Genre
                </label>
                <select
                  id="genre-filter"
                  value={genreFilter}
                  onChange={(e) => setGenreFilter(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#181B25] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF6B2C]"
                >
                  {allGenres.map((g) => (
                    <option key={g} value={g}>
                      {g === 'All' ? 'All Genres' : g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="platform-filter" className="block text-xs font-medium text-[#949AB0]">
                  Platform
                </label>
                <select
                  id="platform-filter"
                  value={platformFilter}
                  onChange={(e) => setPlatformFilter(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#181B25] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF6B2C]"
                >
                  {allPlatforms.map((p) => (
                    <option key={p} value={p}>
                      {p === 'All' ? 'All Platforms' : p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 rounded-xl bg-[#11131B] animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="p-8 rounded-xl bg-[#11131B] border border-red-500/30 text-red-200">
              {error}
            </div>
          ) : filteredGames.length === 0 ? (
            <div className="p-12 rounded-xl bg-[#11131B] border border-white/[0.08] text-center space-y-4">
              <p className="text-[#A3A8B8]">No games match your active filter combination.</p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('All');
                  setGenreFilter('All');
                  setPlatformFilter('All');
                }}
                className="px-4 py-2 rounded-lg bg-[#181B25] border border-white/10 text-sm font-semibold text-white hover:border-[#FF6B2C]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
