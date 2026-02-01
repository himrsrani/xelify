import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Labs from "@/components/Labs";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <section id="hero">
          <Hero />
        </section>
        <section id="features" className="scroll-mt-20">
          <Features />
        </section>
        <section id="labs" className="scroll-mt-20">
          <Labs />
        </section>
        <CTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
