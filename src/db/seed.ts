import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  blogCategories,
  blogPosts,
  blogPostTags,
  blogTags,
  developmentUpdates,
  gameFeatures,
  games,
  gameScreenshots,
  homepageSections,
  mediaAssets,
  studioSettings,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      console.error('Database seed check failed:', err);
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const existingSettings = await db.select({ id: studioSettings.id }).from(studioSettings).limit(1);
  if (existingSettings.length > 0) {
    return;
  }

  // 1. Studio Settings
  await db.insert(studioSettings).values({
    studioName: 'RexQuest',
    tagline: 'Crafting original worlds, tactile mechanics, and focused interactive experiences.',
    logoUrl: '',
    heroHeading: 'Words to lose yourself in',
    heroSubheading:
      'RexQuest is an independent game development studio building atmospheric action, exploration, and puzzle-narrative games—documenting every prototype, sculpt, and system openly.',
    heroBannerUrl: '/src/assets/images/hero_rexquest_studio_1797588071102.jpg',
    heroPrimaryCtaLabel: 'Explore Our Games',
    heroPrimaryCtaUrl: '/games',
    heroSecondaryCtaLabel: 'About RexQuest',
    heroSecondaryCtaUrl: '/about',
    aboutShortIntro:
      'RexQuest is an independent game development studio dedicated to creating original intellectual properties with responsive controls, cohesive art direction, and deeply interactive worlds. We prototype early, test relentlessly, and share our behind-the-scenes process openly.',
    whoWeAre:
      'RexQuest is an independent game development studio focused on building original games from the ground up. Rather than chasing fleeting trends, we concentrate on projects where tight player agency, distinct visual worlds, and memorable character design reinforce one another.',
    ourVision:
      'We envision a slate of focused, handcrafted games that respect players’ curiosity—worlds that feel tactile and mysterious without relying on bloated filler or repetitive busywork.',
    ourMission:
      'Our mission is to design, engineer, and ship original games while maintaining an open creative journal that shares our real challenges in gameplay programming, 3D art, level architecture, and systems design.',
    creativePhilosophy:
      'Every project at RexQuest begins as a playable graybox prototype. If moving, observing, and interacting feels satisfying in unadorned primitive geometry, we know the foundation can carry rich environmental storytelling, character work, and atmosphere.',
    whatWeCreate:
      'We develop original PC and console titles spanning tactical action RPGs, physics-driven exploration adventures, and atmospheric puzzle-narrative experiences—alongside custom shaders, tooling, and technical art studies.',
    developmentApproach:
      'Our production pipeline blends disciplined iterative prototyping with modular 3D environment construction, custom gameplay tooling, and transparent milestone devlogs.',
    futureGoals:
      'Our immediate focus is advancing our active slate of titles through vertical slice and production milestones while expanding our engineering and art articles for fellow developers and players.',
    contactEmail: 'hello@rexquest.studio',
    socialLinks: {
      twitter: 'https://x.com',
      youtube: 'https://youtube.com',
      discord: 'https://discord.com',
      github: 'https://github.com',
      bluesky: 'https://bsky.app',
      itch: 'https://itch.io',
    },
    footerDescription:
      'Independent game development studio creating original games, interactive worlds, and open engineering devlogs.',
    copyrightText: '© 2026 RexQuest Studio. All rights reserved.',
    seoDefaultTitle: 'RexQuest — Independent Game Development Studio',
    seoDefaultDescription:
      'Official home of RexQuest, an independent game development studio building original worlds, gameplay systems, and transparent devlogs.',
  });

  // 2. Homepage Sections
  await db.insert(homepageSections).values([
    {
      sectionKey: 'hero',
      title: 'RexQuest Studio',
      subtitle: 'Independent Game Development Studio',
      description: 'Original games, tactile mechanics, and transparent development.',
      isVisible: true,
      sortOrder: 1,
      config: { maxItems: 1 },
    },
    {
      sectionKey: 'featured_games',
      title: 'Games in Production',
      subtitle: 'Active Slate',
      description:
        'Original worlds currently being designed, prototyped, and built inside RexQuest.',
      isVisible: true,
      sortOrder: 2,
      config: { maxItems: 3 },
    },
    {
      sectionKey: 'about_studio',
      title: 'Built Around Craft & Curiosity',
      subtitle: 'The Studio',
      description:
        'How RexQuest approaches gameplay prototyping, character creation, and world-building.',
      isVisible: true,
      sortOrder: 3,
      config: { ctaLabel: 'Read Studio Story', ctaUrl: '/about' },
    },
    {
      sectionKey: 'latest_updates',
      title: 'Latest Development Updates',
      subtitle: 'Inside Production',
      description:
        'Milestones, technical experiments, character studies, and environment progress straight from our active builds.',
      isVisible: true,
      sortOrder: 4,
      config: { maxItems: 3 },
    },
    {
      sectionKey: 'studio_highlights',
      title: 'Core Studio Disciplines',
      subtitle: 'What We Build',
      description:
        'Every RexQuest project is shaped across six interlocking pillars of craft.',
      isVisible: true,
      sortOrder: 5,
      config: {
        highlights: [
          {
            discipline: '01. Game Development',
            title: 'End-to-End Original Titles',
            description:
              'Taking original game concepts from rapid graybox prototypes through vertical slice and full production.',
            imageUrl: '/src/assets/images/hero_rexquest_studio_1797588071102.jpg',
          },
          {
            discipline: '02. 3D Modelling',
            title: 'Tactile Surface & Asset Craft',
            description:
              'Sub-D sculpting, clean quad topology, and physically grounded materials built for real-time frame budgets.',
            imageUrl: '/src/assets/images/devlog_character_rigging_1797588071264.jpg',
          },
          {
            discipline: '03. Character Creation',
            title: 'Readable Silhouettes & Rigs',
            description:
              'Designing expressive protagonists and adversaries whose posture, gear, and motion communicate identity instantly.',
            imageUrl: '/src/assets/images/game_ashfall_bastion_1797588069892.jpg',
          },
          {
            discipline: '04. Environment Design',
            title: 'Atmospheric World Architecture',
            description:
              'Modular architectural kits paired with deliberate lighting contrast to guide navigation without intrusive HUD markers.',
            imageUrl: '/src/assets/images/devlog_environment_greybox_1797588072803.jpg',
          },
          {
            discipline: '05. Gameplay Programming',
            title: 'Responsive Systems & Physics',
            description:
              'Deterministic combat hitboxes, custom movement controllers, and simulation-driven traversal mechanics.',
            imageUrl: '/src/assets/images/game_driftline_echo_1797588070692.jpg',
          },
          {
            discipline: '06. Creative Experimentation',
            title: 'Prototypes & Mechanics Labs',
            description:
              'Focused mechanical sandboxes that test unconventional camera angles, puzzle grammars, and tactile interactions.',
            imageUrl: '/src/assets/images/game_hollow_meridian_1797588071686.jpg',
          },
        ],
      },
    },
    {
      sectionKey: 'latest_articles',
      title: 'From the Studio Journal',
      subtitle: 'Editorial & Notes',
      description:
        'Technical breakdowns, design essays, and behind-the-scenes reflections on making independent games.',
      isVisible: true,
      sortOrder: 6,
      config: { maxItems: 3 },
    },
  ]);

  // 3. Seed Built-in Media Assets
  await db.insert(mediaAssets).values([
    {
      filename: 'hero_rexquest_studio_1797588071102.jpg',
      originalName: 'hero_rexquest_studio.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 420000,
      category: 'studio',
      altText: 'Observatory perched on dark basalt cliffs at twilight',
      url: '/src/assets/images/hero_rexquest_studio_1797588071102.jpg',
      uploadedByUid: 'system',
    },
    {
      filename: 'game_ashfall_bastion_1797588069892.jpg',
      originalName: 'game_ashfall_bastion.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 410000,
      category: 'cover',
      altText: 'Armored sentinel facing the sunken forge citadel of Ashfall Bastion',
      url: '/src/assets/images/game_ashfall_bastion_1797588069892.jpg',
      uploadedByUid: 'system',
    },
    {
      filename: 'game_driftline_echo_1797588070692.jpg',
      originalName: 'game_driftline_echo.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 395000,
      category: 'cover',
      altText: 'Wind-glider skimming across a salt-flat canyon past kinetic relay monoliths',
      url: '/src/assets/images/game_driftline_echo_1797588070692.jpg',
      uploadedByUid: 'system',
    },
    {
      filename: 'game_hollow_meridian_1797588071686.jpg',
      originalName: 'game_hollow_meridian.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 405000,
      category: 'cover',
      altText: 'Flooded maritime clockwork lighthouse interior with brass astrolabe',
      url: '/src/assets/images/game_hollow_meridian_1797588071686.jpg',
      uploadedByUid: 'system',
    },
    {
      filename: 'devlog_character_rigging_1797588071264.jpg',
      originalName: 'devlog_character_rigging.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 350000,
      category: 'screenshot',
      altText: '3D clay character sculpt with clean quad wireframe topology overlay',
      url: '/src/assets/images/devlog_character_rigging_1797588071264.jpg',
      uploadedByUid: 'system',
    },
    {
      filename: 'devlog_environment_greybox_1797588072803.jpg',
      originalName: 'devlog_environment_greybox.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 380000,
      category: 'screenshot',
      altText: 'Modular stone courtyard transitioning from greybox geometry to textured lighting',
      url: '/src/assets/images/devlog_environment_greybox_1797588072803.jpg',
      uploadedByUid: 'system',
    },
  ]);

  // 4. Seed Blog Categories
  const categoryNames = [
    { name: 'Studio News', slug: 'studio-news', description: 'Updates on RexQuest projects and milestones.' },
    { name: 'Development Diaries', slug: 'development-diaries', description: 'First-hand reflections from inside active game production.' },
    { name: 'Game Development', slug: 'game-development', description: 'Production architecture, workflows, and engineering.' },
    { name: 'Gaming Articles', slug: 'gaming-articles', description: 'Thoughtful essays on interactive worlds and player craft.' },
    { name: 'Tutorials', slug: 'tutorials', description: 'Step-by-step guides on shaders, rigging, and gameplay code.' },
    { name: '3D Modelling', slug: '3d-modelling', description: 'Character sculpting, hard-surface props, and environment kits.' },
    { name: 'Game Design', slug: 'game-design', description: 'Combat pacing, level flow, and systems theory.' },
    { name: 'Technology', slug: 'technology', description: 'Rendering experiments, tools, and engine performance.' },
    { name: 'Announcements', slug: 'announcements', description: 'Official reveals, milestones, and roadmap notes.' },
  ];

  const insertedCategories = await db.insert(blogCategories).values(categoryNames).returning();
  const catBySlug = Object.fromEntries(insertedCategories.map((c) => [c.slug, c.id]));

  // 5. Seed Placeholder Games (2 In Development, 1 Upcoming)
  const [ashfall, driftline, hollow] = await db
    .insert(games)
    .values([
      {
        title: 'Ashfall Bastion',
        slug: 'ashfall-bastion',
        shortDescription:
          'A deliberate action-tactics RPG set within a sunken obsidian forge citadel where positioning, spear reach, and ember-powered stances decide every duel.',
        fullDescription:
          'Ashfall Bastion is RexQuest’s flagship action-tactics RPG currently in active production. Players descend through interconnected subterranean foundries, using deliberate stamina management, directional parries, and modular bronze weaponry to reclaim extinguished crucible shrines.\n\nBuilt around crisp frame-accurate combat feedback and atmospheric environmental storytelling, every encounter rewards spatial awareness and measured timing over frantic button mashing.',
        coverImageUrl: '/src/assets/images/game_ashfall_bastion_1797588069892.jpg',
        bannerImageUrl: '/src/assets/images/game_ashfall_bastion_1797588069892.jpg',
        trailerUrl: '',
        developmentStatus: 'In Development',
        progressPercent: 68,
        genres: ['Action RPG', 'Tactical Combat'],
        platforms: ['PC', 'Console'],
        gameModes: ['Single-player'],
        estimatedRelease: '2027 (Target)',
        developmentHistory:
          'Started as a two-week melee spacing prototype in early 2025 before expanding into a full modular citadel vertical slice featuring custom cloth physics and volumetric lighting.',
        wishlistUrl: '',
        socialLinks: {},
        isFeatured: true,
        isPublished: true,
        sortOrder: 1,
        seoTitle: 'Ashfall Bastion — Tactical Action RPG by RexQuest',
        seoDescription:
          'Explore Ashfall Bastion, an atmospheric action-tactics RPG in active development at RexQuest Studio.',
      },
      {
        title: 'Driftline Echo',
        slug: 'driftline-echo',
        shortDescription:
          'An atmospheric exploration and wind-physics adventure where you pilot a kinetic glider across sunlit salt canyons to re-align dormant relay towers.',
        fullDescription:
          'Driftline Echo pairs serene long-distance gliding with tactile mechanical maintenance. Riding thermal updrafts along towering red-stone mesas, you chart wind currents, repair weathered brass relay monoliths, and uncover fragments of an abandoned atmospheric network.\n\nDesigned around a custom aerodynamics model that treats every gust and canyon shear as a playable terrain feature.',
        coverImageUrl: '/src/assets/images/game_driftline_echo_1797588070692.jpg',
        bannerImageUrl: '/src/assets/images/game_driftline_echo_1797588070692.jpg',
        trailerUrl: '',
        developmentStatus: 'In Development',
        progressPercent: 45,
        genres: ['Exploration', 'Adventure'],
        platforms: ['PC'],
        gameModes: ['Single-player'],
        estimatedRelease: 'TBA',
        developmentHistory:
          'Originated from a physics sandbox testing lift-to-drag curves and procedural dust trails across expansive salt-flat terrain.',
        wishlistUrl: '',
        socialLinks: {},
        isFeatured: true,
        isPublished: true,
        sortOrder: 2,
        seoTitle: 'Driftline Echo — Wind-Physics Exploration Game by RexQuest',
        seoDescription:
          'Glide across vast salt-flat canyons and restore kinetic relay towers in Driftline Echo, currently in development at RexQuest.',
      },
      {
        title: 'Hollow Meridian',
        slug: 'hollow-meridian',
        shortDescription:
          'An upcoming puzzle-narrative mystery set inside a flooded maritime clockwork lighthouse filled with brass astrolabes and shifting tidal chambers.',
        fullDescription:
          'Hollow Meridian is an intimate, diorama-driven puzzle adventure taking place over a single stormbound night inside an abandoned coastal beacon. Manipulate interlocking gear trains, chart celestial alignments on carved stone maps, and drain flooded machinery rooms to uncover why the meridian bell fell silent.\n\nCurrently in pre-production as we refine the tactile dial-interaction system and interior water shaders.',
        coverImageUrl: '/src/assets/images/game_hollow_meridian_1797588071686.jpg',
        bannerImageUrl: '/src/assets/images/game_hollow_meridian_1797588071686.jpg',
        trailerUrl: '',
        developmentStatus: 'Coming Soon',
        progressPercent: 25,
        genres: ['Puzzle', 'Narrative'],
        platforms: ['PC', 'Mac'],
        gameModes: ['Single-player'],
        estimatedRelease: 'Upcoming',
        developmentHistory:
          'Conceived as a focused, self-contained mechanical puzzle box inspired by antique navigational instruments and maritime architecture.',
        wishlistUrl: '',
        socialLinks: {},
        isFeatured: true,
        isPublished: true,
        sortOrder: 3,
        seoTitle: 'Hollow Meridian — Upcoming Puzzle-Narrative Adventure by RexQuest',
        seoDescription:
          'Discover Hollow Meridian, an upcoming clockwork lighthouse mystery from RexQuest Studio.',
      },
    ])
    .returning();

  // Game Screenshots & Features
  await db.insert(gameScreenshots).values([
    {
      gameId: ashfall.id,
      imageUrl: '/src/assets/images/game_ashfall_bastion_1797588069892.jpg',
      caption: 'Obsidian causeway approach overlooking the primary sunken crucible.',
      sortOrder: 1,
    },
    {
      gameId: ashfall.id,
      imageUrl: '/src/assets/images/devlog_environment_greybox_1797588072803.jpg',
      caption: 'Modular stonework transition from architectural blockout to volumetric pass.',
      sortOrder: 2,
    },
    {
      gameId: ashfall.id,
      imageUrl: '/src/assets/images/devlog_character_rigging_1797588071264.jpg',
      caption: 'High-poly clay character sculpt and clean deformation topology pass.',
      sortOrder: 3,
    },
    {
      gameId: driftline.id,
      imageUrl: '/src/assets/images/game_driftline_echo_1797588070692.jpg',
      caption: 'Low-altitude pass between twin kinetic brass relay monoliths.',
      sortOrder: 1,
    },
    {
      gameId: hollow.id,
      imageUrl: '/src/assets/images/game_hollow_meridian_1797588071686.jpg',
      caption: 'Lower tidal chamber featuring the primary brass astrolabe mechanism.',
      sortOrder: 1,
    },
  ]);

  await db.insert(gameFeatures).values([
    {
      gameId: ashfall.id,
      title: 'Measured Spear & Shield Spacing',
      description:
        'Combat prioritizes weapon reach, recovery windows, and deliberate stance shifts over hyper-fast reflex spam.',
      sortOrder: 1,
    },
    {
      gameId: ashfall.id,
      title: 'Interconnected Forge Districts',
      description:
        'Unlock mechanical bridges, counterweight lifts, and shortcuts that loop back to restored ember braziers.',
      sortOrder: 2,
    },
    {
      gameId: ashfall.id,
      title: 'Diegetic World Feedback',
      description:
        'Minimal UI clutter—heat shimmer, weapon sparks, and armor posture communicate combat state directly in-world.',
      sortOrder: 3,
    },
    {
      gameId: driftline.id,
      title: 'Dynamic Wind & Thermal Simulation',
      description:
        'Read canyon ridges, rising heat plumes, and rotating relay vanes to sustain altitude without burning fuel.',
      sortOrder: 1,
    },
    {
      gameId: driftline.id,
      title: 'Tactile Cockpit & Wing Trim',
      description:
        'Adjust flap trim, ballast, and tether hooks mid-flight for razor-sharp canyon maneuvers.',
      sortOrder: 2,
    },
    {
      gameId: hollow.id,
      title: 'Physical Clockwork Mechanisms',
      description:
        'Every gear, counterweight, and brass dial obeys consistent mechanical logic across multi-floor puzzles.',
      sortOrder: 1,
    },
    {
      gameId: hollow.id,
      title: 'Tidal Water Elevation',
      description:
        'Flood and drain lower lighthouse vaults to open submerged passages and power hydraulic turbines.',
      sortOrder: 2,
    },
  ]);

  // 6. Seed 3 Development Updates
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  await db.insert(developmentUpdates).values([
    {
      title: 'Modular Forge Ruins & Volumetric Lighting Pass',
      slug: 'modular-forge-ruins-volumetric-lighting-pass',
      summary:
        'How we transitioned Ashfall Bastion’s outer courtyard from snapped greybox primitives into weathered stone arches lit by directional god-rays.',
      content:
        '## From Greybox Blockout to Atmospheric Stonework\n\nOver the past milestone we focused on proving that our modular architectural kit can scale across entire citadel districts without feeling repetitive.\n\n### Key Production Steps\n\n- Standardized column, stair, and arch snap increments on a 2-meter grid so level designers can iterate combat sightlines rapidly.\n- Built a tri-planar moss and soot blend shader that responds to world-space height and ambient occlusion.\n- Tuned volumetric fog scattering so warm ember shafts naturally draw the eye toward navigable archways.\n\nNext up, we are hooking up breakable stone cover props and dynamic point-light flicker tied to brazier intensity.',
      featuredImageUrl: '/src/assets/images/devlog_environment_greybox_1797588072803.jpg',
      additionalImages: ['/src/assets/images/game_ashfall_bastion_1797588069892.jpg'],
      videoEmbedUrl: '',
      milestoneLabel: 'Environment Art',
      tags: ['Environment Design', 'Lighting', 'Ashfall Bastion'],
      gameId: ashfall.id,
      isFeatured: true,
      isPublished: true,
      publishedAt: daysAgo(3),
    },
    {
      title: 'Traveler Rigging, Cloth Constraints & Clay Topology',
      slug: 'traveler-rigging-cloth-constraints-clay-topology',
      summary:
        'Refining clean quad edge-loops around shoulder armor and cloak folds so combat animations stay crisp from every camera angle.',
      content:
        '## Character Pipeline Progress\n\nGood combat readability starts long before animation curves—it begins in how silhouette plates separate against dark stone floors.\n\n### Topology & Deformation Focus\n\n- Re-topologized the cloak and satchel straps into clean quad strips for predictable real-time cloth simulation.\n- Added corrective twist joints along the forearm and collarbone to preserve volume during two-handed spear thrusts.\n- Tested clay-shaded turntable renders under harsh rim lighting to verify shape clarity before committing to final PBR textures.',
      featuredImageUrl: '/src/assets/images/devlog_character_rigging_1797588071264.jpg',
      additionalImages: [],
      videoEmbedUrl: '',
      milestoneLabel: 'Character Art',
      tags: ['3D Modelling', 'Rigging', 'Character Creation'],
      gameId: ashfall.id,
      isFeatured: true,
      isPublished: true,
      publishedAt: daysAgo(9),
    },
    {
      title: 'Wind-Glider Aerodynamics & Salt-Flat Horizon Shader',
      slug: 'wind-glider-aerodynamics-salt-flat-shader',
      summary:
        'Dialing in lift-to-drag responsiveness and procedural heat-haze over the endless salt canyon in Driftline Echo.',
      content:
        '## Making Air Currents Feel Physical\n\nIn Driftline Echo, the sky is not empty space—it is sculpted terrain. This month we rebuilt our wing-surface sampler to evaluate four distinct airfoils per frame.\n\n### What Changed in Build 0.4\n\n- Added localized canyon crosswinds around the brass relay monoliths.\n- Introduced subtle wingtip condensation ribbons that thicken as lift pressure spikes.\n- Tuned the salt-crust specular shader so sunlit ridges pop cleanly against the cobalt horizon.',
      featuredImageUrl: '/src/assets/images/game_driftline_echo_1797588070692.jpg',
      additionalImages: [],
      videoEmbedUrl: '',
      milestoneLabel: 'Gameplay Prototype',
      tags: ['Physics', 'Shaders', 'Driftline Echo'],
      gameId: driftline.id,
      isFeatured: true,
      isPublished: true,
      publishedAt: daysAgo(15),
    },
  ]);

  // 7. Seed Blog Tags & 3 Blog Posts
  const insertedTags = await db
    .insert(blogTags)
    .values([
      { name: 'Combat Design', slug: 'combat-design' },
      { name: '3D Pipeline', slug: '3d-pipeline' },
      { name: 'Prototyping', slug: 'prototyping' },
      { name: 'Level Architecture', slug: 'level-architecture' },
      { name: 'Game Feel', slug: 'game-feel' },
    ])
    .returning();
  const tagBySlug = Object.fromEntries(insertedTags.map((t) => [t.slug, t.id]));

  const [post1, post2, post3] = await db
    .insert(blogPosts)
    .values([
      {
        title: 'Designing Tactile Combat Weight Without Input Sluggishness',
        slug: 'designing-tactile-combat-weight-without-sluggishness',
        excerpt:
          'How we separate animation commitment from input responsiveness so heavy weapons feel authoritative rather than unresponsive.',
        content:
          '## The Paradox of Heavy Combat\n\nPlayers love weapons that feel like they carry real mass, yet nothing frustrates an action game faster than dropped inputs or sluggish movement.\n\n### Three Rules We Follow at RexQuest\n\n1. **Buffer early, commit late**: Allow attack and dodge inputs to queue cleanly inside the final 180 milliseconds of an animation recovery window.\n2. **Front-load silhouette anticipation**: A crisp 4-frame windup pose communicates weight far better than delaying the initial camera or footstep response.\n3. **Use micro hit-stop purposefully**: Freeze frames on impact—combined with sparks and directional knockback—sell armor density without locking player steering.\n\nBy measuring frame timings alongside player playtest feedback, we keep Ashfall Bastion’s combat both deliberate and sharp.',
        featuredImageUrl: '/src/assets/images/game_ashfall_bastion_1797588069892.jpg',
        videoEmbedUrl: '',
        authorName: 'RexQuest Design Team',
        categoryId: catBySlug['game-design'],
        relatedGameId: ashfall.id,
        status: 'published',
        publishedAt: daysAgo(5),
        isFeatured: true,
        readingTimeMinutes: 5,
        seoTitle: 'Designing Tactile Combat Weight Without Input Sluggishness | RexQuest',
        seoDescription:
          'Learn how RexQuest balances heavy animation commitment with responsive input buffering in Ashfall Bastion.',
      },
      {
        title: 'From Greybox Blockout to Final Stonework: Our Environment Pipeline',
        slug: 'from-greybox-blockout-to-final-stonework',
        excerpt:
          'A transparent look at the grid standards, kit modularity, and lighting passes that turn primitive blockouts into believable ruins.',
        content:
          '## Why Greybox Comes First\n\nJumping straight into high-resolution sculpting is one of the fastest ways to trap a level in awkward traversal metrics. At RexQuest, no hero asset enters production until the greybox floorplan plays cleanly.\n\n### Our Modular Kit Workflow\n\n- **Metric validation**: Every staircase pitch, doorway width, and ledge height is locked to character capsule clearances.\n- **Trim sheets & vertex blending**: A compact library of sculpted stone trims handles 70% of architectural edges before unique focal props are layered in.\n- **Value hierarchy pass**: Before final color grading, we inspect every chamber in monochrome luminance to verify the player’s path reads immediately.\n\nThis structured approach lets a focused indie team deliver expansive, atmospheric spaces sustainably.',
        featuredImageUrl: '/src/assets/images/devlog_environment_greybox_1797588072803.jpg',
        videoEmbedUrl: '',
        authorName: 'RexQuest Art Team',
        categoryId: catBySlug['3d-modelling'],
        relatedGameId: ashfall.id,
        status: 'published',
        publishedAt: daysAgo(12),
        isFeatured: true,
        readingTimeMinutes: 6,
        seoTitle: 'From Greybox Blockout to Final Stonework | RexQuest Journal',
        seoDescription:
          'How RexQuest builds modular 3D environments from gameplay blockout to volumetric lighting.',
      },
      {
        title: 'Why We Prototype Core Traversal Mechanics Before Writing Lore',
        slug: 'why-we-prototype-traversal-before-lore',
        excerpt:
          'World-building only resonates when it grows out of what the player actually does minute-to-minute.',
        content:
          '## Mechanics Shape the World\n\nWhen we began exploring Driftline Echo, we resisted writing an encyclopedia of backstory. Instead, we spent weeks in a flat canyon testing how a glider feels when banking through crosswinds.\n\n### Let Play Dictate Architecture\n\nOnce gliding felt joyful, every architectural question answered itself naturally: relay monoliths needed to sit on canyon rims so they double as wind-shear landmarks; salt flats stayed open and pale so thermal shadows read from two kilometers away.\n\nWhen lore and level mechanics solve the same problem, the world feels coherent from the very first frame.',
        featuredImageUrl: '/src/assets/images/game_driftline_echo_1797588070692.jpg',
        videoEmbedUrl: '',
        authorName: 'RexQuest Studio',
        categoryId: catBySlug['development-diaries'],
        relatedGameId: driftline.id,
        status: 'published',
        publishedAt: daysAgo(20),
        isFeatured: false,
        readingTimeMinutes: 4,
        seoTitle: 'Why We Prototype Core Traversal Mechanics Before Writing Lore | RexQuest',
        seoDescription:
          'RexQuest shares why mechanics-first prototyping leads to stronger world-building in independent games.',
      },
    ])
    .returning();

  await db.insert(blogPostTags).values([
    { postId: post1.id, tagId: tagBySlug['combat-design'] },
    { postId: post1.id, tagId: tagBySlug['game-feel'] },
    { postId: post2.id, tagId: tagBySlug['3d-pipeline'] },
    { postId: post2.id, tagId: tagBySlug['level-architecture'] },
    { postId: post3.id, tagId: tagBySlug['prototyping'] },
  ]);
}
