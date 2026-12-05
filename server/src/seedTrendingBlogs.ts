import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Blog } from './models/Blog';

dotenv.config();

export const TRENDING_BLOG_SEED = [
  {
    title: 'Agentic AI Workflows in 2026: How Autonomous Coding & Multi-Agent Systems Actually Work',
    slug: 'agentic-ai-workflows-2026-engineering-guide',
    summary:
      'Move beyond single-prompt chatbots. Explore how production engineering teams design reliable tool-calling loops, Model Context Protocol (MCP) connectors, and deterministic guardrails for multi-agent workflows.',
    category: 'tech',
    coverImage:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=80',
    tags: ['AI Agents', 'MCP', 'LLM Architecture', 'TypeScript', 'Automation'],
    relatedSlugs: [
      'edge-ai-small-language-models-webgpu',
      'nextjs-16-react-19-server-actions-performance',
    ],
    status: 'published',
    readTime: '7 min read',
    content:
      'Software engineering crossed an inflection point over the past year as teams shifted from single-prompt chat helpers to goal-directed agent loops with typed tool contracts, Model Context Protocol (MCP) connectors, and deterministic verification gates.',
  },
  {
    title: 'Next.js 16 & React 19 in Production: Server Components, Streaming, and Edge Caching Patterns',
    slug: 'nextjs-16-react-19-server-actions-performance',
    summary:
      'A practical field guide to shipping blazing-fast full-stack React applications with Next.js 16, React 19 actions, fine-grained Suspense boundaries, and zero-waterfall data fetching.',
    category: 'tech',
    coverImage:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1400&q=80',
    tags: ['Next.js 16', 'React 19', 'Web Performance', 'Full-Stack', 'TypeScript'],
    relatedSlugs: [
      'local-first-web-apps-sync-engines-2026',
      'agentic-ai-workflows-2026-engineering-guide',
    ],
    status: 'published',
    readTime: '6 min read',
    content:
      'With React 19 and Next.js 16, colocalizing async data queries inside Server Components, streaming dynamic islands with Suspense, and using optimistic actions removes waterfalls and trims client bundles.',
  },
  {
    title: 'Why Local-First Web Apps Are Winning: CRDTs, Sync Engines, and Instant-Response UX',
    slug: 'local-first-web-apps-sync-engines-2026',
    summary:
      'Spinners are out. Discover how modern productivity tools achieve sub-16ms interactions, offline resilience, and seamless multi-device collaboration using local-first sync engines.',
    category: 'tech',
    coverImage:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1400&q=80',
    tags: ['Local-First', 'CRDTs', 'Sync Engines', 'Frontend Architecture', 'UX'],
    relatedSlugs: [
      'nextjs-16-react-19-server-actions-performance',
      'system-design-interview-playbook-2026',
    ],
    status: 'published',
    readTime: '6 min read',
    content:
      'Local-first web apps read and write directly against an embedded client store, applying mutations at memory speed while CRDT-backed sync engines reconcile multi-device edits seamlessly in the background.',
  },
  {
    title: 'On-Device AI & WebGPU: Running Quantized Small Language Models Directly in the Browser',
    slug: 'edge-ai-small-language-models-webgpu',
    summary:
      'Zero API latency, total data privacy, and zero per-token inference bills—learn how 4-bit quantized SLMs and WebGPU compute shaders are turning everyday browsers into local AI engines.',
    category: 'tech',
    coverImage:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80',
    tags: ['WebGPU', 'Edge AI', 'SLMs', 'Privacy', 'Machine Learning'],
    relatedSlugs: [
      'agentic-ai-workflows-2026-engineering-guide',
      'local-first-web-apps-sync-engines-2026',
    ],
    status: 'published',
    readTime: '5 min read',
    content:
      '4-bit quantized Small Language Models running over WebGPU enable private, zero-latency autocomplete, classification, and local semantic search inside a Web Worker while reserving cloud models for complex reasoning.',
  },
  {
    title: 'System Design Interview Playbook 2026: Distributed Rate Limiters, Queues & Sharding Explained',
    slug: 'system-design-interview-playbook-2026',
    summary:
      'Master the building blocks behind modern large-scale backend interviews: sliding-window rate limiting, event-driven queues, consistent hashing, and realistic back-of-the-envelope capacity math.',
    category: 'study',
    coverImage:
      'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1400&q=80',
    tags: ['System Design', 'Distributed Systems', 'CS Study', 'Interviews', 'Backend'],
    relatedSlugs: [
      'dsa-pattern-mastery-graphs-dp-sliding-window',
      'local-first-web-apps-sync-engines-2026',
    ],
    status: 'published',
    readTime: '8 min read',
    content:
      'Learn how to choose between Token Bucket and Sliding Window rate limiters, decouple traffic spikes with durable message queues and DLQs, and balance storage with consistent hashing and virtual nodes.',
  },
  {
    title: 'DSA Pattern Mastery: 7 Core Problem-Solving Templates That Unlock 80% of Coding Interviews',
    slug: 'dsa-pattern-mastery-graphs-dp-sliding-window',
    summary:
      'Stop grinding random LeetCode questions blindly. Learn how to recognize and apply the 7 repeatable algorithmic templates—from Sliding Window and Monotonic Stacks to Topological Sort and State DP.',
    category: 'study',
    coverImage:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80',
    tags: ['DSA', 'Algorithms', 'Coding Interview', 'Computer Science', 'Study Guide'],
    relatedSlugs: [
      'system-design-interview-playbook-2026',
      'nextjs-16-react-19-server-actions-performance',
    ],
    status: 'published',
    readTime: '7 min read',
    content:
      'Master Sliding Window, Two Pointers, Monotonic Stack, Fast & Slow Pointers, Merge Intervals, Graph Topological Sort, and State-Transition Dynamic Programming to solve unseen coding problems systematically.',
  },
  {
    title: '2026 K-Drama Renaissance: The Most Anticipated Series, Returning Stars, and Genre Twists',
    slug: 'kdrama-2026-watchlist-cast-chemistry-breakdown',
    summary:
      'From high-stakes legal mysteries to nostalgic slice-of-life romances, here is our curated breakdown of the breakout K-Dramas, powerhouse lead pairings, and storytelling shifts dominating 2026 watchlists.',
    category: 'drama',
    coverImage:
      'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1400&q=80',
    tags: ['K-Drama', '2026 Watchlist', 'Cast Breakdown', 'Korean TV', 'Entertainment'],
    relatedSlugs: [
      'slow-burn-thriller-kdramas-writing-anatomy',
      'sci-fi-cinema-2026-practical-vfx-imax-revival',
    ],
    status: 'published',
    readTime: '6 min read',
    content:
      '2026 K-Dramas blend hybrid genre storytelling, feature-film directors bringing cinematic lighting to weekly television, and bold new lead pairings anchored by rich emotional character arcs.',
  },
  {
    title: 'Inside the Slow-Burn K-Drama Thriller: Why 12-Episode Limited Runs Changed Prestige TV',
    slug: 'slow-burn-thriller-kdramas-writing-anatomy',
    summary:
      'Goodbye mid-season filler. See how compact 8-to-12 episode structures elevated Korean psychological thrillers into tightly wound masterclasses in tension, misdirection, and payoff.',
    category: 'drama',
    coverImage:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1400&q=80',
    tags: ['K-Drama', 'Thrillers', 'Screenwriting', 'Limited Series', 'TV Analysis'],
    relatedSlugs: [
      'kdrama-2026-watchlist-cast-chemistry-breakdown',
      'indian-pan-cinema-global-box-office-wave',
    ],
    status: 'published',
    readTime: '5 min read',
    content:
      'Moving from 16 episodes to tight 8–12 episode limited runs eliminated filler subplots, sharpened midpoint twists, and turned modern Korean thrillers into must-watch prestige television.',
  },
  {
    title: 'The Return of Practical Sci-Fi Cinema: Why IMAX 70mm & Tactile World-Building Dominate Box Office',
    slug: 'sci-fi-cinema-2026-practical-vfx-imax-revival',
    summary:
      'Audiences have grown weary of weightless green-screen spectacle. Here is why directors championing practical sets, real locations, and large-format IMAX projection are winning 2026 cinema.',
    category: 'movies',
    coverImage:
      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1400&q=80',
    tags: ['Cinema', 'IMAX', 'Sci-Fi Movies', 'VFX', 'Film Direction'],
    relatedSlugs: [
      'indian-pan-cinema-global-box-office-wave',
      'kdrama-2026-watchlist-cast-chemistry-breakdown',
    ],
    status: 'published',
    readTime: '6 min read',
    content:
      'Practical sets, real location lighting, tactile miniatures, and IMAX 70mm / Dolby Atmos presentation have restored theatrical event cinema and rewarded filmmakers who prioritize physical craft.',
  },
  {
    title: 'From Mythic Epics to Neo-Noir Thrillers: How Indian Cinema Is Redefining Global Box Office Scale',
    slug: 'indian-pan-cinema-global-box-office-wave',
    summary:
      'Regional boundaries have dissolved. Explore how ambitious visual world-building, powerhouse background scores, and razor-tight Malayalam, Tamil, Telugu, and Hindi filmmaking are capturing worldwide audiences.',
    category: 'movies',
    coverImage:
      'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1400&q=80',
    tags: ['Indian Cinema', 'Box Office', 'Pan-India', 'Filmmaking', 'Global Movies'],
    relatedSlugs: [
      'sci-fi-cinema-2026-practical-vfx-imax-revival',
      'slow-burn-thriller-kdramas-writing-anatomy',
    ],
    status: 'published',
    readTime: '6 min read',
    content:
      'Indian cinema is thriving globally by uniting grand mythic and sci-fi world-building with lean regional neo-noir thrillers and unforgettable orchestral and synth-folk scores.',
  },
];

async function runSeed() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('Set MONGO_URI before running the seed script.');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  for (const post of TRENDING_BLOG_SEED) {
    await Blog.updateOne({ slug: post.slug }, { $setOnInsert: post }, { upsert: true });
  }
  console.log(`Seeded ${TRENDING_BLOG_SEED.length} trending blog posts.`);
  await mongoose.disconnect();
}

if (require.main === module) {
  runSeed().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
