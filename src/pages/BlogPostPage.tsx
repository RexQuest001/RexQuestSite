import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Share2 } from 'lucide-react';
import type { BlogPost, BlogTag } from '../types/studio';
import { SeoHead } from '../components/SeoHead';
import { SafeMediaImage } from '../components/SafeMediaImage';
import { RichTextRenderer } from '../components/RichTextRenderer';
import { VideoEmbed } from '../components/VideoEmbed';

interface BlogDetailResponse {
  post: BlogPost;
  previousPost: { title: string; slug: string } | null;
  nextPost: { title: string; slug: string } | null;
  relatedPosts: BlogPost[];
}

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<BlogDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/blog/${encodeURIComponent(slug ?? '')}`);
        if (!res.ok) throw new Error('Article not found.');
        const json = await res.json();
        if (active) setData(json);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load article.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: data?.post.title, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-6">
        <div className="h-12 w-3/4 rounded-lg bg-[#11131B] animate-pulse" />
        <div className="h-80 rounded-xl bg-[#11131B] animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-white">{error || 'Article not found'}</h1>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#181B25] border border-white/10 text-sm text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Journal</span>
        </Link>
      </div>
    );
  }

  const { post, previousPost, nextPost, relatedPosts } = data;
  const tagList = (post.tags ?? []).map((t) => (typeof t === 'string' ? t : (t as BlogTag).name));

  return (
    <>
      <SeoHead
        title={post.seoTitle || `${post.title} — RexQuest Journal`}
        description={post.seoDescription || post.excerpt}
        ogImage={post.featuredImageUrl}
        type="article"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          author: { '@type': 'Person', name: post.authorName },
          datePublished: post.publishedAt,
          publisher: { '@type': 'Organization', name: 'RexQuest' },
        }}
      />

      <article className="py-12 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm text-[#A3A8B8] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Journal</span>
          </Link>

          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#949AB0]">
              <span className="font-semibold text-[#4D8DFF]">
                {post.categoryName || 'Journal'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{post.authorName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {post.publishedAt
                  ? new Date(post.publishedAt).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span>{post.readingTimeMinutes} min read</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.12]">
              {post.title}
            </h1>

            <p className="text-lg text-[#D1D5E2] leading-relaxed">{post.excerpt}</p>

            <div className="flex items-center justify-between pt-2">
              {tagList.length > 0 ? (
                <p className="text-xs text-[#949AB0]">Topics: {tagList.join(' · ')}</p>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#181B25] border border-white/10 text-xs font-semibold text-white hover:border-white/25 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#FF6B2C]" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Link Copied' : 'Share Article'}</span>
              </button>
            </div>
          </header>

          {post.featuredImageUrl && (
            <div className="aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-[#11131B]">
              <SafeMediaImage
                src={post.featuredImageUrl}
                alt={post.title}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {post.videoEmbedUrl && <VideoEmbed url={post.videoEmbedUrl} title={post.title} />}

          <div className="pt-2">
            <RichTextRenderer content={post.content} />
          </div>

          {/* Related Game Callout */}
          {post.gameSlug && (
            <div className="p-6 rounded-xl bg-[#181B25] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#FF6B2C]">
                  Related Project · {post.gameStatus}
                </p>
                <h2 className="font-display text-xl font-semibold text-white">{post.gameTitle}</h2>
              </div>
              <Link
                to={`/games/${post.gameSlug}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#ff7d45] transition-colors shrink-0"
              >
                <span>View Game Page</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* Previous / Next Navigation */}
          {(previousPost || nextPost) && (
            <nav
              aria-label="Article navigation"
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-8 border-t border-white/[0.08]"
            >
              {previousPost ? (
                <Link
                  to={`/blog/${previousPost.slug}`}
                  className="p-5 rounded-xl bg-[#11131B] border border-white/[0.08] hover:border-white/20 transition-colors space-y-1"
                >
                  <span className="text-xs text-[#949AB0]">Previous Article</span>
                  <p className="font-display text-base font-semibold text-white line-clamp-1">
                    {previousPost.title}
                  </p>
                </Link>
              ) : (
                <div />
              )}
              {nextPost && (
                <Link
                  to={`/blog/${nextPost.slug}`}
                  className="p-5 rounded-xl bg-[#11131B] border border-white/[0.08] hover:border-white/20 transition-colors text-right space-y-1"
                >
                  <span className="text-xs text-[#949AB0]">Next Article</span>
                  <p className="font-display text-base font-semibold text-white line-clamp-1">
                    {nextPost.title}
                  </p>
                </Link>
              )}
            </nav>
          )}

          {/* Related Articles */}
          {relatedPosts.length > 0 && (
            <section className="pt-8 border-t border-white/[0.08] space-y-6">
              <h2 className="font-display text-2xl font-bold text-white">More from RexQuest</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {relatedPosts.map((rp) => (
                  <Link
                    key={rp.id}
                    to={`/blog/${rp.slug}`}
                    className="p-5 rounded-xl bg-[#181B25] border border-white/[0.08] hover:border-white/20 transition-colors space-y-2"
                  >
                    <p className="text-xs text-[#4D8DFF]">{rp.categoryName || 'Journal'}</p>
                    <h3 className="font-display text-base font-semibold text-white line-clamp-2">
                      {rp.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
