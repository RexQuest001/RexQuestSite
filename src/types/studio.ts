export interface SocialLinksMap {
  twitter?: string;
  youtube?: string;
  discord?: string;
  github?: string;
  bluesky?: string;
  itch?: string;
  steam?: string;
}

export interface StudioSettings {
  id: string;
  studioName: string;
  tagline: string;
  logoUrl: string | null;
  heroHeading: string;
  heroSubheading: string;
  heroBannerUrl: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaUrl: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaUrl: string;
  aboutShortIntro: string;
  whoWeAre: string;
  ourVision: string;
  ourMission: string;
  creativePhilosophy: string;
  whatWeCreate: string;
  developmentApproach: string;
  futureGoals: string;
  contactEmail: string;
  socialLinks: SocialLinksMap;
  footerDescription: string;
  copyrightText: string;
  seoDefaultTitle: string;
  seoDefaultDescription: string;
  updatedAt: string;
}

export interface StudioHighlightItem {
  discipline: string;
  title: string;
  description: string;
  imageUrl?: string;
}

export interface HomepageSection {
  id: string;
  sectionKey: string;
  title: string;
  subtitle: string;
  description: string;
  isVisible: boolean;
  sortOrder: number;
  config: {
    maxItems?: number;
    featuredSlugs?: string[];
    highlights?: StudioHighlightItem[];
    ctaLabel?: string;
    ctaUrl?: string;
  };
}

export type DevelopmentStatus =
  | 'Concept'
  | 'Pre-production'
  | 'In Development'
  | 'Early Access'
  | 'Coming Soon'
  | 'Released'
  | 'On Hold';

export interface GameScreenshot {
  id?: string;
  gameId?: string;
  imageUrl: string;
  caption: string;
  sortOrder?: number;
}

export interface GameFeature {
  id?: string;
  gameId?: string;
  title: string;
  description: string;
  sortOrder?: number;
}

export interface GameItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  coverImageUrl: string;
  bannerImageUrl: string;
  trailerUrl: string | null;
  developmentStatus: DevelopmentStatus;
  progressPercent: number;
  genres: string[];
  platforms: string[];
  gameModes: string[];
  estimatedRelease: string | null;
  developmentHistory: string | null;
  wishlistUrl: string | null;
  socialLinks: SocialLinksMap;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: string;
  updatedAt: string;
  screenshots?: GameScreenshot[];
  features?: GameFeature[];
}

export interface DevelopmentUpdate {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  featuredImageUrl: string | null;
  additionalImages: string[];
  videoEmbedUrl: string | null;
  milestoneLabel: string;
  tags: string[];
  gameId: string | null;
  gameTitle?: string | null;
  gameSlug?: string | null;
  gameStatus?: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface BlogTag {
  id: string;
  name: string;
  slug: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImageUrl: string | null;
  videoEmbedUrl: string | null;
  authorName: string;
  categoryId: string | null;
  categoryName?: string | null;
  categorySlug?: string | null;
  relatedGameId: string | null;
  gameTitle?: string | null;
  gameSlug?: string | null;
  gameCover?: string | null;
  gameStatus?: string | null;
  status: 'draft' | 'published' | 'scheduled';
  publishedAt: string | null;
  isFeatured: boolean;
  readingTimeMinutes: number;
  seoTitle: string | null;
  seoDescription: string | null;
  tags?: (BlogTag | string)[];
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  category: string;
  altText: string;
  url: string;
  uploadedByUid: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  inquiryType: 'General' | 'Business' | 'Collaboration' | 'Game Support';
  subject: string;
  message: string;
  status: 'new' | 'read' | 'archived';
  createdAt: string;
}

export interface UserProfile {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'editor' | 'user';
  avatarUrl: string | null;
  createdAt: string;
}
