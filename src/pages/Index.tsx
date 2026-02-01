import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Tools from "@/components/Tools";
import Stats from "@/components/Stats";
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
        <Stats />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
