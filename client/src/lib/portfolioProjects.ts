import { Project } from '@/src/types';

export const PORTFOLIO_PROJECTS: Project[] = [
  {
    _id: 'proj-petalfall-3d-game',
    title: 'PETALFALL — 3D Browser World, Battle Arena & Cashier Game',
    slug: 'petalfall-3d-game',
    description:
      'A zero-download 3D multiplayer browser game built collaboratively with an AI coding assistant—featuring Sakura Village exploration, the Sakura Grand Mall 3D Indian Rupee (₹) Cashier Simulator, and 15-player Hospital PVP & /DEAD 40-Kill TDM.',
    content: `Overview
PETALFALL is a playable 3D browser world built to run smoothly on both mobile and PC with zero downloads or installations. Combining social roleplay simulation with fast-paced multiplayer combat, players can seamlessly shift between exploring Sakura Village, running a bustling store checkout, or jumping straight into competitive arena matches.

Built With an AI Assistant
This project was designed, directed, playtested, and shipped by Dhaval in collaboration with an AI coding assistant—using modern AI-assisted development workflows to rapidly prototype 3D environments, refine game mechanics, tune mobile/PC controls, and iterate on multiplayer arenas from concept to live production. Source code is kept private.

Core Gameplay Modes
• Sakura Village 3D Open World: Explore an atmospheric cherry-blossom village environment directly inside the browser.
• Sakura Grand Mall & Indian Rupee (₹) Cashier Simulator: Step behind the counter in a first-person 3D mall experience, scan items, handle Indian Rupee (₹) transactions, and manage shoppers.
• Hospital PVP & /DEAD 40-Kill TDM: Drop into 15-player multiplayer skirmishes and high-tempo Team Deathmatch battles built for instant browser play.
• Cross-Device Playability: Optimized viewport, touch-friendly controls, and instant web launch on both smartphones and desktop browsers.

Play Free in Browser: https://petalfall-indol.vercel.app/`,
    thumbnail: '/images/projects/petalfall-game.jpg',
    tags: [
      '3D Browser Game',
      'AI-Assisted Build',
      'Multiplayer PVP',
      'WebGL',
      'Mobile & PC',
      'Zero-Download',
    ],
    category: '3D Game · AI-Assisted',
    liveUrl: 'https://petalfall-indol.vercel.app/',
    featured: true,
    createdAt: '2026-12-05T12:00:00.000Z',
  },
  {
    _id: 'proj-story-agent',
    title: 'StoryAgent — From Idea to Cinematic Universe',
    slug: 'story-agent',
    description:
      'An AI-powered cinematic storytelling and pre-production platform that transforms a one-line concept into a full narrative script, character bible, shot-by-shot scene library, Midjourney/Stable Diffusion prompts, and multilingual theatre scripts.',
    content: `Overview
"You don't just write stories… you direct them." StoryAgent turns a brief creative spark—such as a mysterious haunted haveli—into a structured pre-production suite ready for short films, theatre groups, content creators, and AI visual pipelines.

Key Capabilities
• Narrative Script Generation: Produces screenplay-style stories with clear dramatic structure, emotional beats, and cinematic pacing.
• Subject / Character Bible: Automatically fleshes out physical appearances, wardrobe details, personality traits, and behavioral expressions for every character.
• Shot-by-Shot Scene Library: Breaks the story into detailed visual shots specifying architecture style, lighting conditions, camera angles, and mood.
• Cinematic Prompt Generator: Outputs ready-to-use image prompts tailored for Midjourney and Stable Diffusion workflows.
• Drama Agent (Theatre Scripts): Generates stage scripts customized by topic, cast size, runtime, and language—supporting Hinglish, Hindi, and English.

Tech Stack
• Frontend & Framework: Next.js, TypeScript, Tailwind CSS
• AI Orchestration: Gemini AI + LangChain
• Deployment: Vercel

Repository: https://github.com/Dhaval1409/story-agent`,
    thumbnail: '/images/projects/story-agent.jpg',
    tags: [
      'Next.js',
      'TypeScript',
      'Gemini AI',
      'LangChain',
      'Tailwind CSS',
      'Vercel',
    ],
    category: 'AI & Storytelling',
    githubUrl: 'https://github.com/Dhaval1409/story-agent',
    liveUrl: 'https://story-agent-two.vercel.app',
    featured: true,
    createdAt: '2026-04-01T14:59:23.000Z',
  },
  {
    _id: 'proj-aria-ai-employee',
    title: 'Aria — AI Employee for Small Businesses',
    slug: 'aria-ai-employee',
    description:
      'An AI-powered virtual employee built for salons, clinics, restaurants, and local service providers to automate customer conversations, Telegram appointment bookings, slot availability, and daily multi-tenant operations.',
    content: `Overview
Small businesses frequently miss bookings because owners are busy serving customers, tracking schedules manually, or receiving enquiries after working hours. Aria acts as an always-on digital employee that handles customer messages conversationally and organizes bookings in one centralized workspace.

Core Capabilities
• Conversational Telegram Booking Bot: Each registered business gets an AI-powered Telegram assistant capable of answering customer enquiries, checking live time-slot availability, and booking appointments through natural dialogue.
• End-to-End Appointment Lifecycle: Create, inspect, reschedule, cancel, and mark appointments complete with real-time slot awareness.
• Multi-Turn AI Conversation Engine: Powered by a flexible LLM orchestration layer supporting Gemini, OpenRouter, and Groq models with conversational memory.
• Multi-Tenant Onboarding & Platform Admin: Guided business onboarding flow, isolated tenant dashboards, platform-wide metrics, registered business controls, and broadcast messaging.

Architecture & Engineering
Built as a full-stack TypeScript monorepo separating the web frontend (\`aiemp/\`) and backend API (\`aria-backend/\`), prioritizing reliable webhook handling, strict tenant isolation, and clean conversational state management.

Repository: https://github.com/Dhaval1409/Minor-Project`,
    thumbnail: '/images/projects/aria-ai-employee.jpg',
    tags: [
      'TypeScript',
      'Next.js',
      'Node.js',
      'Telegram Bot API',
      'Gemini / LLM',
      'Multi-Tenant SaaS',
    ],
    category: 'AI & Full-Stack',
    githubUrl: 'https://github.com/Dhaval1409/Minor-Project',
    liveUrl: 'https://minor-project-fronted.vercel.app/',
    featured: true,
    createdAt: '2026-11-27T13:34:33.000Z',
  },
  {
    _id: 'proj-screen-master',
    title: 'ScreenMaster — AI Screenplay Generation Studio',
    slug: 'screen-master',
    description:
      'An AI-powered screenplay generation and script-enhancement platform for filmmakers and writers, turning story concepts into industry-standard formatted screenplays with LangChain, Next.js, Prisma, and MongoDB.',
    content: `Overview
ScreenMaster empowers creators, screenwriters, and indie filmmakers to move from a raw story spark to a properly structured screenplay. Users can either generate original scripts from a prompt and target length, or upload existing rough drafts for AI-assisted restructuring and cinematic formatting.

Key Features
• Concept-to-Screenplay Pipeline: Generate structured multi-scene screenplays from a simple story idea, genre prompt, and desired script length.
• Existing Script Enhancement: Upload draft scripts to automatically clean up scene headings, dialogue pacing, action lines, and industry-standard screenplay formatting.
• Dedicated Prompt & Pipeline Layer: Modular prompt engineering workflows orchestrated with LangChain for consistent formatting and narrative continuity.
• Responsive Creator Workspace: Fast dark-friendly editorial interface designed for distraction-free reading, iteration, and script management.

Tech Stack
• Frontend & API: Next.js, TypeScript, Tailwind CSS, Next.js API Routes
• Database & ORM: MongoDB with Prisma ORM v5
• AI Processing: LangChain structured screenplay generation pipelines

Repository: https://github.com/Dhaval1409/screen-master`,
    thumbnail: '/images/projects/screen-master.jpg',
    tags: [
      'Next.js',
      'TypeScript',
      'LangChain',
      'Prisma v5',
      'MongoDB',
      'Tailwind CSS',
    ],
    category: 'AI & Creator Tools',
    githubUrl: 'https://github.com/Dhaval1409/screen-master',
    liveUrl: 'https://screen-master-topaz.vercel.app/',
    featured: true,
    createdAt: '2026-06-01T17:57:48.000Z',
  },
  {
    _id: 'proj-transitops-fleet',
    title: 'TransitOps — Modular Fleet Management System',
    slug: 'transitops-fleet-management',
    description:
      'Built for Odoo Hackathon 2026: a full-stack fleet operations platform enabling logistics teams to coordinate vehicles, drivers, trip dispatches, fuel logs, maintenance schedules, and financial expenses.',
    content: `Overview
TransitOps centralizes day-to-day logistics operations into a single modular ERP dashboard. Fleet managers can monitor vehicle availability, assign drivers to trips, log fuel and maintenance costs, and audit operational financials without juggling disconnected spreadsheets.

Key Modules & Capabilities
• Vehicle & Driver Registries: Full CRUD lifecycle management with real-time operational status tracking.
• Trip Dispatch Engine: End-to-end trip scheduling, vehicle-to-driver assignment, and status progression.
• Fuel, Maintenance & Expense Tracking: Per-vehicle fuel consumption logs, preventive maintenance records, and expense reporting for clear unit-economics visibility.
• Role-Protected Authentication: Secure JWT-based session handling with bcryptjs password hashing.

Modular Backend Architecture
The Express 5 TypeScript backend is organized around self-contained domain modules under \`src/modules/\` (auth, vehicles, drivers, trips, fuel, expenses, maintenance, financials) backed by Prisma ORM and a relational MySQL / MariaDB schema—making new business modules straightforward to plug in cleanly.

Tech Stack
• Frontend: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
• Backend: Node.js, Express 5 (TypeScript), Prisma ORM, MySQL / MariaDB, JWT Auth

Repository: https://github.com/Dhaval1409/odoo-2026`,
    thumbnail: '/images/projects/transitops-fleet.jpg',
    tags: [
      'Next.js 16',
      'React 19',
      'Express 5',
      'Prisma ORM',
      'MySQL',
      'TypeScript',
    ],
    category: 'Full-Stack ERP',
    githubUrl: 'https://github.com/Dhaval1409/odoo-2026',
    featured: true,
    createdAt: '2026-07-12T11:24:24.000Z',
  },
  {
    _id: 'proj-globetrotter-travel',
    title: 'GlobeTrotter — Multi-City Travel Planner',
    slug: 'globetrotter-travel-planner',
    description:
      'Built for the Odoo x LDCE Hackathon: a multi-city itinerary planner featuring stop-by-stop scheduling, categorized city activities, auto-generated day-by-day calendars, live budget alerts, and cloneable public trip links.',
    content: `Overview
GlobeTrotter streamlines multi-destination trip planning by unifying city stops, curated activities, calendar timelines, and live budget forecasting inside one collaborative full-stack application.

Key Features
• Multi-City Trip Builder: Create itineraries, add and reorder city stops, and manage date ranges smoothly.
• Categorized Activity Catalog: Discover and schedule activities across Sightseeing, Food, Adventure, Culture, and Relaxation directly onto specific stops and days.
• Auto-Generated Calendar View: Visual day-by-day trip schedule mapping every city and booked activity to its exact travel date.
• Live Budget Breakdown: Real-time cost tracking across stay, activities, transport, and meals, complete with per-day averages and over-budget warnings.
• Share & Clone Itineraries: Publish any trip via a public \`/share/[slug]\` link so friends can view it—or copy the full itinerary into their own account in one click.
• Admin Analytics Dashboard: Platform metrics tracking top cities, popular activities, user counts, and user management.

Tech Stack
• Frontend: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
• Backend: Node.js, Express, TypeScript, MongoDB, Mongoose, JWT Auth

Repository: https://github.com/Dhaval1409/Odoo-x-LDCE`,
    thumbnail: '/images/projects/globetrotter-travel.jpg',
    tags: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Express',
      'MongoDB',
      'Tailwind CSS 4',
    ],
    category: 'Full-Stack Web',
    githubUrl: 'https://github.com/Dhaval1409/Odoo-x-LDCE',
    liveUrl: 'https://glob-fronted.vercel.app/',
    featured: true,
    createdAt: '2026-06-18T10:00:00.000Z',
  },
  {
    _id: 'proj-wanderlust-travel',
    title: 'Wanderlust — Travel Stay & Reviews Platform',
    slug: 'wanderlust-travel-platform',
    description:
      'A full-stack travel listing marketplace built with Node.js, Express, MongoDB, and EJS featuring Passport.js authentication, Cloudinary image hosting, Joi schema validation, owner authorization, and verified guest reviews.',
    content: `Overview
Wanderlust is a classic MVC full-stack web application where travelers can discover curated stays worldwide, publish their own property listings with high-resolution imagery, and leave rated community reviews.

Key Features
• Session Authentication & Authorization: Secure signup, login, and logout powered by Passport.js (\`passport-local-mongoose\`), backed by persistent MongoDB sessions (\`connect-mongo\`) and owner-only edit/delete route guards.
• Full CRUD Property Listings: Create, browse, update, and manage listings complete with pricing, location, country metadata, and cloud-hosted cover photography via Multer and Cloudinary.
• Community Ratings & Reviews: Authenticated users can publish 1–5 star ratings and detailed stay reviews, with strict author-only deletion checks.
• Server-Side Validation & Flash UX: Joi validation schemas protect every listing and review endpoint against malformed inputs, paired with clean flash notifications for user feedback.

Tech Stack
• Backend: Node.js, Express.js, MongoDB, Mongoose, Passport.js, Joi
• Storage & Media: Multer + Cloudinary cloud image uploads
• Frontend: EJS server-rendered views, Bootstrap, CSS, JavaScript

Repository: https://github.com/Dhaval1409/MajorProject`,
    thumbnail: '/images/projects/wanderlust-travel.jpg',
    tags: [
      'Node.js',
      'Express.js',
      'MongoDB',
      'Cloudinary',
      'Passport.js',
      'EJS',
    ],
    category: 'Full-Stack Web',
    githubUrl: 'https://github.com/Dhaval1409/MajorProject',
    liveUrl: 'https://wanderlust-mlke.onrender.com/navbar',
    featured: false,
    createdAt: '2026-06-03T17:42:24.000Z',
  },
];

export function mergeWithPortfolioProjects(firestoreProjects: Project[]): Project[] {
  const bySlug = new Map<string, Project>();

  for (const project of PORTFOLIO_PROJECTS) {
    bySlug.set(project.slug.toLowerCase(), project);
  }

  // Firestore entries override built-in entries of the same slug so admin edits always win
  for (const project of firestoreProjects) {
    bySlug.set(project.slug.toLowerCase(), project);
  }

  return Array.from(bySlug.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function findPortfolioProjectBySlug(slug: string): Project | null {
  const normalized = decodeURIComponent(slug).toLowerCase().trim();
  return (
    PORTFOLIO_PROJECTS.find((p) => p.slug.toLowerCase() === normalized) || null
  );
}
