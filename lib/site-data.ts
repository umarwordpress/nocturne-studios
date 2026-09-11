export type Service = {
  num: string;
  slug: string;
  title: string;
  description: string;
  accent: 1 | 2 | 3 | 4;
};

export type Partner = {
  initials: string;
  name: string;
  niche: string;
  platform: "youtube" | "twitch";
  avatar: 1 | 2 | 3 | 4 | 5 | 6;
  stats: { value: string; label: string }[];
};

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  initials: string;
  avatar: 1 | 2 | 3;
};

export type Stat = { value: string; suffix: string; label: string };

export type ProcessStep = { num: string; title: string; description: string };

export const stats: Stat[] = [
  { value: "150", suffix: "+", label: "Campaigns Launched" },
  { value: "2.4", suffix: "B", label: "Total Impressions Delivered" },
  { value: "98", suffix: "%", label: "Client Satisfaction Rate" },
  { value: "60", suffix: "+", label: "Gaming Brands Grown" },
];

export const marqueeItems = [
  "Influencer Marketing",
  "Paid Ad Campaigns",
  "Social Media Management",
  "Community Growth",
  "Twitch Growth",
  "YouTube Strategy",
  "Discord Communities",
  "Brand Strategy",
];

export const clients = [
  "Riot Games",
  "Epic Studios",
  "Pixel Forge",
  "Nexus Interactive",
  "Shadow Realm Co.",
  "Arcane Labs",
  "Vortex Games",
];

export const services: Service[] = [
  {
    num: "01",
    slug: "influencer-marketing",
    title: "Influencer Marketing",
    description:
      "Connect with top Twitch streamers and YouTube creators who authentically reach your target gaming audience at scale. We handle outreach, briefing, and performance tracking end-to-end.",
    accent: 1,
  },
  {
    num: "02",
    slug: "paid-ads",
    title: "Paid Ad Campaigns",
    description:
      "Performance-driven ad campaigns across YouTube, Reddit, and social platforms. Precision targeting built specifically for gaming audiences — every dollar accountable.",
    accent: 2,
  },
  {
    num: "03",
    slug: "social-media",
    title: "Social Media Management",
    description:
      "Full-service content creation, scheduling, and growth strategy across all major platforms. We grow your brand's presence while you focus on building great games.",
    accent: 3,
  },
  {
    num: "04",
    slug: "community-growth",
    title: "Community Growth",
    description:
      "Build a loyal, engaged community on Discord and Reddit around your brand. We handle strategy, moderation frameworks, events, and long-term retention.",
    accent: 4,
  },
];

export const partners: Partner[] = [
  {
    initials: "GM",
    name: "Game Mojo",
    niche: "Game reviews, deep-dives & hidden gem spotlights",
    platform: "youtube",
    avatar: 1,
    stats: [
      { value: "1.2M", label: "Subscribers" },
      { value: "48M", label: "Total Views" },
      { value: "8.4%", label: "Eng. Rate" },
    ],
  },
  {
    initials: "TGG",
    name: "The Game Guy",
    niche: "Walkthroughs, first impressions & honest reviews",
    platform: "youtube",
    avatar: 2,
    stats: [
      { value: "840K", label: "Subscribers" },
      { value: "31M", label: "Total Views" },
      { value: "6.1%", label: "Eng. Rate" },
    ],
  },
  {
    initials: "IS",
    name: "IndieSpot",
    niche: "Indie discovery, dev interviews & community picks",
    platform: "youtube",
    avatar: 3,
    stats: [
      { value: "520K", label: "Subscribers" },
      { value: "19M", label: "Total Views" },
      { value: "11.2%", label: "Eng. Rate" },
    ],
  },
  {
    initials: "PX",
    name: "PixelRush",
    niche: "Live speedruns, challenges & community tournaments",
    platform: "twitch",
    avatar: 4,
    stats: [
      { value: "310K", label: "Followers" },
      { value: "22M", label: "Total Views" },
      { value: "18K", label: "Avg. Viewers" },
    ],
  },
  {
    initials: "LZ",
    name: "LootZone",
    niche: "Gaming news, trailers, launches & weekly roundups",
    platform: "youtube",
    avatar: 5,
    stats: [
      { value: "2.1M", label: "Subscribers" },
      { value: "94M", label: "Total Views" },
      { value: "5.7%", label: "Eng. Rate" },
    ],
  },
  {
    initials: "NC",
    name: "NightCrawler",
    niche: "Horror & adventure, late-night streams & lore breakdowns",
    platform: "twitch",
    avatar: 6,
    stats: [
      { value: "195K", label: "Followers" },
      { value: "11M", label: "Total Views" },
      { value: "9.4K", label: "Avg. Viewers" },
    ],
  },
];

export const processSteps: ProcessStep[] = [
  {
    num: "01",
    title: "Discovery",
    description:
      "We dive deep into your game, brand, target audience, and competitive landscape to craft a strategy that's yours alone.",
  },
  {
    num: "02",
    title: "Strategy",
    description:
      "Channel selection, budget allocation, creator shortlisting, and content calendar — a full battle plan before a single dollar is spent.",
  },
  {
    num: "03",
    title: "Execution",
    description:
      "We handle every detail — creator outreach, briefing, content review, publishing, and community management.",
  },
  {
    num: "04",
    title: "Optimize & Scale",
    description:
      "Real-time performance tracking with weekly reports. We iterate fast and double down on what's winning.",
  },
];

export const testimonials: Testimonial[] = [
  {
    quote:
      "Nocturne Studios completely changed how we approach marketing. Our Twitch following tripled in two months and our game has never had more organic buzz.",
    name: "Alex Kim",
    role: "CEO, Pixel Forge Studios",
    initials: "AK",
    avatar: 1,
  },
  {
    quote:
      "The TikTok package was insane value. 20 videos, all high quality, all performing above industry average. These guys actually understand gaming culture.",
    name: "Maria Rodriguez",
    role: "Marketing Lead, Nexus Interactive",
    initials: "MR",
    avatar: 2,
  },
  {
    quote:
      "We went from unknown indie dev to featured in IGN and PC Gamer in under 2 months. The PR team at Nocturne is absolutely elite at what they do.",
    name: "Jordan Lee",
    role: "Founder, Arcane Labs",
    initials: "JL",
    avatar: 3,
  },
];

export const serviceOptions = [
  "Influencer Marketing",
  "Paid Ad Campaigns",
  "Social Media Management",
  "Community Growth",
  "Full Strategy Package",
];

export const budgetOptions = [
  "$1,000 – $5,000",
  "$5,000 – $15,000",
  "$15,000 – $50,000",
  "$50,000+",
];

export const navLinks = [
  { href: "#services", label: "Services" },
  { href: "#partners", label: "Marketing Partners" },
  { href: "#process", label: "Process" },
];

export const footerColumns = [
  {
    heading: "Services",
    links: services.map((s) => ({ href: "#services", label: s.title })),
  },
  {
    heading: "Company",
    links: [
      { href: "#partners", label: "Marketing Partners" },
      { href: "#process", label: "Our Process" },
      { href: "#contact", label: "Contact" },
    ],
  },
  {
    heading: "Get Started",
    links: [
      { href: "#contact", label: "Book a Strategy Call" },
      { href: "#contact", label: "Request a Quote" },
      { href: "#contact", label: "Partner With Us" },
    ],
  },
];
