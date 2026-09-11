import CTA from "@/components/CTA";
import Clients from "@/components/Clients";
import ContactForm from "@/components/ContactForm";
import CustomCursor from "@/components/CustomCursor";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Nav from "@/components/Nav";
import Partners from "@/components/Partners";
import Process from "@/components/Process";
import ScrollProgress from "@/components/ScrollProgress";
import Services from "@/components/Services";
import Stats from "@/components/Stats";
import Testimonials from "@/components/Testimonials";

export default function Home() {
  return (
    <>
      <CustomCursor />
      <ScrollProgress />
      <Nav />
      <main id="main">
        <Hero />
        <Marquee />
        <Stats />
        <Clients />
        <Services />
        <Partners />
        <Process />
        <Testimonials />
        <CTA />
        <ContactForm />
      </main>
      <Footer />
    </>
  );
}
