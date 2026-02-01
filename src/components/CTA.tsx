import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

const CTA = () => {
  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-6">
        <div className="relative max-w-4xl mx-auto text-center">
          {/* Glow background */}
          <div className="absolute inset-0 -z-10 rounded-3xl bg-primary/5 blur-3xl" />
          
          {/* Content Card */}
          <div className="relative p-12 md:p-16 rounded-3xl card-gradient border-glow">
            <Sparkles className="w-10 h-10 text-primary mx-auto mb-6 animate-float" />
            
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Start building and
              <br />
              <span className="text-gradient">experimenting today</span>
            </h2>
            
            <p className="text-muted-foreground text-lg mb-10 max-w-xl mx-auto">
              Join thousands of developers pushing the boundaries of what's possible.
            </p>

            <Button variant="hero" size="lg">
              Get Started Free
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
