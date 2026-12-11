export type AILab = 'Google' | 'Anthropic' | 'OpenAI' | 'DeepSeek' | 'Meta' | 'xAI';

export type AIUseCase =
  | 'coding'
  | 'multimodal'
  | 'value'
  | 'reasoning'
  | 'realtime';

export interface AIModelEntry {
  id: string;
  lab: AILab;
  name: string;
  versionTag: string;
  releaseDate: string;
  releaseSort: string;
  status: 'Released' | 'Rolling Out' | 'Rumored';
  accessType: 'Proprietary API' | 'Open Weights + API' | 'Closed App / API';
  contextWindow: string;
  maxOutput: string;
  inputPriceUsd: number | null;
  outputPriceUsd: number | null;
  priceDisplay: string;
  benchmarkHighlight: string;
  score: number;
  bestFor: string;
  useCases: AIUseCase[];
  verdict: string;
  pros: string[];
  cons: string[];
  reviewSlug: string;
}

export const AI_MODEL_CATALOG: AIModelEntry[] = [
  {
    id: 'google-gemini-4-neon',
    lab: 'Google',
    name: 'Gemini 4 Neon',
    versionTag: 'Elemental Flagship All-Rounder',
    releaseDate: 'Nov 2026',
    releaseSort: '2026-11-20',
    status: 'Released',
    accessType: 'Proprietary API',
    contextWindow: '1M tokens',
    maxOutput: '1M tokens',
    inputPriceUsd: 3.0,
    outputPriceUsd: 15.0,
    priceDisplay: '$3 / $15',
    benchmarkHighlight: 'Top Coding Agent Index · 1M Output',
    score: 9.5,
    bestFor: 'Full-stack coding, frontend UI design taste & multimodal agents',
    useCases: ['coding', 'multimodal'],
    verdict: 'Best All-Rounder of Late 2026',
    pros: [
      'Rare 1M input AND 1M output context architecture handles huge repos in a single pass.',
      'Stands out for modern frontend UI design quality and crisp multi-step execution.',
      'Significantly cheaper than $8/$40 frontier rivals while trading blows at the top.',
    ],
    cons: [
      'Heavy deep-security or long-horizon algorithmic tasks can still justify Gemini 4 Carbon.',
    ],
    reviewSlug: 'gemini-4-neon-review-release-date-pricing-benchmarks-carbon-hydrogen-guide',
  },
  {
    id: 'anthropic-claude-sonnet-5-5',
    lab: 'Anthropic',
    name: 'Claude Sonnet 5.5',
    versionTag: 'claude-sonnet-5-5',
    releaseDate: 'Sep 28, 2026',
    releaseSort: '2026-09-28',
    status: 'Released',
    accessType: 'Proprietary API',
    contextWindow: '1M tokens',
    maxOutput: '128K tokens',
    inputPriceUsd: 2.0,
    outputPriceUsd: 10.0,
    priceDisplay: '$2 / $10',
    benchmarkHighlight: '70.6% Terminal-Bench 4.0 · 1,844 Elo',
    score: 9.4,
    bestFor: 'Everyday agentic coding, computer use & cached developer loops',
    useCases: ['coding', 'value'],
    verdict: 'Best Cost-to-Coding Ratio',
    pros: [
      'Over 30% faster and uses up to 30% fewer tokens than Sonnet 5.',
      'Cache reads dropped to $0.10/1M tokens—huge savings for IDE & repo agents.',
      'Lands just 2 Elo points behind Opus 5.5 (1,844 vs 1,846) on GDPval-AA v2.1.',
    ],
    cons: [
      'Cranking reasoning effort to "Max" increases token spend toward Opus-tier costs.',
    ],
    reviewSlug: 'claude-sonnet-5-5-review-release-date-pricing-benchmarks-coding-verdict',
  },
  {
    id: 'openai-gpt-6-2-astra',
    lab: 'OpenAI',
    name: 'GPT-6.2 Astra',
    versionTag: 'gpt-6.2-astra',
    releaseDate: 'Nov 17, 2026',
    releaseSort: '2026-11-17',
    status: 'Released',
    accessType: 'Proprietary API',
    contextWindow: '1.05M tokens',
    maxOutput: '128K tokens',
    inputPriceUsd: 8.0,
    outputPriceUsd: 40.0,
    priceDisplay: '$8 / $40',
    benchmarkHighlight: 'Top-3 Frontier Intelligence · Dynamic Effort',
    score: 8.9,
    bestFor: 'Graduate-level science, heavy document suites & visual/3D synthesis',
    useCases: ['reasoning', 'multimodal'],
    verdict: 'Heavy Scientific & Enterprise Engine',
    pros: [
      '20% cheaper per token than OpenAI’s prior top-tier pricing with $0.40 cached input.',
      'Selectable reasoning caps (medium, high, xhigh, max) boost tough math & science accuracy.',
    ],
    cons: [
      'Expensive at $8/$40 per 1M tokens compared to Sonnet 5.5 ($2/$10) and Gemini 4 Neon ($3/$15).',
      'Some developers report verbosity or stalls on extended autonomous software porting.',
    ],
    reviewSlug: 'openai-gpt-6-2-astra-sol-review-release-date-pricing-benchmarks-coding',
  },
  {
    id: 'openai-gpt-6-2-sol',
    lab: 'OpenAI',
    name: 'GPT-6.2 Sol',
    versionTag: 'gpt-6.2-sol',
    releaseDate: 'Nov 17, 2026',
    releaseSort: '2026-11-17',
    status: 'Released',
    accessType: 'Proprietary API',
    contextWindow: '1.05M tokens',
    maxOutput: '128K tokens',
    inputPriceUsd: 2.0,
    outputPriceUsd: 10.0,
    priceDisplay: '$2 / $10',
    benchmarkHighlight: '~93% Data Analysis · $0.10 Cache',
    score: 8.8,
    bestFor: 'High-volume production analytics, SQL & cost-controlled pipelines',
    useCases: ['value', 'coding'],
    verdict: 'Sharp Enterprise Workhorse',
    pros: [
      'Matches Sonnet 5.5’s $2/$10 pricing while retaining a 1.05M context window.',
      'Strong ~93% accuracy on analytical data benchmarks like Plotly.',
    ],
    cons: [
      'Less specialized for autonomous multi-file repo editing than Sonnet 5.5 or Gemini 4 Neon.',
    ],
    reviewSlug: 'openai-gpt-6-2-astra-sol-review-release-date-pricing-benchmarks-coding',
  },
  {
    id: 'google-gemini-4-carbon',
    lab: 'Google',
    name: 'Gemini 4 Carbon',
    versionTag: 'Heavy Engineering Tier',
    releaseDate: 'Nov 2026',
    releaseSort: '2026-11-15',
    status: 'Released',
    accessType: 'Proprietary API',
    contextWindow: '1M tokens',
    maxOutput: '1M tokens',
    inputPriceUsd: 4.0,
    outputPriceUsd: 20.0,
    priceDisplay: '$4 / $20',
    benchmarkHighlight: 'Deep Logic Chains & Cybersecurity',
    score: 9.2,
    bestFor: 'Long-horizon engineering, security audits & complex logic chains',
    useCases: ['reasoning', 'coding'],
    verdict: 'Half the Price of $8/$40 Flagships',
    pros: [
      'Purpose-built for rigorous multi-step engineering and security analysis.',
      'Half the input/output API price of GPT-6.2 Astra while keeping 1M output support.',
    ],
    cons: [
      'Slower and pricier than Gemini 4 Neon or Hydrogen for everyday chat/UI prompts.',
    ],
    reviewSlug: 'gemini-4-neon-review-release-date-pricing-benchmarks-carbon-hydrogen-guide',
  },
  {
    id: 'google-gemini-4-hydrogen',
    lab: 'Google',
    name: 'Gemini 4 Hydrogen',
    versionTag: 'Flash Successor · High Speed',
    releaseDate: 'Nov 2026',
    releaseSort: '2026-11-10',
    status: 'Released',
    accessType: 'Proprietary API',
    contextWindow: '1M tokens',
    maxOutput: '1M tokens',
    inputPriceUsd: 1.5,
    outputPriceUsd: 7.5,
    priceDisplay: '$1.50 / $7.50',
    benchmarkHighlight: '2.5x Faster than Gemini 3.8 Flash',
    score: 9.0,
    bestFor: 'Real-time consumer apps, Search AI Mode & fast terminal scripts',
    useCases: ['value', 'realtime'],
    verdict: 'Fastest Low-Latency All-Purpose Tier',
    pros: [
      'Runs ~2.5x faster than Gemini 3.8 Flash with huge terminal-coding gains.',
      'Lowest pricing in Google’s Gemini 4 elemental lineup.',
    ],
    cons: [
      'Complex architecture planning is still better served by Neon or Carbon.',
    ],
    reviewSlug: 'gemini-4-neon-review-release-date-pricing-benchmarks-carbon-hydrogen-guide',
  },
  {
    id: 'google-gemini-4-audio-live',
    lab: 'Google',
    name: 'Gemini 4 Audio Live',
    versionTag: 'Live & Live Translate',
    releaseDate: 'Dec 2026',
    releaseSort: '2026-12-05',
    status: 'Rolling Out',
    accessType: 'Proprietary API',
    contextWindow: 'Real-Time Stream',
    maxOutput: 'Native Speech',
    inputPriceUsd: null,
    outputPriceUsd: null,
    priceDisplay: 'Live API / App',
    benchmarkHighlight: '70+ Language Instant Speech + Vision',
    score: 9.1,
    bestFor: 'Voice assistants, live translation & smart eyewear grounding',
    useCases: ['multimodal', 'realtime'],
    verdict: 'New Standard for Real-Time Speech',
    pros: [
      'Combines conversational voice intelligence with live visual grounding.',
      'Translates over 70 languages fluidly in real time across app, API, and eyewear.',
    ],
    cons: [
      'Specialized for real-time audio/vision rather than batch text coding.',
    ],
    reviewSlug: 'google-gemini-4-audio-live-translate-cobalt-leaks-release-review-2026',
  },
  {
    id: 'anthropic-claude-opus-5-5',
    lab: 'Anthropic',
    name: 'Claude Opus 5.5',
    versionTag: 'Frontier Reasoning Lead',
    releaseDate: 'Sep 22, 2026',
    releaseSort: '2026-09-22',
    status: 'Released',
    accessType: 'Proprietary API',
    contextWindow: '1M tokens',
    maxOutput: '128K tokens',
    inputPriceUsd: null,
    outputPriceUsd: null,
    priceDisplay: 'Premium Tier',
    benchmarkHighlight: '1,846 GDPval-AA v2.1 Elo',
    score: 9.3,
    bestFor: 'Mission-critical architecture reviews & hardest software bugs',
    useCases: ['reasoning', 'coding'],
    verdict: 'Peak Frontier Ceiling (When Budget Allows)',
    pros: [
      'Top-of-chart 1,846 Elo on complex professional knowledge work.',
      'Deepest autonomous software engineering consistency in Anthropic’s stack.',
    ],
    cons: [
      'Sonnet 5.5 delivers ~99% of Opus 5.5’s score at much lower cost and higher speed.',
    ],
    reviewSlug: 'claude-sonnet-5-5-review-release-date-pricing-benchmarks-coding-verdict',
  },
  {
    id: 'deepseek-v4-flash',
    lab: 'DeepSeek',
    name: 'DeepSeek-V4 / V4.1-Flash',
    versionTag: 'Open-Weight MoE + Thinking',
    releaseDate: 'Late 2026',
    releaseSort: '2026-11-05',
    status: 'Released',
    accessType: 'Open Weights + API',
    contextWindow: 'Long Context MoE',
    maxOutput: 'Native Thinking',
    inputPriceUsd: 0.4,
    outputPriceUsd: 1.2,
    priceDisplay: 'Ultra-Low / Open',
    benchmarkHighlight: '#1 Open-Weight Coding Volume on OpenRouter',
    score: 9.1,
    bestFor: 'Self-hosted reasoning, indie coding agents & budget scale',
    useCases: ['value', 'coding'],
    verdict: 'Unbeatable Open-Weight Economics',
    pros: [
      'Dominates open-weight coding traffic on OpenRouter thanks to ultra-low inference costs.',
      'Efficient MoE architecture with native thinking mode ready for self-hosting.',
    ],
    cons: [
      'Multimodal vision/audio breadth trails closed suites like Gemini 4.',
    ],
    reviewSlug: 'deepseek-v4-meta-llama-4-xai-grok-4-7-review-comparison-december-2026',
  },
  {
    id: 'xai-grok-4-7',
    lab: 'xAI',
    name: 'Grok 4.7 (Grok 4 Family)',
    versionTag: 'Real-Time Research & SuperGrok',
    releaseDate: 'Late 2026',
    releaseSort: '2026-11-28',
    status: 'Released',
    accessType: 'Closed App / API',
    contextWindow: 'Extended Context',
    maxOutput: 'Agentic Research',
    inputPriceUsd: null,
    outputPriceUsd: null,
    priceDisplay: 'SuperGrok / API',
    benchmarkHighlight: 'Live X Stream + Multi-Step Research',
    score: 8.7,
    bestFor: 'Breaking news synthesis, live social sentiment & unfiltered chat',
    useCases: ['realtime', 'reasoning'],
    verdict: 'Best Live Social & Breaking-News AI',
    pros: [
      'Native live access to real-time X posts and breaking developments.',
      'Strong multi-step research synthesis for fast-moving topics.',
    ],
    cons: [
      'Less deeply embedded in enterprise cloud coding workflows than Claude or Gemini.',
    ],
    reviewSlug: 'deepseek-v4-meta-llama-4-xai-grok-4-7-review-comparison-december-2026',
  },
  {
    id: 'meta-llama-4-muse',
    lab: 'Meta',
    name: 'Llama 4 & Muse Family',
    versionTag: 'Open-Weight + Meta AI Dual Track',
    releaseDate: '2026 Rollout',
    releaseSort: '2026-10-15',
    status: 'Released',
    accessType: 'Open Weights + API',
    contextWindow: 'Massive Context',
    maxOutput: 'Multimodal Open',
    inputPriceUsd: 0.0,
    outputPriceUsd: 0.0,
    priceDisplay: 'Open Weights (Free)',
    benchmarkHighlight: 'On-Prem Fine-Tuning + Billions of App Users',
    score: 8.6,
    bestFor: 'Private on-premise deployment, custom fine-tuning & multilingual apps',
    useCases: ['value', 'multimodal'],
    verdict: 'Enterprise Open-Source Backbone',
    pros: [
      'Gold standard for secure on-premise deployment and custom domain fine-tuning.',
      'Backed by Meta’s massive ecosystem across WhatsApp, Instagram, and cloud hosts.',
    ],
    cons: [
      'Meta’s split between open Llama and proprietary Muse models adds roadmap uncertainty.',
    ],
    reviewSlug: 'deepseek-v4-meta-llama-4-xai-grok-4-7-review-comparison-december-2026',
  },
];

export const TASK_RECOMMENDATIONS: {
  id: AIUseCase;
  label: string;
  headline: string;
  winnerId: string;
  runnerUpId: string;
  why: string;
}[] = [
  {
    id: 'coding',
    label: 'Coding & IDE Agents',
    headline: 'Best AI for Software Engineering & Repo Agents',
    winnerId: 'anthropic-claude-sonnet-5-5',
    runnerUpId: 'google-gemini-4-neon',
    why: 'Claude Sonnet 5.5 hits 70.6% on Terminal-Bench 4.0 at $2/$10 with $0.10 cached reads—while Gemini 4 Neon shines when you need 1M output tokens and top-tier frontend UI craft.',
  },
  {
    id: 'multimodal',
    label: 'Frontend UI & Multimodal',
    headline: 'Best AI for Web Design, Vision & Live Audio',
    winnerId: 'google-gemini-4-neon',
    runnerUpId: 'google-gemini-4-audio-live',
    why: 'Gemini 4 Neon leads developer reviews for visual taste, multimodal grounding, and single-pass full-app code generation, paired with Gemini 4 Audio Live for 70+ language voice.',
  },
  {
    id: 'value',
    label: 'Low Cost & Self-Hosting',
    headline: 'Best High-Volume & Budget AI Models',
    winnerId: 'deepseek-v4-flash',
    runnerUpId: 'google-gemini-4-hydrogen',
    why: 'DeepSeek-V4 / V4.1-Flash dominates open-weight coding value on OpenRouter, while Google’s Gemini 4 Hydrogen ($1.50/$7.50) runs 2.5x faster than 3.8 Flash for cloud APIs.',
  },
  {
    id: 'reasoning',
    label: 'Deep Research & Science',
    headline: 'Best AI for Heavy Logic, Security & Papers',
    winnerId: 'google-gemini-4-carbon',
    runnerUpId: 'openai-gpt-6-2-astra',
    why: 'Gemini 4 Carbon ($4/$20) gives deep engineering logic at half the cost of GPT-6.2 Astra ($8/$40), while Astra’s Max effort mode pushes ceiling scores on graduate science benchmarks.',
  },
  {
    id: 'realtime',
    label: 'Live News & Voice',
    headline: 'Best AI for Breaking Updates & Instant Speech',
    winnerId: 'xai-grok-4-7',
    runnerUpId: 'google-gemini-4-audio-live',
    why: 'Grok 4.7 taps directly into live X streams for minute-by-minute news tracking, while Gemini 4 Audio Live leads zero-lag conversational translation across 70+ languages.',
  },
];
