import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { GameItem } from '../types/studio';
import { SafeMediaImage } from './SafeMediaImage';

interface GameCardProps {
  game: GameItem;
  featured?: boolean;
}

export function GameCard({ game, featured = false }: GameCardProps) {
  const genresText = (game.genres ?? []).slice(0, 2).join(', ');
  const platformsText = (game.platforms ?? []).join(', ');

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-[#181B25] border border-white/[0.08] hover:border-white/20 transition-colors duration-200">
      <Link to={`/games/${game.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-[#11131B]">
        <SafeMediaImage
          src={game.coverImageUrl || game.bannerImageUrl}
          alt={`${game.title} promotional artwork`}
          fallbackTitle={game.title}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#181B25] via-transparent to-transparent opacity-80" />
      </Link>

      <div className={`flex-1 flex flex-col justify-between ${featured ? 'p-6 sm:p-7' : 'p-6'} gap-5`}>
        <div className="space-y-2.5">
          {/* Clean unboxed metadata per Zero-Pill Discipline */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A3A8B8]">
            <span className="font-medium text-[#FF6B2C]">{game.developmentStatus}</span>
            {genresText ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{genresText}</span>
              </>
            ) : null}
            {platformsText ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{platformsText}</span>
              </>
            ) : null}
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-semibold text-white tracking-tight">
            <Link
              to={`/games/${game.slug}`}
              className="hover:text-[#FF6B2C] transition-colors duration-150"
            >
              {game.title}
            </Link>
          </h3>

          <p className="text-sm text-[#A3A8B8] leading-relaxed line-clamp-3">
            {game.shortDescription}
          </p>
        </div>

        <div className="space-y-4 pt-2 border-t border-white/[0.06]">
          {game.progressPercent > 0 && game.developmentStatus !== 'Released' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#A3A8B8]">
                <span>Production Progress</span>
                <span className="font-mono-tabular text-white">{game.progressPercent}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#090A0F] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#4D8DFF] transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, game.progressPercent))}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-mono-tabular text-[#949AB0]">
              {game.estimatedRelease || 'TBA'}
            </span>
            <Link
              to={`/games/${game.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#FF6B2C] transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Project</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
