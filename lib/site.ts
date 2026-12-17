// All marketing copy and links live here, so pages stay layout-only.

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nocturnemedia.net";
export const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://app.nocturnemedia.net";

export const links = {
  login: `${appUrl}/login`,
  register: `${appUrl}/register`,
  registerCreator: `${appUrl}/register?role=creator`,
  registerBrand: `${appUrl}/register?role=brand`,
};

export const contactEmail = "hello@nocturnemedia.net";

export const navLinks = [
  { href: "/how-it-works", label: "How It Works" },
  { href: "/creators", label: "For Creators" },
  { href: "/brands", label: "For Brands" },
  { href: "/about", label: "About" },
];

export const footerColumns = [
  {
    title: "Product",
    links: [
      { href: "/how-it-works", label: "How it works" },
      { href: "/creators", label: "For creators" },
      { href: "/brands", label: "For brands" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms of Service" },
      { href: "/privacy", label: "Privacy Policy" },
    ],
  },
];

export type Step = { title: string; body: string };

export const steps: Step[] = [
  {
    title: "A brand publishes a campaign",
    body: "The brief sets the budget, reward rate, eligible platforms, content rules and an exact deadline. Our team reviews it before it goes live.",
  },
  {
    title: "Creators join and post",
    body: "Creators read the full brief, join the campaign, publish the content on a connected account and submit the video link.",
  },
  {
    title: "Views are measured through official APIs",
    body: "We read metrics from the platform's own API on a schedule, store every snapshot and apply the campaign's eligibility rules.",
  },
  {
    title: "Earnings are reviewed, then paid",
    body: "Earnings move from estimated to pending to approved. Only approved balances can be withdrawn, and every change is recorded.",
  },
];

export type Feature = { title: string; body: string };

export const creatorFeatures: Feature[] = [
  {
    title: "Find campaigns that fit",
    body: "Every listing shows the brand, platforms, reward rate, deadline and eligibility rules before you commit.",
  },
  {
    title: "Submit and track each video",
    body: "Paste the link to your published video. You'll see reported views, eligible views and the time of the last sync.",
  },
  {
    title: "See how earnings are calculated",
    body: "Your wallet separates estimated, pending and approved amounts, so you always know what is actually available.",
  },
  {
    title: "Withdraw approved balances",
    body: "Request a payout once you pass the minimum threshold. Each request has a status and a reference you can follow.",
  },
];

export const brandFeatures: Feature[] = [
  {
    title: "Set the rules up front",
    body: "Define the budget, reward rate, earning caps, platforms, wording and prohibited content in one brief.",
  },
  {
    title: "Control spend",
    body: "Campaigns stop accruing at the budget cap or the deadline you set. Remaining budget is visible at all times.",
  },
  {
    title: "Review participation",
    body: "See who joined, which videos were submitted and which were approved or rejected, with reasons.",
  },
  {
    title: "Report on what was measured",
    body: "Reported views, eligible views and spend come from the same snapshots creators see. Nothing is estimated by hand.",
  },
];

export const capabilities: Feature[] = [
  {
    title: "Campaign management",
    body: "Drafts, approval, scheduling, pausing and expiry, with dates shown in your timezone.",
  },
  {
    title: "Social account connections",
    body: "Creators connect accounts through each platform's official sign-in. We never ask for a social password.",
  },
  {
    title: "Performance tracking",
    body: "Timestamped metric snapshots, eligible-view rules and a visible sync status for every video.",
  },
  {
    title: "Payout workflow",
    body: "Thresholds, review, status updates and an auditable ledger behind every balance change.",
  },
];

export type Faq = { q: string; a: string };

export const faqs: Faq[] = [
  {
    q: "Who can join Nocturne Media?",
    a: "Creators who publish on a supported platform and brands that want to run performance-based campaigns. You choose Creator or Brand when you register, and each account gets its own workspace.",
  },
  {
    q: "Which social platforms are supported?",
    a: "We are starting with YouTube, using its official Data API. TikTok, Instagram and Facebook will be added only once their official APIs give us reliable access to the metrics a campaign needs.",
  },
  {
    q: "How are views counted?",
    a: "We read the view count from the platform's API at regular intervals and store each reading. Earnings are based on the change between readings, not on a single total, and each campaign states which views are eligible, for example only views gained after you submit the video.",
  },
  {
    q: "Why might eligible views be lower than reported views?",
    a: "Views gained before your submission, after the campaign deadline, beyond a cap, or flagged as invalid traffic do not count. The campaign brief lists these rules before you join.",
  },
  {
    q: "When can I withdraw my earnings?",
    a: "Once earnings are approved and your available balance passes the minimum threshold. Estimated and pending amounts are shown for transparency but cannot be withdrawn.",
  },
  {
    q: "Which currencies are supported?",
    a: "PKR and USD. Each campaign states its currency. If a conversion applies, we show the rate, its source and when it was applied.",
  },
  {
    q: "Do brands pay up front?",
    a: "Funding terms are agreed with each brand before a campaign is approved. Get in touch and we'll walk you through the options.",
  },
];

// "Good to know" row: bold lead-in, then the detail in a lighter tone.
export const goodToKnow = [
  { icon: "api", lead: "Official APIs only.", rest: "No scraping, no hand-entered view counts." },
  { icon: "rules", lead: "Rules before you join.", rest: "Every brief states which views count, the cut-off and any caps." },
  { icon: "review", lead: "Reviewed before payout.", rest: "Earnings stay pending until invalid-traffic checks are done." },
  { icon: "ledger", lead: "Every change recorded.", rest: "Adjustments and withdrawals are logged with a reason." },
] as const;
