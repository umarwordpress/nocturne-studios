import type { Metadata } from "next";
import ThankYouContent from "./ThankYouContent";

export const metadata: Metadata = {
  title: "Thank You",
  description: "Your brief has reached Nocturne Studios — we'll be in touch within 48 hours.",
  robots: { index: false, follow: true },
};

export default function ThankYouPage() {
  return <ThankYouContent />;
}
