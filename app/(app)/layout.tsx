import type { Metadata } from "next";
import { themeBootScript } from "@/lib/theme";

// Private workspaces: never indexed.
export const metadata: Metadata = {
  title: { default: "Workspace", template: "%s | Nocturne Media" },
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      {children}
    </>
  );
}
