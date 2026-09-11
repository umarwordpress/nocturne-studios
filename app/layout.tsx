import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Syne, Space_Mono } from "next/font/google";
import MotionProvider from "@/components/MotionProvider";
import "./globals.css";

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
  display: "swap",
});

const syne = Syne({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
});

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nocturnestudios.example";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Nocturne Studios — Gaming Marketing Agency",
    template: "%s · Nocturne Studios",
  },
  description:
    "Nocturne Studios helps gamers, streamers, and studios grow their audience with performance-led marketing built for the modern gaming landscape.",
  keywords: [
    "gaming marketing agency",
    "influencer marketing",
    "twitch growth",
    "youtube gaming",
    "game launch marketing",
  ],
  openGraph: {
    title: "Nocturne Studios — Gaming Marketing Agency",
    description:
      "Performance-led marketing for gamers, streamers, and studios. Influencer campaigns, paid ads, social, and community growth.",
    url: siteUrl,
    siteName: "Nocturne Studios",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nocturne Studios — Gaming Marketing Agency",
    description:
      "Performance-led marketing for gamers, streamers, and studios.",
  },
};

export const viewport: Viewport = {
  themeColor: "#050508",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bebas.variable} ${syne.variable} ${spaceMono.variable}`}>
      <body>
        {/* Motion renders its initial (hidden) state into the HTML, so without
            JS the animated content would never appear. */}
        <noscript>
          <style>{`[data-anim], [data-anim] * { opacity: 1 !important; transform: none !important; }`}</style>
        </noscript>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
