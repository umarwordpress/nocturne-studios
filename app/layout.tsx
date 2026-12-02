import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// Apple devices render SF Pro (system); everyone else gets Inter.
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const description =
  "Nocturne Media connects brands with creators through performance-based campaigns. Views are measured through official platform APIs, and every earning is reviewed before payout.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Nocturne Media: performance-based creator campaigns",
    template: "%s | Nocturne Media",
  },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Nocturne Media",
    description,
    url: "/",
    siteName: "Nocturne Media",
    type: "website",
  },
  twitter: { card: "summary", title: "Nocturne Media", description },
};

export const viewport: Viewport = {
  themeColor: "#f0f1f3",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      {/* Browser extensions add attributes to <body> before React loads. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
