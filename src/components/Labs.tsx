import { Button } from "@/components/ui/button";
import { ExternalLink, Code2, Cpu, Database } from "lucide-react";

const experiments = [
  {
    icon: Code2,
    title: "Code Playground",
    description: "Interactive coding environment with real-time preview and collaboration features.",
    status: "Live"
  },
  {
    icon: Cpu,
    title: "AI Sandbox",
    description: "Experiment with AI models, prompts, and integrations in a controlled environment.",
    status: "Beta"
  },
  {
    icon: Database,
    title: "Data Lab",
    description: "Visualize, transform, and analyze data with powerful built-in tools.",
    status: "Coming Soon"
  }
];

const Labs = () => {
  return (
    <section className="py-24 relative">
      {/* Background accent */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Explore the <span className="text-gradient">Labs</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Dive into our experimental projects and tools. Build something amazing.
          </p>
        </div>

        {/* Lab Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {experiments.map((experiment) => (
            <div 
              key={experiment.title}
              className="group relative p-8 rounded-2xl card-gradient border-glow hover:border-primary/40 transition-all duration-300"
            >
              {/* Status Badge */}
              <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium ${
                experiment.status === 'Live' 
                  ? 'bg-primary/20 text-primary' 
                  : experiment.status === 'Beta'
                  ? 'bg-yellow-500/20 text-yellow-400'
                  : 'bg-muted text-muted-foreground'
              }`}>
                {experiment.status}
              </div>

              {/* Icon */}
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <experiment.icon className="w-7 h-7 text-primary" />
              </div>

              {/* Content */}
              <h3 className="text-xl font-semibold mb-3 text-foreground">
                {experiment.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                {experiment.description}
              </p>

              {/* CTA */}
              <Button 
                variant="ghost" 
                className="p-0 h-auto text-primary hover:text-primary/80 group/btn"
              >
                Explore Lab
                <ExternalLink className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Labs;
