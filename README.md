# RexQuest — Independent Game Development Studio

Official full-stack studio website and content management system for **RexQuest**, built with React, TypeScript, Tailwind CSS, Express, Drizzle ORM, Cloud SQL (PostgreSQL), and Firebase Authentication.

## Architecture & Database Schema

The PostgreSQL schema in `src/db/schema.ts` defines 13 tables with UUID primary keys, foreign-key relationships, and timestamps:

1. `profiles` — Authenticated studio accounts & roles (`admin` / `user`) synced with Firebase Auth UID
2. `studio_settings` — Studio identity, hero banner & CTAs, About sections, contact email, social channels, footer, SEO defaults
3. `games` — Game portfolio entries, status, progress percentage, genres, platforms, modes, SEO metadata
4. `game_screenshots` — Ordered gameplay screenshots linked to `games`
5. `game_features` — Key game mechanics/features linked to `games`
6. `blog_categories` — Editorial categories (`Studio News`, `Development Diaries`, `Game Development`, `Gaming Articles`, `Tutorials`, `3D Modelling`, `Game Design`, `Technology`, `Announcements`)
7. `blog_posts` — Articles with draft/published/scheduled workflow, reading time, video embeds, and SEO metadata
8. `blog_tags` & `blog_post_tags` — Many-to-many article tagging
9. `development_updates` — Devlogs, milestones, screenshots, and video embeds linked to games
10. `media_assets` — Central PostgreSQL-backed media library with image upload serving (`/api/media/file/:id`)
11. `contact_submissions` — Validated, rate-limited contact form inbox
12. `homepage_sections` — Configurable homepage section visibility, titles, and studio highlights

## First Administrator Setup

1. Open `/admin` and click **Sign in with Google**.
2. The first user to sign in when zero administrators exist in `profiles` is automatically provisioned as the studio **admin**.
3. Optionally set `ADMIN_EMAIL` in server environment variables to explicitly designate the primary administrator email.
4. Additional accounts can be promoted or managed inside **Admin → Studio Settings → Authorized Accounts**.

## Scripts

- `npm run dev` — Starts the Express + Vite full-stack server on port `3000`
- `npm run build` — Compiles the production frontend bundle into `dist/`
- `npm run start` — Serves the production Express server and `dist/` bundle
- `npm run lint` — Runs TypeScript type-checking (`tsc --noEmit`)
