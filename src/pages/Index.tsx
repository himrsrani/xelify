import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Tools from "@/components/Tools";
import Features from "@/components/Features";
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
        <section id="tools" className="scroll-mt-20">
          <Tools />
        </section>
        <section id="features" className="scroll-mt-20">
          <Features />
        </section>
        <CTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
