import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { themeBootScript } from "@/lib/theme";

// Workspace typeface; the marketing site keeps the system/Inter stack.
const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-app",
  display: "swap",
});

// Private workspaces: never indexed.
export const metadata: Metadata = {
  title: { default: "Workspace", template: "%s | Nocturne Media" },
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={poppins.variable}>
      <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      {children}
    </div>
  );
}
