import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export interface SocialLinksMap {
  twitter?: string;
  youtube?: string;
  discord?: string;
  github?: string;
  bluesky?: string;
  itch?: string;
  steam?: string;
}

export interface StudioHighlightItem {
  title: string;
  description: string;
  discipline: string;
  imageUrl?: string;
}

export interface HomepageSectionConfig {
  maxItems?: number;
  featuredSlugs?: string[];
  highlights?: StudioHighlightItem[];
  ctaLabel?: string;
  ctaUrl?: string;
}

// 1. profiles
export const profiles = pgTable('profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').default('').notNull(),
  role: text('role').default('user').notNull(), // 'admin' | 'editor' | 'user'
  avatarUrl: text('avatar_url').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 2. studio_settings
export const studioSettings = pgTable('studio_settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  studioName: text('studio_name').default('RexQuest').notNull(),
  tagline: text('tagline').notNull(),
  logoUrl: text('logo_url').default(''),
  heroHeading: text('hero_heading').notNull(),
  heroSubheading: text('hero_subheading').notNull(),
  heroBannerUrl: text('hero_banner_url').notNull(),
  heroPrimaryCtaLabel: text('hero_primary_cta_label').default('Explore Our Games').notNull(),
  heroPrimaryCtaUrl: text('hero_primary_cta_url').default('/games').notNull(),
  heroSecondaryCtaLabel: text('hero_secondary_cta_label').default('About RexQuest').notNull(),
  heroSecondaryCtaUrl: text('hero_secondary_cta_url').default('/about').notNull(),
  aboutShortIntro: text('about_short_intro').notNull(),
  whoWeAre: text('who_we_are').notNull(),
  ourVision: text('our_vision').notNull(),
  ourMission: text('our_mission').notNull(),
  creativePhilosophy: text('creative_philosophy').notNull(),
  whatWeCreate: text('what_we_create').notNull(),
  developmentApproach: text('development_approach').notNull(),
  futureGoals: text('future_goals').notNull(),
  contactEmail: text('contact_email').default('hello@rexquest.studio').notNull(),
  socialLinks: jsonb('social_links').$type<SocialLinksMap>().default({}).notNull(),
  footerDescription: text('footer_description').notNull(),
  copyrightText: text('copyright_text').default('© 2026 RexQuest Studio. All rights reserved.').notNull(),
  seoDefaultTitle: text('seo_default_title').default('RexQuest — Independent Game Development Studio').notNull(),
  seoDefaultDescription: text('seo_default_description').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 3. games
export const games = pgTable('games', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  shortDescription: text('short_description').notNull(),
  fullDescription: text('full_description').notNull(),
  coverImageUrl: text('cover_image_url').default('').notNull(),
  bannerImageUrl: text('banner_image_url').default('').notNull(),
  trailerUrl: text('trailer_url').default(''),
  developmentStatus: text('development_status').default('In Development').notNull(),
  progressPercent: integer('progress_percent').default(0).notNull(),
  genres: jsonb('genres').$type<string[]>().default([]).notNull(),
  platforms: jsonb('platforms').$type<string[]>().default([]).notNull(),
  gameModes: jsonb('game_modes').$type<string[]>().default([]).notNull(),
  estimatedRelease: text('estimated_release').default('TBA'),
  developmentHistory: text('development_history').default(''),
  wishlistUrl: text('wishlist_url').default(''),
  socialLinks: jsonb('social_links').$type<SocialLinksMap>().default({}).notNull(),
  isFeatured: boolean('is_featured').default(false).notNull(),
  isPublished: boolean('is_published').default(false).notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  seoTitle: text('seo_title').default(''),
  seoDescription: text('seo_description').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 4. game_screenshots
export const gameScreenshots = pgTable('game_screenshots', {
  id: uuid('id').defaultRandom().primaryKey(),
  gameId: uuid('game_id')
    .references(() => games.id, { onDelete: 'cascade' })
    .notNull(),
  imageUrl: text('image_url').notNull(),
  caption: text('caption').default(''),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 5. game_features
export const gameFeatures = pgTable('game_features', {
  id: uuid('id').defaultRandom().primaryKey(),
  gameId: uuid('game_id')
    .references(() => games.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
});

// 6. blog_categories
export const blogCategories = pgTable('blog_categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  description: text('description').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 7. blog_posts
export const blogPosts = pgTable('blog_posts', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  excerpt: text('excerpt').notNull(),
  content: text('content').notNull(),
  featuredImageUrl: text('featured_image_url').default(''),
  videoEmbedUrl: text('video_embed_url').default(''),
  authorName: text('author_name').default('RexQuest Team').notNull(),
  categoryId: uuid('category_id').references(() => blogCategories.id, {
    onDelete: 'set null',
  }),
  relatedGameId: uuid('related_game_id').references(() => games.id, {
    onDelete: 'set null',
  }),
  status: text('status').default('draft').notNull(), // 'draft' | 'published' | 'scheduled'
  publishedAt: timestamp('published_at'),
  isFeatured: boolean('is_featured').default(false).notNull(),
  readingTimeMinutes: integer('reading_time_minutes').default(4).notNull(),
  seoTitle: text('seo_title').default(''),
  seoDescription: text('seo_description').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 8. blog_tags
export const blogTags = pgTable('blog_tags', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
});

// 9. blog_post_tags
export const blogPostTags = pgTable(
  'blog_post_tags',
  {
    postId: uuid('post_id')
      .references(() => blogPosts.id, { onDelete: 'cascade' })
      .notNull(),
    tagId: uuid('tag_id')
      .references(() => blogTags.id, { onDelete: 'cascade' })
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.postId, table.tagId] })],
);

// 10. development_updates
export const developmentUpdates = pgTable('development_updates', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  summary: text('summary').notNull(),
  content: text('content').notNull(),
  featuredImageUrl: text('featured_image_url').default(''),
  additionalImages: jsonb('additional_images').$type<string[]>().default([]).notNull(),
  videoEmbedUrl: text('video_embed_url').default(''),
  milestoneLabel: text('milestone_label').default('Devlog').notNull(),
  tags: jsonb('tags').$type<string[]>().default([]).notNull(),
  gameId: uuid('game_id').references(() => games.id, { onDelete: 'set null' }),
  isFeatured: boolean('is_featured').default(false).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  publishedAt: timestamp('published_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 11. media_assets
export const mediaAssets = pgTable('media_assets', {
  id: uuid('id').defaultRandom().primaryKey(),
  filename: text('filename').notNull(),
  originalName: text('original_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').default(0).notNull(),
  category: text('category').default('general').notNull(),
  altText: text('alt_text').default('').notNull(),
  url: text('url').notNull(),
  dataBase64: text('data_base64'),
  uploadedByUid: text('uploaded_by_uid').default('system').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 12. contact_submissions
export const contactSubmissions = pgTable('contact_submissions', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  inquiryType: text('inquiry_type').default('General').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').default('new').notNull(), // 'new' | 'read' | 'archived'
  ipHash: text('ip_hash').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 13. homepage_sections
export const homepageSections = pgTable('homepage_sections', {
  id: uuid('id').defaultRandom().primaryKey(),
  sectionKey: text('section_key').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle').default('').notNull(),
  description: text('description').default('').notNull(),
  isVisible: boolean('is_visible').default(true).notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  config: jsonb('config').$type<HomepageSectionConfig>().default({}).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const gamesRelations = relations(games, ({ many }) => ({
  screenshots: many(gameScreenshots),
  features: many(gameFeatures),
  updates: many(developmentUpdates),
  articles: many(blogPosts),
}));

export const gameScreenshotsRelations = relations(gameScreenshots, ({ one }) => ({
  game: one(games, {
    fields: [gameScreenshots.gameId],
    references: [games.id],
  }),
}));

export const gameFeaturesRelations = relations(gameFeatures, ({ one }) => ({
  game: one(games, {
    fields: [gameFeatures.gameId],
    references: [games.id],
  }),
}));

export const blogCategoriesRelations = relations(blogCategories, ({ many }) => ({
  posts: many(blogPosts),
}));

export const blogPostsRelations = relations(blogPosts, ({ one, many }) => ({
  category: one(blogCategories, {
    fields: [blogPosts.categoryId],
    references: [blogCategories.id],
  }),
  relatedGame: one(games, {
    fields: [blogPosts.relatedGameId],
    references: [games.id],
  }),
  postTags: many(blogPostTags),
}));

export const blogTagsRelations = relations(blogTags, ({ many }) => ({
  postTags: many(blogPostTags),
}));

export const blogPostTagsRelations = relations(blogPostTags, ({ one }) => ({
  post: one(blogPosts, {
    fields: [blogPostTags.postId],
    references: [blogPosts.id],
  }),
  tag: one(blogTags, {
    fields: [blogPostTags.tagId],
    references: [blogTags.id],
  }),
}));

export const developmentUpdatesRelations = relations(developmentUpdates, ({ one }) => ({
  game: one(games, {
    fields: [developmentUpdates.gameId],
    references: [games.id],
  }),
}));
