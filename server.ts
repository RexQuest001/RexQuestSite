import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import multer from 'multer';
import { and, asc, desc, eq, ilike, lte, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from './src/db/index.ts';
import {
  blogCategories,
  blogPosts,
  blogPostTags,
  blogTags,
  contactSubmissions,
  developmentUpdates,
  gameFeatures,
  games,
  gameScreenshots,
  homepageSections,
  mediaAssets,
  profiles,
  studioSettings,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed.ts';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '2mb' }));

// Safe URL helper blocking javascript: / data: / vbscript:
const safeUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine((val) => {
    if (!val) return true;
    if (val.startsWith('/')) return !val.startsWith('//');
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'URL must start with /, http://, or https://');

const slugify = (input: string) =>
  input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;

const estimateReadingTime = (content: string) => {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

// Simple in-memory contact rate limiter (per IP hash, 5 requests / 15 min)
const contactRateMap = new Map<string, number[]>();

// Multer configuration for media uploads
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file format. Allowed: JPEG, PNG, WebP, GIF, SVG.'));
    }
  },
});

// Helper: Escape XML
const escapeXml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const getBaseUrl = (req: Request) => {
  const envUrl = (process.env['APP_URL'] ?? '').trim().replace(/\/$/, '');
  if (envUrl && envUrl !== 'MY_APP_URL') return envUrl;
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
};

// ============================
// SEO ROUTES: robots.txt & sitemap.xml
// ============================
app.get('/robots.txt', (req: Request, res: Response) => {
  const baseUrl = getBaseUrl(req);
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`,
  );
});

app.get('/sitemap.xml', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const baseUrl = getBaseUrl(req);
    const now = new Date();
    const publishedGames = await db
      .select({ slug: games.slug, updatedAt: games.updatedAt })
      .from(games)
      .where(eq(games.isPublished, true));

    const publishedPosts = await db
      .select({ slug: blogPosts.slug, updatedAt: blogPosts.updatedAt })
      .from(blogPosts)
      .where(
        or(
          eq(blogPosts.status, 'published'),
          and(eq(blogPosts.status, 'scheduled'), lte(blogPosts.publishedAt, now)),
        ),
      );

    const staticPaths = ['/', '/games', '/development', '/about', '/blog', '/contact'];
    const urls = [
      ...staticPaths.map((p) => ({ loc: `${baseUrl}${p}`, lastmod: now.toISOString() })),
      ...publishedGames.map((g) => ({
        loc: `${baseUrl}/games/${g.slug}`,
        lastmod: g.updatedAt.toISOString(),
      })),
      ...publishedPosts.map((p) => ({
        loc: `${baseUrl}/blog/${p.slug}`,
        lastmod: p.updatedAt.toISOString(),
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n  </url>`,
      )
      .join('\n')}\n</urlset>`;

    res.type('application/xml').send(xml);
  } catch (err) {
    console.error('Sitemap generation failed:', err);
    res.status(500).type('text/plain').send('Failed to generate sitemap');
  }
});

// ============================
// PUBLIC API ROUTES
// ============================

app.get('/api/studio/bootstrap', async (_req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const now = new Date();
    const [settings] = await db.select().from(studioSettings).limit(1);
    const sections = await db
      .select()
      .from(homepageSections)
      .orderBy(asc(homepageSections.sortOrder));

    const featuredGames = await db
      .select()
      .from(games)
      .where(and(eq(games.isPublished, true), eq(games.isFeatured, true)))
      .orderBy(asc(games.sortOrder), desc(games.createdAt));

    const allPublishedGames = await db
      .select()
      .from(games)
      .where(eq(games.isPublished, true))
      .orderBy(asc(games.sortOrder), desc(games.createdAt))
      .limit(6);

    const latestUpdatesRaw = await db
      .select({
        update: developmentUpdates,
        gameTitle: games.title,
        gameSlug: games.slug,
      })
      .from(developmentUpdates)
      .leftJoin(games, eq(developmentUpdates.gameId, games.id))
      .where(eq(developmentUpdates.isPublished, true))
      .orderBy(desc(developmentUpdates.publishedAt))
      .limit(6);

    const latestPostsRaw = await db
      .select({
        post: blogPosts,
        categoryName: blogCategories.name,
        categorySlug: blogCategories.slug,
        gameTitle: games.title,
        gameSlug: games.slug,
      })
      .from(blogPosts)
      .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
      .leftJoin(games, eq(blogPosts.relatedGameId, games.id))
      .where(
        or(
          eq(blogPosts.status, 'published'),
          and(eq(blogPosts.status, 'scheduled'), lte(blogPosts.publishedAt, now)),
        ),
      )
      .orderBy(desc(blogPosts.publishedAt))
      .limit(4);

    res.json({
      settings: settings ?? null,
      sections,
      featuredGames: featuredGames.length > 0 ? featuredGames : allPublishedGames.slice(0, 3),
      latestUpdates: latestUpdatesRaw.map((r) => ({
        ...r.update,
        gameTitle: r.gameTitle,
        gameSlug: r.gameSlug,
      })),
      latestPosts: latestPostsRaw.map((r) => ({
        ...r.post,
        categoryName: r.categoryName,
        categorySlug: r.categorySlug,
        gameTitle: r.gameTitle,
        gameSlug: r.gameSlug,
      })),
    });
  } catch (err) {
    console.error('Bootstrap query failed:', err);
    res.status(500).json({ error: 'Unable to load studio data right now.' });
  }
});

// Public Games List
app.get('/api/games', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const statusFilter = typeof req.query['status'] === 'string' ? req.query['status'].trim() : '';
    const genreFilter = typeof req.query['genre'] === 'string' ? req.query['genre'].trim() : '';
    const platformFilter =
      typeof req.query['platform'] === 'string' ? req.query['platform'].trim() : '';

    const rows = await db
      .select()
      .from(games)
      .where(eq(games.isPublished, true))
      .orderBy(asc(games.sortOrder), desc(games.createdAt));

    const filtered = rows.filter((g) => {
      if (statusFilter && statusFilter !== 'All' && g.developmentStatus !== statusFilter) {
        return false;
      }
      if (genreFilter && genreFilter !== 'All' && !(g.genres ?? []).includes(genreFilter)) {
        return false;
      }
      if (
        platformFilter &&
        platformFilter !== 'All' &&
        !(g.platforms ?? []).includes(platformFilter)
      ) {
        return false;
      }
      return true;
    });

    res.json({ games: filtered });
  } catch (err) {
    console.error('Public games query failed:', err);
    res.status(500).json({ error: 'Failed to load games.' });
  }
});

// Public Game Detail by Slug
app.get('/api/games/:slug', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const slug = String(req.params['slug'] ?? '');
    const now = new Date();
    const [game] = await db
      .select()
      .from(games)
      .where(and(eq(games.slug, slug), eq(games.isPublished, true)))
      .limit(1);

    if (!game) {
      res.status(404).json({ error: 'Game not found.' });
      return;
    }

    const screenshots = await db
      .select()
      .from(gameScreenshots)
      .where(eq(gameScreenshots.gameId, game.id))
      .orderBy(asc(gameScreenshots.sortOrder));

    const features = await db
      .select()
      .from(gameFeatures)
      .where(eq(gameFeatures.gameId, game.id))
      .orderBy(asc(gameFeatures.sortOrder));

    const updates = await db
      .select()
      .from(developmentUpdates)
      .where(and(eq(developmentUpdates.gameId, game.id), eq(developmentUpdates.isPublished, true)))
      .orderBy(desc(developmentUpdates.publishedAt));

    const relatedArticlesRaw = await db
      .select({
        post: blogPosts,
        categoryName: blogCategories.name,
        categorySlug: blogCategories.slug,
      })
      .from(blogPosts)
      .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
      .where(
        and(
          eq(blogPosts.relatedGameId, game.id),
          or(
            eq(blogPosts.status, 'published'),
            and(eq(blogPosts.status, 'scheduled'), lte(blogPosts.publishedAt, now)),
          ),
        ),
      )
      .orderBy(desc(blogPosts.publishedAt));

    res.json({
      game,
      screenshots,
      features,
      updates,
      articles: relatedArticlesRaw.map((r) => ({
        ...r.post,
        categoryName: r.categoryName,
        categorySlug: r.categorySlug,
      })),
    });
  } catch (err) {
    console.error('Game detail query failed:', err);
    res.status(500).json({ error: 'Failed to load game details.' });
  }
});

// Public Development Updates
app.get('/api/updates', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const gameIdFilter = typeof req.query['gameId'] === 'string' ? req.query['gameId'].trim() : '';
    const tagFilter = typeof req.query['tag'] === 'string' ? req.query['tag'].trim() : '';

    const rows = await db
      .select({
        update: developmentUpdates,
        gameTitle: games.title,
        gameSlug: games.slug,
        gameStatus: games.developmentStatus,
      })
      .from(developmentUpdates)
      .leftJoin(games, eq(developmentUpdates.gameId, games.id))
      .where(eq(developmentUpdates.isPublished, true))
      .orderBy(desc(developmentUpdates.publishedAt));

    const filtered = rows
      .filter((r) => {
        if (gameIdFilter && gameIdFilter !== 'All' && r.update.gameId !== gameIdFilter) {
          return false;
        }
        if (tagFilter && tagFilter !== 'All' && !(r.update.tags ?? []).includes(tagFilter)) {
          return false;
        }
        return true;
      })
      .map((r) => ({
        ...r.update,
        gameTitle: r.gameTitle,
        gameSlug: r.gameSlug,
        gameStatus: r.gameStatus,
      }));

    const activeGames = await db
      .select({
        id: games.id,
        title: games.title,
        slug: games.slug,
        developmentStatus: games.developmentStatus,
        progressPercent: games.progressPercent,
        coverImageUrl: games.coverImageUrl,
        estimatedRelease: games.estimatedRelease,
      })
      .from(games)
      .where(eq(games.isPublished, true))
      .orderBy(asc(games.sortOrder));

    res.json({ updates: filtered, activeGames });
  } catch (err) {
    console.error('Public updates query failed:', err);
    res.status(500).json({ error: 'Failed to load development updates.' });
  }
});

// Public Blog List
app.get('/api/blog', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const now = new Date();
    const categorySlug =
      typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    const tagSlug = typeof req.query['tag'] === 'string' ? req.query['tag'].trim() : '';
    const searchQ = typeof req.query['q'] === 'string' ? req.query['q'].trim().toLowerCase() : '';

    const categories = await db
      .select()
      .from(blogCategories)
      .orderBy(asc(blogCategories.name));

    const tags = await db.select().from(blogTags).orderBy(asc(blogTags.name));

    const postsRaw = await db
      .select({
        post: blogPosts,
        categoryName: blogCategories.name,
        categorySlug: blogCategories.slug,
        gameTitle: games.title,
        gameSlug: games.slug,
      })
      .from(blogPosts)
      .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
      .leftJoin(games, eq(blogPosts.relatedGameId, games.id))
      .where(
        or(
          eq(blogPosts.status, 'published'),
          and(eq(blogPosts.status, 'scheduled'), lte(blogPosts.publishedAt, now)),
        ),
      )
      .orderBy(desc(blogPosts.publishedAt));

    const allPostTags = await db
      .select({
        postId: blogPostTags.postId,
        tagId: blogTags.id,
        tagName: blogTags.name,
        tagSlug: blogTags.slug,
      })
      .from(blogPostTags)
      .innerJoin(blogTags, eq(blogPostTags.tagId, blogTags.id));

    const tagsByPost = new Map<string, { id: string; name: string; slug: string }[]>();
    for (const row of allPostTags) {
      const list = tagsByPost.get(row.postId) ?? [];
      list.push({ id: row.tagId, name: row.tagName, slug: row.tagSlug });
      tagsByPost.set(row.postId, list);
    }

    const enriched = postsRaw
      .map((r) => ({
        ...r.post,
        categoryName: r.categoryName,
        categorySlug: r.categorySlug,
        gameTitle: r.gameTitle,
        gameSlug: r.gameSlug,
        tags: tagsByPost.get(r.post.id) ?? [],
      }))
      .filter((p) => {
        if (categorySlug && categorySlug !== 'all' && p.categorySlug !== categorySlug) {
          return false;
        }
        if (tagSlug && !p.tags.some((t) => t.slug === tagSlug)) {
          return false;
        }
        if (searchQ) {
          const hay = `${p.title} ${p.excerpt} ${p.categoryName ?? ''} ${p.tags
            .map((t) => t.name)
            .join(' ')}`.toLowerCase();
          if (!hay.includes(searchQ)) return false;
        }
        return true;
      });

    res.json({ posts: enriched, categories, tags });
  } catch (err) {
    console.error('Public blog query failed:', err);
    res.status(500).json({ error: 'Failed to load articles.' });
  }
});

// Public Blog Detail
app.get('/api/blog/:slug', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const slug = String(req.params['slug'] ?? '');
    const now = new Date();

    const allPublished = await db
      .select({
        post: blogPosts,
        categoryName: blogCategories.name,
        categorySlug: blogCategories.slug,
        gameTitle: games.title,
        gameSlug: games.slug,
        gameCover: games.coverImageUrl,
        gameStatus: games.developmentStatus,
      })
      .from(blogPosts)
      .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
      .leftJoin(games, eq(blogPosts.relatedGameId, games.id))
      .where(
        or(
          eq(blogPosts.status, 'published'),
          and(eq(blogPosts.status, 'scheduled'), lte(blogPosts.publishedAt, now)),
        ),
      )
      .orderBy(desc(blogPosts.publishedAt));

    const idx = allPublished.findIndex((r) => r.post.slug === slug);
    if (idx === -1) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }

    const current = allPublished[idx];
    const postTags = await db
      .select({ id: blogTags.id, name: blogTags.name, slug: blogTags.slug })
      .from(blogPostTags)
      .innerJoin(blogTags, eq(blogPostTags.tagId, blogTags.id))
      .where(eq(blogPostTags.postId, current.post.id));

    const prevPost = idx < allPublished.length - 1 ? allPublished[idx + 1] : null;
    const nextPost = idx > 0 ? allPublished[idx - 1] : null;

    const related = allPublished
      .filter((r) => r.post.id !== current.post.id)
      .sort((a, b) => {
        const aScore =
          (a.post.categoryId === current.post.categoryId ? 2 : 0) +
          (a.post.relatedGameId && a.post.relatedGameId === current.post.relatedGameId ? 1 : 0);
        const bScore =
          (b.post.categoryId === current.post.categoryId ? 2 : 0) +
          (b.post.relatedGameId && b.post.relatedGameId === current.post.relatedGameId ? 1 : 0);
        return bScore - aScore;
      })
      .slice(0, 3)
      .map((r) => ({
        ...r.post,
        categoryName: r.categoryName,
        categorySlug: r.categorySlug,
      }));

    res.json({
      post: {
        ...current.post,
        categoryName: current.categoryName,
        categorySlug: current.categorySlug,
        gameTitle: current.gameTitle,
        gameSlug: current.gameSlug,
        gameCover: current.gameCover,
        gameStatus: current.gameStatus,
        tags: postTags,
      },
      previousPost: prevPost
        ? { title: prevPost.post.title, slug: prevPost.post.slug }
        : null,
      nextPost: nextPost ? { title: nextPost.post.title, slug: nextPost.post.slug } : null,
      relatedPosts: related,
    });
  } catch (err) {
    console.error('Blog detail query failed:', err);
    res.status(500).json({ error: 'Failed to load article.' });
  }
});

// Serve stored binary media assets
app.get('/api/media/file/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params['id'] ?? '');
    if (!z.string().uuid().safeParse(id).success) {
      res.status(400).send('Invalid media ID');
      return;
    }

    const [asset] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);

    if (!asset || !asset.dataBase64) {
      res.status(404).send('Media not found');
      return;
    }

    const buffer = Buffer.from(asset.dataBase64, 'base64');
    res.setHeader('Content-Type', asset.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    if (asset.mimeType === 'image/svg+xml') {
      res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
    }
    res.send(buffer);
  } catch (err) {
    console.error('Media fetch failed:', err);
    res.status(500).send('Failed to serve media');
  }
});

// Contact form submission with Zod validation + honeypot + rate limit
const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  inquiryType: z.enum(['General', 'Business', 'Collaboration', 'Game Support']),
  subject: z.string().trim().min(3, 'Please enter a short subject.').max(180),
  message: z.string().trim().min(15, 'Message must be at least 15 characters.').max(5000),
  website: z.string().optional(), // honeypot
  formLoadedAt: z.number().optional(),
});

app.post('/api/contact', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid contact form fields.',
      });
      return;
    }

    const { name, email, inquiryType, subject, message, website, formLoadedAt } = parsed.data;

    // Honeypot check
    if (website && website.trim().length > 0) {
      res.status(200).json({ ok: true, message: 'Submission received.' });
      return;
    }

    // Timing check (reject automated instant posts < 1.2s if timestamp supplied)
    if (formLoadedAt && Date.now() - formLoadedAt < 1200) {
      res.status(429).json({ error: 'Please take a moment before submitting the form.' });
      return;
    }

    const rawIp = req.ip || 'unknown';
    const ipHash = crypto.createHash('sha256').update(rawIp).digest('hex').slice(0, 24);
    const now = Date.now();
    const windowMs = 15 * 60 * 1000;
    const recentHits = (contactRateMap.get(ipHash) ?? []).filter((t) => now - t < windowMs);
    if (recentHits.length >= 5) {
      res
        .status(429)
        .json({ error: 'Too many enquiries sent recently. Please try again in 15 minutes.' });
      return;
    }
    recentHits.push(now);
    contactRateMap.set(ipHash, recentHits);

    await db.insert(contactSubmissions).values({
      name,
      email,
      inquiryType,
      subject,
      message,
      status: 'new',
      ipHash,
    });

    res.status(201).json({
      ok: true,
      message: 'Thank you for reaching out to RexQuest. Your message has been recorded.',
    });
  } catch (err) {
    console.error('Contact submission failed:', err);
    res.status(500).json({ error: 'Unable to record your message right now.' });
  }
});

// ============================
// AUTH & ADMIN ROUTES
// ============================

app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res: Response) => {
  await ensureSeeded();
  res.json({ profile: req.profile });
});

app.get('/api/admin/overview', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const [gameStats] = await db
      .select({
        total: sql<number>`count(*)::int`,
        published: sql<number>`count(*) filter (where ${games.isPublished} = true)::int`,
        inDev: sql<number>`count(*) filter (where ${games.developmentStatus} in ('Concept', 'Pre-production', 'In Development', 'Early Access'))::int`,
      })
      .from(games);

    const [postStats] = await db
      .select({
        total: sql<number>`count(*)::int`,
        published: sql<number>`count(*) filter (where ${blogPosts.status} = 'published')::int`,
        drafts: sql<number>`count(*) filter (where ${blogPosts.status} = 'draft')::int`,
        scheduled: sql<number>`count(*) filter (where ${blogPosts.status} = 'scheduled')::int`,
      })
      .from(blogPosts);

    const [updateStats] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(developmentUpdates);

    const [mediaStats] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(mediaAssets);

    const [submissionStats] = await db
      .select({
        total: sql<number>`count(*)::int`,
        unread: sql<number>`count(*) filter (where ${contactSubmissions.status} = 'new')::int`,
      })
      .from(contactSubmissions);

    const recentSubmissions = await db
      .select()
      .from(contactSubmissions)
      .orderBy(desc(contactSubmissions.createdAt))
      .limit(5);

    res.json({
      stats: {
        totalGames: gameStats?.total ?? 0,
        publishedGames: gameStats?.published ?? 0,
        inDevelopmentGames: gameStats?.inDev ?? 0,
        totalPosts: postStats?.total ?? 0,
        publishedPosts: postStats?.published ?? 0,
        draftPosts: postStats?.drafts ?? 0,
        scheduledPosts: postStats?.scheduled ?? 0,
        totalUpdates: updateStats?.total ?? 0,
        totalMedia: mediaStats?.total ?? 0,
        totalSubmissions: submissionStats?.total ?? 0,
        unreadSubmissions: submissionStats?.unread ?? 0,
      },
      recentSubmissions,
    });
  } catch (err) {
    console.error('Admin overview failed:', err);
    res.status(500).json({ error: 'Failed to load dashboard overview.' });
  }
});

// --- Admin Games CRUD ---
const gamePayloadSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().max(160).optional(),
  shortDescription: z.string().trim().min(5).max(500),
  fullDescription: z.string().trim().min(10).max(20000),
  coverImageUrl: safeUrlSchema.default(''),
  bannerImageUrl: safeUrlSchema.default(''),
  trailerUrl: safeUrlSchema.optional().default(''),
  developmentStatus: z.enum([
    'Concept',
    'Pre-production',
    'In Development',
    'Early Access',
    'Coming Soon',
    'Released',
    'On Hold',
  ]),
  progressPercent: z.number().int().min(0).max(100).default(0),
  genres: z.array(z.string().trim().min(1).max(60)).default([]),
  platforms: z.array(z.string().trim().min(1).max(60)).default([]),
  gameModes: z.array(z.string().trim().min(1).max(60)).default([]),
  estimatedRelease: z.string().trim().max(100).optional().default('TBA'),
  developmentHistory: z.string().trim().max(10000).optional().default(''),
  wishlistUrl: safeUrlSchema.optional().default(''),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  seoTitle: z.string().trim().max(160).optional().default(''),
  seoDescription: z.string().trim().max(320).optional().default(''),
  screenshots: z
    .array(
      z.object({
        imageUrl: safeUrlSchema,
        caption: z.string().trim().max(300).optional().default(''),
      }),
    )
    .optional()
    .default([]),
  features: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        description: z.string().trim().min(1).max(600),
      }),
    )
    .optional()
    .default([]),
});

app.get('/api/admin/games', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const allGames = await db
      .select()
      .from(games)
      .orderBy(asc(games.sortOrder), desc(games.createdAt));

    const allScreenshots = await db
      .select()
      .from(gameScreenshots)
      .orderBy(asc(gameScreenshots.sortOrder));

    const allFeatures = await db
      .select()
      .from(gameFeatures)
      .orderBy(asc(gameFeatures.sortOrder));

    const enriched = allGames.map((g) => ({
      ...g,
      screenshots: allScreenshots.filter((s) => s.gameId === g.id),
      features: allFeatures.filter((f) => f.gameId === g.id),
    }));

    res.json({ games: enriched });
  } catch (err) {
    console.error('Admin games fetch failed:', err);
    res.status(500).json({ error: 'Failed to load games.' });
  }
});

app.post('/api/admin/games', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = gamePayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid game payload.' });
      return;
    }

    const data = parsed.data;
    const finalSlug = slugify(data.slug || data.title);

    const [created] = await db
      .insert(games)
      .values({
        title: data.title,
        slug: finalSlug,
        shortDescription: data.shortDescription,
        fullDescription: data.fullDescription,
        coverImageUrl: data.coverImageUrl,
        bannerImageUrl: data.bannerImageUrl || data.coverImageUrl,
        trailerUrl: data.trailerUrl,
        developmentStatus: data.developmentStatus,
        progressPercent: data.progressPercent,
        genres: data.genres,
        platforms: data.platforms,
        gameModes: data.gameModes,
        estimatedRelease: data.estimatedRelease,
        developmentHistory: data.developmentHistory,
        wishlistUrl: data.wishlistUrl,
        isFeatured: data.isFeatured,
        isPublished: data.isPublished,
        sortOrder: data.sortOrder,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
      })
      .returning();

    if (data.screenshots.length > 0) {
      await db.insert(gameScreenshots).values(
        data.screenshots
          .filter((s) => s.imageUrl)
          .map((s, idx) => ({
            gameId: created.id,
            imageUrl: s.imageUrl,
            caption: s.caption ?? '',
            sortOrder: idx + 1,
          })),
      );
    }

    if (data.features.length > 0) {
      await db.insert(gameFeatures).values(
        data.features.map((f, idx) => ({
          gameId: created.id,
          title: f.title,
          description: f.description,
          sortOrder: idx + 1,
        })),
      );
    }

    res.status(201).json({ game: created });
  } catch (err) {
    console.error('Create game failed:', err);
    res.status(500).json({ error: 'Failed to create game. Ensure slug is unique.' });
  }
});

app.put('/api/admin/games/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params['id'] ?? '');
    if (!z.string().uuid().safeParse(id).success) {
      res.status(400).json({ error: 'Invalid game ID.' });
      return;
    }
    const parsed = gamePayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid game payload.' });
      return;
    }

    const data = parsed.data;
    const finalSlug = slugify(data.slug || data.title);

    const [updated] = await db
      .update(games)
      .set({
        title: data.title,
        slug: finalSlug,
        shortDescription: data.shortDescription,
        fullDescription: data.fullDescription,
        coverImageUrl: data.coverImageUrl,
        bannerImageUrl: data.bannerImageUrl || data.coverImageUrl,
        trailerUrl: data.trailerUrl,
        developmentStatus: data.developmentStatus,
        progressPercent: data.progressPercent,
        genres: data.genres,
        platforms: data.platforms,
        gameModes: data.gameModes,
        estimatedRelease: data.estimatedRelease,
        developmentHistory: data.developmentHistory,
        wishlistUrl: data.wishlistUrl,
        isFeatured: data.isFeatured,
        isPublished: data.isPublished,
        sortOrder: data.sortOrder,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        updatedAt: new Date(),
      })
      .where(eq(games.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Game not found.' });
      return;
    }

    await db.delete(gameScreenshots).where(eq(gameScreenshots.gameId, id));
    if (data.screenshots.length > 0) {
      await db.insert(gameScreenshots).values(
        data.screenshots
          .filter((s) => s.imageUrl)
          .map((s, idx) => ({
            gameId: id,
            imageUrl: s.imageUrl,
            caption: s.caption ?? '',
            sortOrder: idx + 1,
          })),
      );
    }

    await db.delete(gameFeatures).where(eq(gameFeatures.gameId, id));
    if (data.features.length > 0) {
      await db.insert(gameFeatures).values(
        data.features.map((f, idx) => ({
          gameId: id,
          title: f.title,
          description: f.description,
          sortOrder: idx + 1,
        })),
      );
    }

    res.json({ game: updated });
  } catch (err) {
    console.error('Update game failed:', err);
    res.status(500).json({ error: 'Failed to update game.' });
  }
});

app.delete('/api/admin/games/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params['id'] ?? '');
    if (!z.string().uuid().safeParse(id).success) {
      res.status(400).json({ error: 'Invalid game ID.' });
      return;
    }
    await db.delete(games).where(eq(games.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete game failed:', err);
    res.status(500).json({ error: 'Failed to delete game.' });
  }
});

// --- Admin Development Updates CRUD ---
const updatePayloadSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z.string().trim().max(200).optional(),
  summary: z.string().trim().min(5).max(600),
  content: z.string().trim().min(10).max(30000),
  featuredImageUrl: safeUrlSchema.optional().default(''),
  additionalImages: z.array(safeUrlSchema).optional().default([]),
  videoEmbedUrl: safeUrlSchema.optional().default(''),
  milestoneLabel: z.string().trim().max(80).default('Devlog'),
  tags: z.array(z.string().trim().min(1).max(60)).default([]),
  gameId: z.string().uuid().nullable().optional(),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  publishedAt: z.string().optional(),
});

app.get('/api/admin/updates', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select({
        update: developmentUpdates,
        gameTitle: games.title,
      })
      .from(developmentUpdates)
      .leftJoin(games, eq(developmentUpdates.gameId, games.id))
      .orderBy(desc(developmentUpdates.publishedAt));

    res.json({
      updates: rows.map((r) => ({ ...r.update, gameTitle: r.gameTitle })),
    });
  } catch (err) {
    console.error('Admin updates fetch failed:', err);
    res.status(500).json({ error: 'Failed to load development updates.' });
  }
});

app.post('/api/admin/updates', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = updatePayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid update payload.' });
      return;
    }
    const d = parsed.data;
    const [created] = await db
      .insert(developmentUpdates)
      .values({
        title: d.title,
        slug: slugify(d.slug || d.title),
        summary: d.summary,
        content: d.content,
        featuredImageUrl: d.featuredImageUrl,
        additionalImages: d.additionalImages.filter(Boolean),
        videoEmbedUrl: d.videoEmbedUrl,
        milestoneLabel: d.milestoneLabel,
        tags: d.tags,
        gameId: d.gameId || null,
        isFeatured: d.isFeatured,
        isPublished: d.isPublished,
        publishedAt: d.publishedAt ? new Date(d.publishedAt) : new Date(),
      })
      .returning();

    res.status(201).json({ update: created });
  } catch (err) {
    console.error('Create update failed:', err);
    res.status(500).json({ error: 'Failed to create development update.' });
  }
});

app.put('/api/admin/updates/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params['id'] ?? '');
    if (!z.string().uuid().safeParse(id).success) {
      res.status(400).json({ error: 'Invalid update ID.' });
      return;
    }
    const parsed = updatePayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid update payload.' });
      return;
    }
    const d = parsed.data;
    const [updated] = await db
      .update(developmentUpdates)
      .set({
        title: d.title,
        slug: slugify(d.slug || d.title),
        summary: d.summary,
        content: d.content,
        featuredImageUrl: d.featuredImageUrl,
        additionalImages: d.additionalImages.filter(Boolean),
        videoEmbedUrl: d.videoEmbedUrl,
        milestoneLabel: d.milestoneLabel,
        tags: d.tags,
        gameId: d.gameId || null,
        isFeatured: d.isFeatured,
        isPublished: d.isPublished,
        publishedAt: d.publishedAt ? new Date(d.publishedAt) : new Date(),
        updatedAt: new Date(),
      })
      .where(eq(developmentUpdates.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Development update not found.' });
      return;
    }
    res.json({ update: updated });
  } catch (err) {
    console.error('Update devlog failed:', err);
    res.status(500).json({ error: 'Failed to update development update.' });
  }
});

app.delete('/api/admin/updates/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params['id'] ?? '');
    if (!z.string().uuid().safeParse(id).success) {
      res.status(400).json({ error: 'Invalid update ID.' });
      return;
    }
    await db.delete(developmentUpdates).where(eq(developmentUpdates.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete update failed:', err);
    res.status(500).json({ error: 'Failed to delete development update.' });
  }
});

// --- Admin Blog CRUD ---
const blogPayloadSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z.string().trim().max(200).optional(),
  excerpt: z.string().trim().min(5).max(600),
  content: z.string().trim().min(10).max(50000),
  featuredImageUrl: safeUrlSchema.optional().default(''),
  videoEmbedUrl: safeUrlSchema.optional().default(''),
  authorName: z.string().trim().min(2).max(120).default('RexQuest Team'),
  categoryId: z.string().uuid().nullable().optional(),
  relatedGameId: z.string().uuid().nullable().optional(),
  status: z.enum(['draft', 'published', 'scheduled']).default('draft'),
  publishedAt: z.string().nullable().optional(),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().trim().max(160).optional().default(''),
  seoDescription: z.string().trim().max(320).optional().default(''),
  tags: z.array(z.string().trim().min(1).max(60)).optional().default([]),
});

async function syncPostTags(postId: string, tagNames: string[]) {
  await db.delete(blogPostTags).where(eq(blogPostTags.postId, postId));
  const cleanTags = Array.from(new Set(tagNames.map((t) => t.trim()).filter(Boolean)));
  for (const name of cleanTags) {
    const slug = slugify(name);
    const existing = await db.select().from(blogTags).where(eq(blogTags.slug, slug)).limit(1);
    let tagId = existing[0]?.id;
    if (!tagId) {
      const [inserted] = await db
        .insert(blogTags)
        .values({ name, slug })
        .onConflictDoNothing()
        .returning();
      tagId = inserted?.id;
      if (!tagId) {
        const retry = await db.select().from(blogTags).where(eq(blogTags.slug, slug)).limit(1);
        tagId = retry[0]?.id;
      }
    }
    if (tagId) {
      await db.insert(blogPostTags).values({ postId, tagId }).onConflictDoNothing();
    }
  }
}

app.get('/api/admin/blog', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const categories = await db.select().from(blogCategories).orderBy(asc(blogCategories.name));
    const postsRaw = await db
      .select({
        post: blogPosts,
        categoryName: blogCategories.name,
        gameTitle: games.title,
      })
      .from(blogPosts)
      .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
      .leftJoin(games, eq(blogPosts.relatedGameId, games.id))
      .orderBy(desc(blogPosts.updatedAt));

    const allPostTags = await db
      .select({ postId: blogPostTags.postId, tagName: blogTags.name })
      .from(blogPostTags)
      .innerJoin(blogTags, eq(blogPostTags.tagId, blogTags.id));

    const tagNamesByPost = new Map<string, string[]>();
    for (const row of allPostTags) {
      const arr = tagNamesByPost.get(row.postId) ?? [];
      arr.push(row.tagName);
      tagNamesByPost.set(row.postId, arr);
    }

    res.json({
      categories,
      posts: postsRaw.map((r) => ({
        ...r.post,
        categoryName: r.categoryName,
        gameTitle: r.gameTitle,
        tags: tagNamesByPost.get(r.post.id) ?? [],
      })),
    });
  } catch (err) {
    console.error('Admin blog fetch failed:', err);
    res.status(500).json({ error: 'Failed to load blog posts.' });
  }
});

app.post('/api/admin/blog', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = blogPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid article payload.' });
      return;
    }
    const d = parsed.data;
    const pubDate =
      d.publishedAt ? new Date(d.publishedAt) : d.status === 'published' ? new Date() : null;

    const [created] = await db
      .insert(blogPosts)
      .values({
        title: d.title,
        slug: slugify(d.slug || d.title),
        excerpt: d.excerpt,
        content: d.content,
        featuredImageUrl: d.featuredImageUrl,
        videoEmbedUrl: d.videoEmbedUrl,
        authorName: d.authorName,
        categoryId: d.categoryId || null,
        relatedGameId: d.relatedGameId || null,
        status: d.status,
        publishedAt: pubDate,
        isFeatured: d.isFeatured,
        readingTimeMinutes: estimateReadingTime(d.content),
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
      })
      .returning();

    await syncPostTags(created.id, d.tags);
    res.status(201).json({ post: created });
  } catch (err) {
    console.error('Create blog post failed:', err);
    res.status(500).json({ error: 'Failed to create article. Ensure slug is unique.' });
  }
});

app.put('/api/admin/blog/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params['id'] ?? '');
    if (!z.string().uuid().safeParse(id).success) {
      res.status(400).json({ error: 'Invalid article ID.' });
      return;
    }
    const parsed = blogPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid article payload.' });
      return;
    }
    const d = parsed.data;
    const pubDate =
      d.publishedAt ? new Date(d.publishedAt) : d.status === 'published' ? new Date() : null;

    const [updated] = await db
      .update(blogPosts)
      .set({
        title: d.title,
        slug: slugify(d.slug || d.title),
        excerpt: d.excerpt,
        content: d.content,
        featuredImageUrl: d.featuredImageUrl,
        videoEmbedUrl: d.videoEmbedUrl,
        authorName: d.authorName,
        categoryId: d.categoryId || null,
        relatedGameId: d.relatedGameId || null,
        status: d.status,
        publishedAt: pubDate,
        isFeatured: d.isFeatured,
        readingTimeMinutes: estimateReadingTime(d.content),
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
        updatedAt: new Date(),
      })
      .where(eq(blogPosts.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    await syncPostTags(id, d.tags);
    res.json({ post: updated });
  } catch (err) {
    console.error('Update blog post failed:', err);
    res.status(500).json({ error: 'Failed to update article.' });
  }
});

app.delete('/api/admin/blog/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params['id'] ?? '');
    if (!z.string().uuid().safeParse(id).success) {
      res.status(400).json({ error: 'Invalid article ID.' });
      return;
    }
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete blog post failed:', err);
    res.status(500).json({ error: 'Failed to delete article.' });
  }
});

// --- Admin Studio Settings & Homepage ---
const settingsSchema = z.object({
  studioName: z.string().trim().min(1).max(100),
  tagline: z.string().trim().min(2).max(240),
  logoUrl: safeUrlSchema.optional().default(''),
  heroHeading: z.string().trim().min(2).max(240),
  heroSubheading: z.string().trim().min(2).max(600),
  heroBannerUrl: safeUrlSchema,
  heroPrimaryCtaLabel: z.string().trim().min(1).max(60),
  heroPrimaryCtaUrl: safeUrlSchema,
  heroSecondaryCtaLabel: z.string().trim().min(1).max(60),
  heroSecondaryCtaUrl: safeUrlSchema,
  aboutShortIntro: z.string().trim().min(10).max(2000),
  whoWeAre: z.string().trim().min(10).max(5000),
  ourVision: z.string().trim().min(10).max(5000),
  ourMission: z.string().trim().min(10).max(5000),
  creativePhilosophy: z.string().trim().min(10).max(5000),
  whatWeCreate: z.string().trim().min(10).max(5000),
  developmentApproach: z.string().trim().min(10).max(5000),
  futureGoals: z.string().trim().min(10).max(5000),
  contactEmail: z.string().trim().email(),
  socialLinks: z.object({
    twitter: safeUrlSchema.optional(),
    youtube: safeUrlSchema.optional(),
    discord: safeUrlSchema.optional(),
    github: safeUrlSchema.optional(),
    bluesky: safeUrlSchema.optional(),
    itch: safeUrlSchema.optional(),
  }),
  footerDescription: z.string().trim().min(5).max(500),
  copyrightText: z.string().trim().min(2).max(200),
  seoDefaultTitle: z.string().trim().min(2).max(160),
  seoDefaultDescription: z.string().trim().min(5).max(320),
});

app.get('/api/admin/settings', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const [settings] = await db.select().from(studioSettings).limit(1);
    res.json({ settings });
  } catch (err) {
    console.error('Get settings failed:', err);
    res.status(500).json({ error: 'Failed to load studio settings.' });
  }
});

app.put('/api/admin/settings', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid settings.' });
      return;
    }
    const [existing] = await db.select({ id: studioSettings.id }).from(studioSettings).limit(1);
    if (!existing) {
      const [created] = await db.insert(studioSettings).values(parsed.data).returning();
      res.json({ settings: created });
      return;
    }
    const [updated] = await db
      .update(studioSettings)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(studioSettings.id, existing.id))
      .returning();
    res.json({ settings: updated });
  } catch (err) {
    console.error('Update settings failed:', err);
    res.status(500).json({ error: 'Failed to save studio settings.' });
  }
});

app.get('/api/admin/homepage', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const sections = await db
      .select()
      .from(homepageSections)
      .orderBy(asc(homepageSections.sortOrder));
    res.json({ sections });
  } catch (err) {
    console.error('Get homepage sections failed:', err);
    res.status(500).json({ error: 'Failed to load homepage sections.' });
  }
});

const homepageUpdateSchema = z.object({
  sections: z.array(
    z.object({
      id: z.string().uuid(),
      title: z.string().trim().min(1).max(160),
      subtitle: z.string().trim().max(160),
      description: z.string().trim().max(600),
      isVisible: z.boolean(),
      sortOrder: z.number().int(),
      config: z.any().optional(),
    }),
  ),
});

app.put('/api/admin/homepage', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = homepageUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid homepage configuration.' });
      return;
    }
    for (const s of parsed.data.sections) {
      await db
        .update(homepageSections)
        .set({
          title: s.title,
          subtitle: s.subtitle,
          description: s.description,
          isVisible: s.isVisible,
          sortOrder: s.sortOrder,
          config: s.config ?? {},
          updatedAt: new Date(),
        })
        .where(eq(homepageSections.id, s.id));
    }
    const refreshed = await db
      .select()
      .from(homepageSections)
      .orderBy(asc(homepageSections.sortOrder));
    res.json({ sections: refreshed });
  } catch (err) {
    console.error('Update homepage failed:', err);
    res.status(500).json({ error: 'Failed to save homepage sections.' });
  }
});

// --- Admin Media Library ---
app.get('/api/admin/media', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const assets = await db
      .select({
        id: mediaAssets.id,
        filename: mediaAssets.filename,
        originalName: mediaAssets.originalName,
        mimeType: mediaAssets.mimeType,
        sizeBytes: mediaAssets.sizeBytes,
        category: mediaAssets.category,
        altText: mediaAssets.altText,
        url: mediaAssets.url,
        uploadedByUid: mediaAssets.uploadedByUid,
        createdAt: mediaAssets.createdAt,
      })
      .from(mediaAssets)
      .orderBy(desc(mediaAssets.createdAt));

    res.json({ assets });
  } catch (err) {
    console.error('Media list failed:', err);
    res.status(500).json({ error: 'Failed to load media library.' });
  }
});

app.post(
  '/api/admin/media/upload',
  requireAdmin,
  (req, res, next) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err.message || 'File upload rejected.' });
        return;
      }
      next();
    });
  },
  async (req: AuthRequest, res: Response) => {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Please choose an image file to upload.' });
        return;
      }
      const category = typeof req.body['category'] === 'string' ? req.body['category'] : 'general';
      const altText = typeof req.body['altText'] === 'string' ? req.body['altText'] : file.originalname;
      const safeOriginal = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
      const id = crypto.randomUUID();
      const url = `/api/media/file/${id}`;

      const [created] = await db
        .insert(mediaAssets)
        .values({
          id,
          filename: `${Date.now()}-${safeOriginal}`,
          originalName: safeOriginal,
          mimeType: file.mimetype,
          sizeBytes: file.size,
          category,
          altText,
          url,
          dataBase64: file.buffer.toString('base64'),
          uploadedByUid: req.user?.uid ?? 'admin',
        })
        .returning({
          id: mediaAssets.id,
          filename: mediaAssets.filename,
          originalName: mediaAssets.originalName,
          mimeType: mediaAssets.mimeType,
          sizeBytes: mediaAssets.sizeBytes,
          category: mediaAssets.category,
          altText: mediaAssets.altText,
          url: mediaAssets.url,
          uploadedByUid: mediaAssets.uploadedByUid,
          createdAt: mediaAssets.createdAt,
        });

      res.status(201).json({ asset: created });
    } catch (err) {
      console.error('Media upload failed:', err);
      res.status(500).json({ error: 'Failed to store uploaded file.' });
    }
  },
);

app.post('/api/admin/media/url', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const schema = z.object({
      url: safeUrlSchema.refine((v) => v.length > 0, 'URL is required'),
      altText: z.string().trim().min(1).max(200),
      category: z.string().trim().default('general'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid media URL.' });
      return;
    }
    const [created] = await db
      .insert(mediaAssets)
      .values({
        filename: path.basename(parsed.data.url.split('?')[0] || 'asset'),
        originalName: parsed.data.altText,
        mimeType: 'image/external',
        sizeBytes: 0,
        category: parsed.data.category,
        altText: parsed.data.altText,
        url: parsed.data.url,
        uploadedByUid: req.user?.uid ?? 'admin',
      })
      .returning({
        id: mediaAssets.id,
        filename: mediaAssets.filename,
        originalName: mediaAssets.originalName,
        mimeType: mediaAssets.mimeType,
        sizeBytes: mediaAssets.sizeBytes,
        category: mediaAssets.category,
        altText: mediaAssets.altText,
        url: mediaAssets.url,
        uploadedByUid: mediaAssets.uploadedByUid,
        createdAt: mediaAssets.createdAt,
      });

    res.status(201).json({ asset: created });
  } catch (err) {
    console.error('Register media URL failed:', err);
    res.status(500).json({ error: 'Failed to register media URL.' });
  }
});

app.delete('/api/admin/media/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params['id'] ?? '');
    if (!z.string().uuid().safeParse(id).success) {
      res.status(400).json({ error: 'Invalid media ID.' });
      return;
    }
    await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete media failed:', err);
    res.status(500).json({ error: 'Failed to delete media asset.' });
  }
});

// --- Admin Contact Submissions ---
app.get('/api/admin/submissions', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(contactSubmissions)
      .orderBy(desc(contactSubmissions.createdAt));
    res.json({ submissions: rows });
  } catch (err) {
    console.error('Get submissions failed:', err);
    res.status(500).json({ error: 'Failed to load submissions.' });
  }
});

app.patch('/api/admin/submissions/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params['id'] ?? '');
    if (!z.string().uuid().safeParse(id).success) {
      res.status(400).json({ error: 'Invalid submission ID.' });
      return;
    }
    const statusSchema = z.object({ status: z.enum(['new', 'read', 'archived']) });
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const [updated] = await db
      .update(contactSubmissions)
      .set({ status: parsed.data.status })
      .where(eq(contactSubmissions.id, id))
      .returning();
    res.json({ submission: updated });
  } catch (err) {
    console.error('Update submission failed:', err);
    res.status(500).json({ error: 'Failed to update submission.' });
  }
});

app.delete('/api/admin/submissions/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params['id'] ?? '');
    if (!z.string().uuid().safeParse(id).success) {
      res.status(400).json({ error: 'Invalid submission ID.' });
      return;
    }
    await db.delete(contactSubmissions).where(eq(contactSubmissions.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete submission failed:', err);
    res.status(500).json({ error: 'Failed to delete submission.' });
  }
});

// --- Admin Profiles / Team Role Management ---
app.get('/api/admin/profiles', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(profiles).orderBy(desc(profiles.createdAt));
    res.json({ profiles: rows });
  } catch (err) {
    console.error('Get profiles failed:', err);
    res.status(500).json({ error: 'Failed to load profiles.' });
  }
});

app.patch('/api/admin/profiles/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params['id'] ?? '');
    if (!z.string().uuid().safeParse(id).success) {
      res.status(400).json({ error: 'Invalid profile ID.' });
      return;
    }
    const roleSchema = z.object({ role: z.enum(['admin', 'user']) });
    const parsed = roleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid role.' });
      return;
    }
    if (req.profile?.id === id && parsed.data.role !== 'admin') {
      res.status(400).json({ error: 'You cannot revoke your own admin role.' });
      return;
    }
    const [updated] = await db
      .update(profiles)
      .set({ role: parsed.data.role, updatedAt: new Date() })
      .where(eq(profiles.id, id))
      .returning();
    res.json({ profile: updated });
  } catch (err) {
    console.error('Update profile role failed:', err);
    res.status(500).json({ error: 'Failed to update profile role.' });
  }
});

// ============================
// VITE / STATIC SERVING
// ============================
async function startServer() {
  const port = Number(process.env['PORT'] ?? 3000);
  const isProd = process.env['NODE_ENV'] === 'production';

  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Fallback for SPA HTML in case middleware doesn't catch
    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, indexHtml);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (e) {
        next(e);
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`RexQuest studio server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RexQuest server:', err);
  process.exit(1);
});
