import { BlogPost, UpcomingRelease } from '@/src/types';

export const UPCOMING_RELEASES: UpcomingRelease[] = [
  {
    id: 'rel-01',
    title: 'Avengers: Doomsday',
    format: 'Hollywood',
    releaseDate: 'Dec 18, 2026',
    month: 'December 2026',
    directorOrCreator: 'Anthony & Joe Russo',
    cast: 'Robert Downey Jr., Pedro Pascal, Vanessa Kirby, Anthony Mackie',
    platform: 'Theatres / IMAX 3D',
    status: 'Confirmed',
    linkedSlug: 'avengers-doomsday-advance-booking-collection-reaction',
  },
  {
    id: 'rel-02',
    title: 'Dhurandhar: The Revenge (Dhurandhar 2)',
    format: 'Bollywood',
    releaseDate: 'Mar 2027 (Expected)',
    month: 'Q1 2027',
    directorOrCreator: 'Aditya Dhar',
    cast: 'Ranveer Singh, Sanjay Dutt, Akshaye Khanna, R. Madhavan',
    platform: 'Theatres Worldwide',
    status: 'Confirmed',
    linkedSlug: 'dhurandhar-2-everything-you-need-to-know',
  },
  {
    id: 'rel-03',
    title: 'Matrubhumi (OTT Premiere Window)',
    format: 'Bollywood',
    releaseDate: 'Jan 2027 (Expected)',
    month: 'January 2027',
    directorOrCreator: 'Ensemble Feature',
    cast: 'Lead Dramatic Ensemble',
    platform: 'Theatres Now · OTT TBA',
    status: 'Reported',
    linkedSlug: 'matrubhumi-movie-review-critics-audience-verdict',
  },
  {
    id: 'rel-04',
    title: 'Autumn Echoes (Episodes 5–16)',
    format: 'K-Drama',
    releaseDate: 'Every Sat–Sun',
    month: 'December 2026',
    directorOrCreator: 'Studio Dragon',
    cast: 'Seo Hyun-jin, Park Hae-soo, Lee Do-hyun',
    platform: 'Netflix · tvN',
    status: 'Confirmed',
    linkedSlug: 'autumn-echoes-kdrama-episode-by-episode-review',
  },
  {
    id: 'rel-05',
    title: 'Jade Pavilion Chronicles',
    format: 'C-Drama',
    releaseDate: 'Jan 14, 2027',
    month: 'January 2027',
    directorOrCreator: 'Lin Yufen',
    cast: 'Zhang Linghe, Bai Lu, Tan Jianci',
    platform: 'Youku · Viki · Netflix',
    status: 'Confirmed',
    linkedSlug: 'jade-pavilion-chronicles-cdrama-cast-watch-guide',
  },
  {
    id: 'rel-06',
    title: 'Tokyo Midnight Precinct',
    format: 'J-Drama',
    releaseDate: 'Feb 06, 2027',
    month: 'February 2027',
    directorOrCreator: 'TBS Prestige Unit',
    cast: 'Takeru Satoh, Hikari Mitsushima',
    platform: 'Netflix Global',
    status: 'Anticipated',
  },
];

export const TRENDING_BLOG_POSTS: BlogPost[] = [
  {
    _id: 'blog-matrubhumi-review',
    title: 'Matrubhumi Movie Review: Our Take, Popular YouTube Critics & Real Audience Reactions',
    slug: 'matrubhumi-movie-review-critics-audience-verdict',
    summary:
      'Does Matrubhumi live up to its emotional weight and theatrical scale? We compare our in-depth review with summarized perspectives from leading YouTube movie critics and opening-week audience reactions.',
    category: 'movies',
    subCategory: 'Bollywood Review',
    coverImage: '/images/matrubhumi-banner.jpg',
    galleryImages: [
      {
        url: '/images/matrubhumi-banner.jpg',
        caption: 'Fig. 1 — Wide twilight cinematography setting the emotional scale of Matrubhumi.',
      },
      {
        url: '/images/hero-cinema.jpg',
        caption: 'Fig. 2 — Large-format theatrical presentation elevates the film’s orchestral soundscape.',
      },
    ],
    tags: ['Matrubhumi', 'Bollywood Review', 'Critics vs Audience', 'Indian Cinema', 'Verdict'],
    relatedSlugs: [
      'avengers-doomsday-advance-booking-collection-reaction',
      'dhurandhar-2-everything-you-need-to-know',
    ],
    featured: true,
    rating: '4.1 / 5',
    releaseDate: 'December 2026',
    director: 'Period Drama Creative Unit',
    production: 'Theatrical Wide Release (Hindi + Pan-India Dubs)',
    pros: [
      'Commanding central performances that carry the quieter dramatic stretches effortlessly.',
      'Tactile practical production design and sweeping dusk-hour cinematography.',
      'A deeply moving third act that earns its emotional climax without feeling forced.',
    ],
    cons: [
      'The first 35 minutes spend a touch too long setting up secondary subplots.',
      'One mid-film musical montage slightly interrupts the rising dramatic tension.',
    ],
    audienceReaction:
      'Word of mouth from multiplex and single-screen audiences has been overwhelmingly positive. Viewers across Mumbai, Gujarat, and Delhi-NCR praised the film’s grounded patriotism, restraint over loud melodrama, and powerhouse climax, resulting in strong evening occupancy growth from Day 1 into the weekend.',
    finalVerdict:
      'Matrubhumi is a rare mainstream drama that trusts silence as much as spectacle. If you appreciate emotionally rich storytelling backed by grand theatrical craft, this is an easy big-screen recommendation.',
    boxOffice: {
      advanceBooking: 'Steady Pre-Sales · Strong Evening Walk-Ins',
      openingDay: 'Solid Theatrical Start with Rising WOM',
      worldwideTotal: 'Building Strong Weekend Momentum',
      audienceScore: '89% Positive Audience Sentiment',
      verdict: 'Worth Watching in Theatres',
    },
    reviewerComparisons: [
      {
        reviewerName: 'Our Editorial Review',
        channel: 'Site Verdict',
        opinion:
          'Richly textured filmmaking with outstanding lead acting and a resonant final 30 minutes despite a measured first act.',
        verdict: 'Worth Watching',
        rating: '4.1 / 5',
      },
      {
        reviewerName: 'Taran Adarsh (Summary)',
        channel: 'Trade Critic Perspective',
        opinion:
          'Highlighted the film’s emotional connect, strong writing in the second half, and family-audience appeal capable of sustaining long theatrical legs.',
        verdict: 'Engaging & Gripping',
        rating: '4.0 / 5',
        videoUrl: 'https://www.youtube.com/results?search_query=Matrubhumi+movie+review',
      },
      {
        reviewerName: 'BNFTV / PJ Explained Style Breakdown (Summary)',
        channel: 'YouTube Movie Reviewers',
        opinion:
          'Praised the layered character arcs and background score while noting that viewers expecting non-stop commercial action should brace for a slower dramatic burn.',
        verdict: 'Strong Drama, Slow Start',
        rating: '3.8 / 5',
        videoUrl: 'https://www.youtube.com/results?search_query=Matrubhumi+review+youtube',
      },
      {
        reviewerName: 'Filmi Indian / Shan Prasher Style Take (Summary)',
        channel: 'Mass & Entertainment Critics',
        opinion:
          'Appreciated the sincerity of performances and dialogue impact, pointing out a few predictable beats in the interval block that still land thanks to the score.',
        verdict: 'Heartfelt Theatrical Watch',
        rating: '3.9 / 5',
        videoUrl: 'https://www.youtube.com/results?search_query=Matrubhumi+public+review',
      },
    ],
    castMembers: [
      {
        name: 'Lead Protagonist',
        characterName: 'The Reluctant Defender',
        description:
          'Delivers a restrained, intensely human portrayal—anchoring every confrontation with quiet conviction rather than shouting.',
      },
      {
        name: 'Supporting Ensemble',
        characterName: 'Community Elders & Strategists',
        description:
          'Seasoned character actors lend lived-in authenticity to the village council and frontier sequences.',
      },
    ],
    whereToWatch: [
      {
        platform: 'Theatres (2D / Dolby Atmos)',
        region: 'India & Overseas',
        availability: 'Now Playing',
        lastVerified: 'Dec 04, 2026',
      },
      {
        platform: 'Prime Video / Netflix (TBA)',
        region: 'India & Global',
        availability: 'Expected OTT Window: 6–8 weeks post-theatrical',
        lastVerified: 'Dec 04, 2026',
      },
    ],
    faqs: [
      {
        question: 'Is Matrubhumi suitable for family viewing?',
        answer:
          'Yes. The film focuses on emotional storytelling, resilience, and grounded drama with intense sequences handled tastefully.',
      },
      {
        question: 'When will Matrubhumi release on OTT?',
        answer:
          'Following standard Hindi theatrical windows, its digital streaming debut is expected roughly 6 to 8 weeks after cinema release.',
      },
    ],
    status: 'published',
    readTime: '7 min read',
    publishedAt: '2026-12-04T12:00:00.000Z',
    content: `Few Indian theatrical releases this season sparked as much pre-release curiosity as Matrubhumi. Walking into the theater, the central question was simple: would it lean on easy slogans, or would it commit to genuine character-driven storytelling? Happily, Matrubhumi chooses craft and heart.

### Story & Emotional Core (Spoiler-Free)
Set against a sweeping historical and emotional backdrop, Matrubhumi follows ordinary people pulled into extraordinary duty when their homeland faces an existential crossroads. Rather than flattening its characters into archetypes, the screenplay spends its opening act letting us sit with their friendships, doubts, and everyday sacrifices.

### Performances, Direction & Technical Craft
The cinematography is a triumph—shot with wide natural light and golden-hour dusk palettes that give every horizon tangible weight. The background score swells precisely when dialogue steps back, turning the pre-interval confrontation and final 25 minutes into genuine theater-hushing cinema.

### Critics vs. Audience Consensus
Across major YouTube movie reviewers and verified ticket-holders, the consensus aligns remarkably well: while a couple of first-half transitions could have been trimmed by 10 minutes, the emotional payoff, acting caliber, and production sincerity place Matrubhumi firmly among the year’s most rewarding big-screen dramas.

*Attribution Note: Reviewer opinions in the comparison table below are original editorial summaries crediting popular critic perspectives. Always watch the full creator reviews directly on their channels.*`,
  },
  {
    _id: 'blog-doomsday-collection',
    title: 'Avengers: Doomsday — Advance Booking Surge, Box Office Collection Forecast & Global Reaction',
    slug: 'avengers-doomsday-advance-booking-collection-reaction',
    summary:
      'Complete breakdown of Avengers: Doomsday advance ticket sales across India and global markets, opening-day collection projections, trade critic comparisons, fan reactions, and verified vs. unverified cameo rumours.',
    category: 'movies',
    subCategory: 'Hollywood · Box Office',
    coverImage: '/images/doomsday-banner.jpg',
    galleryImages: [
      {
        url: '/images/doomsday-banner.jpg',
        caption: 'Fig. 1 — Monumental IMAX visual scale driving premium-format advance ticket demand.',
      },
      {
        url: '/images/hero-cinema.jpg',
        caption: 'Fig. 2 — Early morning IMAX 3D shows selling out rapidly across metro hubs.',
      },
    ],
    tags: ['Avengers Doomsday', 'Box Office', 'Advance Booking', 'Hollywood', 'Audience Reaction'],
    relatedSlugs: [
      'matrubhumi-movie-review-critics-audience-verdict',
      'dhurandhar-2-everything-you-need-to-know',
    ],
    featured: true,
    rating: '4.4 / 5',
    releaseDate: 'December 18, 2026',
    director: 'Anthony & Joe Russo',
    production: 'Marvel Studios · Walt Disney Studios Motion Pictures',
    pros: [
      'Unprecedented IMAX 3D and 4DX advance booking velocity across Mumbai, Bengaluru, Hyderabad, and North America.',
      'Robert Downey Jr.’s return as Doctor Doom has reignited mainstream event-cinema excitement.',
      'Strongest cross-franchise ensemble convergence since Endgame, uniting Fantastic Four, X-Men, and New Avengers.',
    ],
    cons: [
      'Sky-high fan expectations around multiverse cameos risk overshadowing the core story if pacing feels rushed.',
      'Premium ticket pricing on opening weekend could make casual mid-week holds crucial for long-term records.',
    ],
    audienceReaction:
      'Social media timelines and early fan-screening buzz are electric. Audiences are especially energized by the darker, high-stakes tone established by the Russo brothers and Doctor Doom’s commanding screen presence, with early morning fan shows selling out within minutes of booking windows opening.',
    finalVerdict:
      'Avengers: Doomsday is shaping up to be the defining global theatrical juggernaut of the decade. Between ferocious IMAX pre-sales in India and record-chasing global projections, this is a true first-day, biggest-screen event.',
    boxOffice: {
      advanceBooking: 'India: 4.8L+ Tickets Sold (Early Window) · Rapid IMAX Sellouts',
      openingDay: 'India Projected: ₹42–50 Cr Net · Global Opening: $340M+ Est.',
      worldwideTotal: 'Projected Lifetime Target: $1.6B–$2.0B+ Worldwide',
      audienceScore: '94% Hype & Early Fan Anticipation Index',
      verdict: 'Historic Box Office Event',
    },
    reviewerComparisons: [
      {
        reviewerName: 'Our Box Office & Hype Desk',
        channel: 'Editorial Analysis',
        opinion:
          'Advance trends mirror peak Endgame/Spider-Man frenzy in Tier-1 metros; word of mouth after Day 1 evening shows will decide whether it crosses $1.8B.',
        verdict: 'All-Time Opening Contender',
        rating: '4.4 / 5',
      },
      {
        reviewerName: 'ComicVerse / PJ Explained (Summary)',
        channel: 'Indian Pop-Culture YouTubers',
        opinion:
          'Highlighted the massive India fan craze for RDJ’s Doctor Doom and broke down how Hindi, Tamil, and Telugu dubbed advance bookings are outpacing recent Hollywood releases.',
        verdict: 'Unstoppable India Buzz',
        rating: '4.5 / 5',
        videoUrl: 'https://www.youtube.com/results?search_query=Avengers+Doomsday+advance+booking+reaction',
      },
      {
        reviewerName: 'Chris Stuckmann / Dan Murrell Style Take (Summary)',
        channel: 'Global Film & Box Office Analysts',
        opinion:
          'Analyzed domestic pre-sale pacing and noted that strong audience scores—not just opening-weekend nostalgia—will power Doomsday’s holiday legs through January.',
        verdict: 'Massive Holiday Legs Potential',
        rating: '4.2 / 5',
        videoUrl: 'https://www.youtube.com/results?search_query=Avengers+Doomsday+box+office+prediction',
      },
    ],
    rumoursList: [
      {
        claim: 'Robert Downey Jr. headlines as Victor von Doom with the Russo Brothers directing.',
        status: 'Confirmed',
        sourceNote: 'Officially announced by Marvel Studios at SDCC & D23.',
        verifiedAt: 'Dec 04, 2026',
      },
      {
        claim: 'Select IMAX venues in India adding 4:00 AM and 6:00 AM fan-first screenings.',
        status: 'Reported',
        sourceNote: 'Reported by multiple multiplex exhibition chains ahead of release week.',
        verifiedAt: 'Dec 04, 2026',
      },
      {
        claim: 'Three surprise legacy multiverse cameos appear in the final 15-minute incursion sequence.',
        status: 'Unverified',
        sourceNote: 'Circulating across fan forums; no studio confirmation—avoiding unverified leak details.',
        verifiedAt: 'Dec 04, 2026',
      },
      {
        claim: 'The film was delayed to Summer 2027 due to reshoots.',
        status: 'Debunked',
        sourceNote: 'Refuted by official global theatrical booking schedules for December 2026.',
        verifiedAt: 'Dec 04, 2026',
      },
    ],
    whereToWatch: [
      {
        platform: 'Theatres (IMAX 3D / 4DX / Dolby / 2D)',
        region: 'India (English, Hindi, Tamil, Telugu) & Global',
        availability: 'Advance Booking Open · Theatrical Release Dec 2026',
        lastVerified: 'Dec 04, 2026',
      },
      {
        platform: 'JioHotstar / Disney+',
        region: 'India & Global',
        availability: 'Expected OTT Release: March–April 2027 (90+ days post-theatrical)',
        lastVerified: 'Dec 04, 2026',
      },
    ],
    faqs: [
      {
        question: 'How strong is Avengers: Doomsday advance booking in India?',
        answer:
          'Advance bookings in Indian metro chains (PVR INOX, Cinepolis) are tracking among the highest ever for a Hollywood release, led by IMAX 3D shows in Mumbai, NCR, Bengaluru, and Hyderabad.',
      },
      {
        question: 'Will Avengers: Doomsday release in Hindi, Tamil, and Telugu?',
        answer:
          'Yes, the film arrives simultaneously in English along with Hindi, Tamil, and Telugu dubbed formats across 2D, 3D, IMAX 3D, and 4DX screens.',
      },
    ],
    status: 'published',
    readTime: '8 min read',
    publishedAt: '2026-12-03T16:30:00.000Z',
    content: `Every few years, a single film reminds the world why theatrical event cinema still matters. Avengers: Doomsday has officially ignited that spark—sending advance ticket counters into overdrive from Los Angeles and London to Mumbai, Hyderabad, and Bengaluru.

### Advance Booking Breakdown (India & Overseas)
Premium Large Format screens are leading the charge. IMAX 3D and 4DX weekend slots in Tier-1 Indian cities crossed 70% occupancy within hours of opening, while regional dubbed circuits in Tamil and Telugu are posting blockbuster pre-sales rarely seen for non-Indian titles.

### Box Office Collection Projections
Trade analysts are tracking an India Day 1 net opening comfortably in the ₹42–50 Crore corridor, with potential to surge even higher if walk-in demand peaks on Friday night. Worldwide, early tracking places its opening frame past the $340M mark—positioning Doomsday for a commanding holiday run through New Year’s week.

### What Fans & Reviewers Are Reacting To
Unlike recent superhero outings bogged down by franchise homework, promotional footage and early insider buzz emphasize a tight, high-stakes ensemble conflict centered around Doctor Doom’s ideology. Fans online are praising the return to grounded practical action choreography blended with monumental cosmic stakes.`,
  },
  {
    _id: 'blog-dhurandhar-2',
    title: 'Dhurandhar: The Revenge (Dhurandhar 2) — Release Date, Cast, Rumour Tracker & Predictions',
    slug: 'dhurandhar-2-everything-you-need-to-know',
    summary:
      'Everything you need to know about Dhurandhar 2: official casting, director Aditya Dhar’s expanded thriller canvas, verified vs. unverified rumours, YouTuber predictions, and OTT streaming roadmap.',
    category: 'news',
    subCategory: 'Bollywood · Upcoming',
    coverImage: '/images/hero-cinema.jpg',
    tags: ['Dhurandhar 2', 'Ranveer Singh', 'Bollywood News', 'Upcoming Releases', 'Rumour Check'],
    relatedSlugs: [
      'matrubhumi-movie-review-critics-audience-verdict',
      'rumour-desk-2026-pan-india-casting-delays-verified',
    ],
    featured: false,
    releaseDate: 'Q1 2027 (Expected)',
    director: 'Aditya Dhar',
    production: 'Jio Studios · B62 Studios',
    audienceReaction:
      'After the first chapter’s roaring word-of-mouth run, fan anticipation for Dhurandhar: The Revenge has skyrocketed. Viewers are eager to see the espionage stakes escalate across international locations.',
    finalVerdict:
      'With Aditya Dhar keeping tight creative control and a powerhouse veteran ensemble returning, Dhurandhar 2 sits right at the top of India’s most anticipated theatrical sequels.',
    reviewerComparisons: [
      {
        reviewerName: 'Our Editorial Preview',
        channel: 'Site Predictions',
        opinion:
          'Expanding the tactical realism and character-driven rivalries from Part 1 gives this sequel genuine franchise longevity.',
        verdict: 'High Anticipation',
      },
      {
        reviewerName: 'YouTube Trade Breakdowns (Summary)',
        channel: 'Bollywood Analysts',
        opinion:
          'Analysts expect a significantly wider Day 1 screen count and overseas push compared to Part 1 thanks to massive goodwill.',
        verdict: 'Blockbuster Potential',
        videoUrl: 'https://www.youtube.com/results?search_query=Dhurandhar+2+updates',
      },
    ],
    castMembers: [
      {
        name: 'Ranveer Singh',
        characterName: 'Lead Intelligence Operative',
        description: 'Returns in a darker, more relentless avatar following the cliffhanger fallout of Part 1.',
      },
      {
        name: 'Sanjay Dutt & Akshaye Khanna',
        characterName: 'Rival Strategists',
        description: 'Bringing volcanic screen presence and razor-sharp mind games to the sequel’s central conflict.',
      },
    ],
    rumoursList: [
      {
        claim: 'Aditya Dhar returns as writer-director with principal photography spanning overseas schedules.',
        status: 'Confirmed',
        sourceNote: 'Confirmed via production updates.',
        verifiedAt: 'Dec 02, 2026',
      },
      {
        claim: 'An extended teaser drops attached to major holiday theatrical releases.',
        status: 'Reported',
        sourceNote: 'Reported by multiple Mumbai entertainment trade portals.',
        verifiedAt: 'Dec 02, 2026',
      },
      {
        claim: 'A surprise South Indian superstar joins for a 10-minute climax cameo.',
        status: 'Unverified',
        sourceNote: 'Fan speculation on X; unconfirmed by makers.',
        verifiedAt: 'Dec 02, 2026',
      },
    ],
    whereToWatch: [
      {
        platform: 'Theatres Worldwide',
        region: 'India & Overseas',
        availability: 'Upcoming Theatrical Release',
        lastVerified: 'Dec 02, 2026',
      },
      {
        platform: 'JioHotstar',
        region: 'India',
        availability: 'Expected Post-Theatrical OTT Partner',
        lastVerified: 'Dec 02, 2026',
      },
    ],
    faqs: [
      {
        question: 'Is Dhurandhar 2 a direct continuation of the first film?',
        answer:
          'Yes, Dhurandhar: The Revenge picks up directly from the unresolved character threads and geopolitical stakes set up in Part 1.',
      },
    ],
    status: 'published',
    readTime: '6 min read',
    publishedAt: '2026-12-01T11:00:00.000Z',
    content: `Following the box office surge and electric fan reception of the first installment, Dhurandhar: The Revenge (Dhurandhar 2) has quickly evolved into one of Hindi cinema’s most closely watched upcoming releases.

### Movie Overview & Direction
Director Aditya Dhar is known for pairing meticulous ground-level research with visceral big-screen tension. Part 2 expands the canvas from covert infiltration into full-blown retaliatory chess, raising personal stakes for every surviving member of the ensemble.

### Cast, Production & What to Expect
Ranveer Singh headlines alongside heavyweights Sanjay Dutt, Akshaye Khanna, and R. Madhavan. Early production whispers highlight practical stunt choreography, authentic foreign location shoots, and an intense musical theme built for Dolby Atmos auditoriums.`,
  },
  {
    _id: 'blog-kdrama-autumn-echoes',
    title: 'Autumn Echoes (2026 K-Drama) — Episode-by-Episode Review, Cast Chemistry & Ending Theories',
    slug: 'autumn-echoes-kdrama-episode-by-episode-review',
    summary:
      'Track every twist of 2026’s breakout slow-burn Korean mystery romance with spoiler-guarded episode reviews, cinematography highlights, cast breakdown, and Netflix/Viki streaming availability.',
    category: 'drama',
    subCategory: 'K-Drama · Episode Tracker',
    coverImage: '/images/kdrama-banner.jpg',
    tags: ['K-Drama', 'Episode Reviews', 'Netflix', 'Seoul Cinema', 'Watchlist'],
    relatedSlugs: [
      'jade-pavilion-chronicles-cdrama-cast-watch-guide',
      'rumour-desk-2026-pan-india-casting-delays-verified',
    ],
    featured: false,
    rating: '4.5 / 5',
    releaseDate: 'Airing Weekly (Sat–Sun)',
    director: 'Studio Dragon Prestige Unit',
    production: 'tvN · Netflix Global Simulcast',
    pros: [
      'Magnetically understated lead chemistry built on glances and unspoken history.',
      'Feature-film lighting across rain-soaked Seoul hillside neighborhoods.',
      'Tight 12-episode pacing with zero filler subplots.',
    ],
    cons: [
      'Episode 2’s timeline jumps require close attention to date cards.',
    ],
    audienceReaction:
      'International K-Drama communities and Reddit episode threads are obsessed with the show’s visual clues and restrained acoustic OST, ranking it #1 on weekly buzz charts.',
    finalVerdict:
      'If you loved the emotional depth of My Mister paired with the suspense cadence of Flower of Evil, Autumn Echoes is essential weekend viewing.',
    episodes: [
      {
        episodeNumber: 1,
        title: 'Rain on Bukchon Hill',
        airDate: 'Nov 21, 2026',
        rating: '4.4 / 5',
        spoilerWarning: false,
        summary:
          'A hauntingly calm premiere that introduces a disgraced archival restorer and a prosecutor whose paths intersect over a misfiled 2009 audio tape.',
        whatWorked: 'Gorgeous dusk cinematography, naturalistic dialogue, and an unforgettable final two-minute reveal.',
        whatDidntWork: 'A brief courtroom montage early on feels slightly hurried.',
      },
      {
        episodeNumber: 2,
        title: 'The Second Witness',
        airDate: 'Nov 22, 2026',
        rating: '4.3 / 5',
        spoilerWarning: true,
        summary:
          'Flashbacks reveal why both leads severed ties seven years ago while a missing ledger page quietly points toward someone inside the prosecutor’s own office.',
        whatWorked: 'The rain-sheltered bus stop conversation showcases peak acting restraint.',
        whatDidntWork: 'Two overlapping flashbacks could have used clearer visual transitions.',
      },
      {
        episodeNumber: 3,
        title: 'Frequencies',
        airDate: 'Nov 28, 2026',
        rating: '4.6 / 5',
        spoilerWarning: true,
        summary:
          'The audio restoration yields a distorted background chime that shifts the entire investigation from an accident to a coordinated cover-up.',
        whatWorked: 'Masterclass sound design and a razor-sharp cliffhanger ending.',
        whatDidntWork: 'Secondary office politics subplot takes slightly too much mid-episode runtime.',
      },
      {
        episodeNumber: 4,
        title: 'Where the Streetlamps End',
        airDate: 'Nov 29, 2026',
        rating: '4.7 / 5',
        spoilerWarning: true,
        summary:
          'An uneasy alliance turns deeply personal as both leads confront the retired detective who vanished before the original trial.',
        whatWorked: 'Phenomenal emotional payoff and an acoustic OST drop that elevated every frame.',
        whatDidntWork: 'Leaving viewers waiting a full week for Episode 5!',
      },
    ],
    reviewerComparisons: [
      {
        reviewerName: 'Our K-Drama Desk',
        channel: 'Weekly Tracker',
        opinion: 'One of the tightest 12-episode mysteries of the year—cinematic, restrained, and emotionally devastating.',
        verdict: 'Must-Watch Weekly',
        rating: '4.5 / 5',
      },
      {
        reviewerName: 'K-Drama YouTube Recappers (Summary)',
        channel: 'Asian Drama Creators',
        opinion: 'Creators unanimously praised the lack of forced love triangles and highlighted the show’s layered clues worth rewatching.',
        verdict: 'Top 2026 Contender',
        rating: '4.6 / 5',
        videoUrl: 'https://www.youtube.com/results?search_query=2026+kdrama+episode+review',
      },
    ],
    whereToWatch: [
      {
        platform: 'Netflix',
        region: 'India, US, UK & Global',
        availability: 'Streaming Weekly (Sat–Sun, 9:30 PM KST)',
        lastVerified: 'Dec 04, 2026',
      },
      {
        platform: 'tvN',
        region: 'South Korea',
        availability: 'Broadcast & TVING On-Demand',
        lastVerified: 'Dec 04, 2026',
      },
    ],
    status: 'published',
    readTime: '6 min read',
    publishedAt: '2026-11-30T14:00:00.000Z',
    content: `Korean television’s shift toward compact 12-episode limited series has given rise to a golden era of atmospheric storytelling, and Autumn Echoes is its crowning jewel this winter.

### Cinematography & Music
Every frame feels composed for a cinema screen—muted twilight blues, warm amber streetlamps on rain-slicked cobblestones, and long uncut takes that trust actors’ expressions over frantic editing. The sparse cello-and-piano score enters only when emotions peak.

### Weekly Tracker & Next Episode Update
Use our interactive Episode-by-Episode Tracker below to read spoiler-free recaps or toggle full spoiler breakdowns for Episodes 1–4. **Episode 5 airs this Saturday on tvN and Netflix.**`,
  },
  {
    _id: 'blog-cdrama-jade-pavilion',
    title: 'Jade Pavilion Chronicles (C-Drama) — Cast Announcement, Novel Roots & Global Streaming Guide',
    slug: 'jade-pavilion-chronicles-cdrama-cast-watch-guide',
    summary:
      'Breaking down the lavish costume craft, main cast lineup, web-novel adaptations, and confirmed international OTT streaming platforms for 2027’s most talked-about historical C-Drama.',
    category: 'drama',
    subCategory: 'C-Drama · Cast & Preview',
    coverImage: '/images/cdrama-banner.jpg',
    galleryImages: [
      {
        url: '/images/cdrama-banner.jpg',
        caption: 'Fig. 1 — Practical twilight lantern lighting and architectural water reflections.',
      },
    ],
    tags: ['C-Drama', 'Historical Drama', 'Cast Announcement', 'Streaming Guide', 'Youku'],
    relatedSlugs: [
      'autumn-echoes-kdrama-episode-by-episode-review',
      'matrubhumi-movie-review-critics-audience-verdict',
    ],
    releaseDate: 'January 14, 2027',
    director: 'Lin Yufen',
    production: 'Youku Prestige Drama Slate',
    castMembers: [
      {
        name: 'Lead Strategist',
        characterName: 'Lord Shen of the Northern Pavilion',
        description:
          'A sharp-tongued imperial scholar hiding a family exile behind polite court etiquette.',
      },
      {
        name: 'Lead Heroine',
        characterName: 'Hua Zhiyan',
        description:
          'Resourceful merchant-house heir who rebuilds her clan’s fortune through intellect and grit.',
      },
    ],
    whereToWatch: [
      {
        platform: 'Youku International & Viki',
        region: 'Global (English, Hindi & Multi-Sub)',
        availability: 'Premieres Jan 14, 2027',
        lastVerified: 'Dec 04, 2026',
      },
      {
        platform: 'Netflix',
        region: 'Select Asia & International Regions',
        availability: 'Reported Post-Premiere Syndication',
        lastVerified: 'Dec 04, 2026',
      },
    ],
    rumoursList: [
      {
        claim: 'Full 36-episode broadcast license cleared ahead of January 2027 premiere.',
        status: 'Confirmed',
        sourceNote: 'Confirmed on official Youku slate announcement.',
        verifiedAt: 'Dec 04, 2026',
      },
      {
        claim: 'English and Hindi subtitles launching day-and-date for international viewers.',
        status: 'Reported',
        sourceNote: 'Reported by regional licensing trackers.',
        verifiedAt: 'Dec 04, 2026',
      },
    ],
    status: 'published',
    readTime: '5 min read',
    publishedAt: '2026-11-27T10:30:00.000Z',
    content: `Historical Chinese dramas have elevated costume craftsmanship and architectural world-building to an art form. Jade Pavilion Chronicles blends razor-sharp mercantile politics with slow-burn romance rooted in a beloved web novel.

### Why C-Drama Fans Are Watching Closely
Rather than leaning on weightless CGI backdrops, production built full courtyard sets lit by real paper lanterns over calm reflecting ponds. Combined with a fiercely intelligent female protagonist who wins battles through trade strategy and loyalty, this is poised to cross over far beyond core C-Drama circles.`,
  },
  {
    _id: 'blog-rumour-desk',
    title: 'Industry Rumour Desk: Pan-India Casting Buzz, Release Shifts & Collaboration Fact-Checks',
    slug: 'rumour-desk-2026-pan-india-casting-delays-verified',
    summary:
      'Separating official studio announcements from social media speculation. Every major Indian, Hollywood, and Asian drama rumour verified with clear Confirmed, Reported, Unverified, and Debunked tags.',
    category: 'rumours',
    subCategory: 'Rumours & Verification',
    coverImage: '/images/hero-cinema.jpg',
    tags: ['Rumours', 'Fact Check', 'Casting Buzz', 'OTT News', 'Industry Reports'],
    relatedSlugs: [
      'dhurandhar-2-everything-you-need-to-know',
      'avengers-doomsday-advance-booking-collection-reaction',
    ],
    rumourStatus: 'Reported',
    rumoursList: [
      {
        claim: 'Major Pan-India mythic trilogy locks IMAX-certified cameras for 2027 principal shoot.',
        status: 'Confirmed',
        sourceNote: 'Confirmed by cinematographer interview and production press release.',
        verifiedAt: 'Dec 04, 2026',
      },
      {
        claim: 'Top Malayalam neo-noir thriller eyeing direct theatrical expansion across Hindi belts.',
        status: 'Reported',
        sourceNote: 'Multiple distribution sources report active exhibitor talks.',
        verifiedAt: 'Dec 04, 2026',
      },
      {
        claim: 'Unannounced Indo-Korean OTT crime limited series filming in Mumbai and Busan.',
        status: 'Unverified',
        sourceNote: 'Early industry chatter only; no streaming platform announcement yet.',
        verifiedAt: 'Dec 04, 2026',
      },
      {
        claim: 'Popular K-Drama Season 2 cancelled over cast scheduling disputes.',
        status: 'Debunked',
        sourceNote: 'Production studio confirmed table reads remain scheduled for Spring 2027.',
        verifiedAt: 'Dec 04, 2026',
      },
    ],
    status: 'published',
    readTime: '4 min read',
    publishedAt: '2026-11-24T09:00:00.000Z',
    content: `Entertainment timelines move faster than verification. Every week, casting whispers, delayed release posters, and unverified leaks flood social media feeds before studios issue a single statement.

### How Our Rumour Verification System Works
We never share leaked footage or present anonymous speculation as fact. Every report tracked on this desk receives one of four transparent editorial statuses—**Confirmed**, **Reported**, **Unverified**, or **Debunked**—alongside the exact verification date so readers can trust what is real and what is still noise.`,
  },
];
