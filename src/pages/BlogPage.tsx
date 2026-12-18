import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import type { BlogCategory, BlogPost } from '../types/studio';
import { SeoHead } from '../components/SeoHead';
import { SafeMediaImage } from '../components/SafeMediaImage';

export function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/blog');
        if (!res.ok) throw new Error('Failed to load journal articles.');
        const json = await res.json();
        if (active) {
          setPosts(json.posts ?? []);
          setCategories(json.categories ?? []);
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

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (activeCategory !== 'all' && p.categorySlug !== activeCategory) return false;
      if (q) {
        const text = `${p.title} ${p.excerpt} ${p.categoryName ?? ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [posts, activeCategory, searchQuery]);

  return (
    <>
      <SeoHead
        title="Studio Journal & Articles — RexQuest"
        description="Read development diaries, 3D modelling breakdowns, game design essays, and technical tutorials from RexQuest."
      />

      <section className="py-16 lg:py-20 border-b border-white/[0.08] bg-[#11131B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <p className="text-sm font-medium text-[#4D8DFF]">Studio Journal</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
              Articles, Diaries & Insights
            </h1>
            <p className="text-base sm:text-lg text-[#A3A8B8] leading-relaxed">
              Engineering notes, 3D art pipelines, combat design essays, and announcements from
              the RexQuest team.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#949AB0] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search articles"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#181B25] border border-white/10 text-sm text-white placeholder:text-[#949AB0] focus:outline-none focus:border-[#4D8DFF]"
            />
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                activeCategory === 'all'
                  ? 'bg-[#4D8DFF] text-white'
                  : 'bg-[#181B25] text-[#A3A8B8] hover:text-white'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  activeCategory === cat.slug
                    ? 'bg-[#4D8DFF] text-white'
                    : 'bg-[#181B25] text-[#A3A8B8] hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 rounded-xl bg-[#11131B] animate-pulse" />
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="p-12 rounded-xl bg-[#11131B] border border-white/[0.08] text-center space-y-3">
              <p className="text-[#A3A8B8]">No published articles match your search or category.</p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-lg bg-[#181B25] border border-white/10 text-sm text-white"
              >
                Show All Articles
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col overflow-hidden rounded-xl bg-[#181B25] border border-white/[0.08] hover:border-white/20 transition-colors"
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className="block aspect-[16/10] overflow-hidden bg-[#11131B]"
                  >
                    <SafeMediaImage
                      src={post.featuredImageUrl}
                      alt={post.title}
                      fallbackTitle={post.title}
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                    />
                  </Link>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#949AB0]">
                        <span className="font-medium text-[#4D8DFF]">
                          {post.categoryName || 'Journal'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {post.publishedAt
                            ? new Date(post.publishedAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : ''}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readingTimeMinutes} min read</span>
                      </div>
                      <h2 className="font-display text-xl font-semibold text-white leading-snug">
                        <Link
                          to={`/blog/${post.slug}`}
                          className="hover:text-[#FF6B2C] transition-colors"
                        >
                          {post.title}
                        </Link>
                      </h2>
                      <p className="text-sm text-[#A3A8B8] leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-xs">
                      <span className="text-[#949AB0]">{post.authorName}</span>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#FF6B2C] transition-colors"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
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
