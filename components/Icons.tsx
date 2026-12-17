// Single stroke icon set (20px, 1.6 stroke) so every icon on the site matches.
const paths = {
  api: "M7 4v4M13 4v4M5 8h10v3a5 5 0 0 1-10 0V8zM10 16v2",
  rules: "M6 3h6l3 3v11H6zM12 3v3h3M8.5 10h4M8.5 13h4",
  review: "M10 3l6 2.5v4.5c0 3.5-2.6 6.3-6 7-3.4-.7-6-3.5-6-7V5.5zM7.5 10l1.8 1.8L12.8 8.5",
  ledger: "M4 5h12M4 10h12M4 15h7M14 13.5l1.5 1.5 2.5-3",
  campaign: "M4 8v4h3l6 4V4L7 8zM16 8.5a2.5 2.5 0 0 1 0 3",
  link: "M8.5 11.5l3-3M7 9L5.5 10.5a2.8 2.8 0 0 0 4 4L11 13M9 7l1.5-1.5a2.8 2.8 0 0 1 4 4L13 11",
  chart: "M4 16V4M4 16h12M7 13l3-4 3 2 3-5",
  wallet: "M3.5 6.5h13v9h-13zM3.5 6.5l9-3v3M13 11h1.5",
  home: "M3.5 9L10 3.5 16.5 9v7.5h-4.5v-5h-4v5H3.5z",
  posts: "M6.5 3.5h7a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 5 15V5a1.5 1.5 0 0 1 1.5-1.5zM3 6v8M17 6v8",
  earnings: "M4 7.5h12v8.5H4zM7 7.5V6a3 3 0 0 1 6 0v1.5M10 10v3.5M8.6 11c0-.6.6-1 1.4-1s1.4.4 1.4 1-.6.8-1.4.8-1.4.3-1.4.9.6 1 1.4 1 1.4-.4 1.4-1",
  analytics: "M4 16.5V10h3v6.5zM8.5 16.5V4h3v12.5zM13 16.5V7.5h3v9zM3 16.5h14",
  plus: "M10 4v12M4 10h12",
  inbox: "M3.5 11l2-6.5h9l2 6.5v4.5h-13zM3.5 11h4l1 2h3l1-2h4",
  info: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM10 9v4.5M10 6.5v.01",
  bell: "M5.5 13.5V9a4.5 4.5 0 0 1 9 0v4.5l1.5 1.5h-12zM8.5 16.5a1.5 1.5 0 0 0 3 0",
  settings: "M3.5 6h8M15 6h1.5M3.5 14h1.5M8.5 14h8M13 4v4M7 12v4",
  users: "M7.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM2.5 16c0-2.8 2.2-4.5 5-4.5s5 1.7 5 4.5M13 4.2a2.5 2.5 0 0 1 0 4.6M14.5 11.7c1.8.5 3 1.9 3 4.3",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d={paths[name]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Platform glyph (filled), used on campaign cards and in tables. */
export function TikTokIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" role="img" aria-label="TikTok">
      <path
        d="M13.2 2.5c.3 2 1.6 3.3 3.6 3.5v2.6c-1.3 0-2.5-.4-3.6-1.1v5.3a4.6 4.6 0 1 1-4.6-4.6c.3 0 .5 0 .8.1v2.7a2 2 0 1 0 1.2 1.8V2.5z"
        fill="currentColor"
      />
    </svg>
  );
}

export function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" role="img" aria-label="Instagram">
      <rect x="2.5" y="2.5" width="15" height="15" rx="4.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="10" cy="10" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="14.4" cy="5.6" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function FacebookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" role="img" aria-label="Facebook">
      <circle cx="10" cy="10" r="8.5" fill="currentColor" />
      <path
        d="M11 18.4v-5.9h2l.3-2.4H11V8.6c0-.7.2-1.2 1.2-1.2h1.2V5.3a16 16 0 0 0-1.8-.1c-1.8 0-3 1.1-3 3.1v1.8h-2v2.4h2v5.9z"
        fill="var(--white, #fff)"
      />
    </svg>
  );
}

const platformIcons = { YouTube: YouTubeIcon, TikTok: TikTokIcon, Instagram: InstagramIcon, Facebook: FacebookIcon };

export function PlatformIcon({ platform, size = 18 }: { platform: string; size?: number }) {
  const I = platformIcons[platform as keyof typeof platformIcons];
  return I ? <I size={size} /> : null;
}

export function YouTubeIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" role="img" aria-label="YouTube">
      <rect x="1.5" y="4" width="17" height="12" rx="3.5" fill="currentColor" />
      <path d="M8.3 7.4v5.2l4.4-2.6z" fill="var(--white, #fff)" />
    </svg>
  );
}
