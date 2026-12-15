import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { MotionProvider } from "@/components/motion/Motion";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider>
      {/* Motion renders hidden start states into the HTML; without JS, show everything. */}
      <noscript>
        <style>{`[data-anim]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </MotionProvider>
  );
}
