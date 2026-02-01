import { Beaker, Bot, Rocket, Lightbulb } from "lucide-react";

const features = [
  {
    icon: Beaker,
    title: "Developer Experiments",
    description: "Build and test new ideas in a sandbox environment designed for rapid iteration."
  },
  {
    icon: Bot,
    title: "AI & Automation",
    description: "Leverage cutting-edge AI tools and automation to supercharge your workflow."
  },
  {
    icon: Rocket,
    title: "Rapid Prototyping",
    description: "Go from concept to prototype in hours, not weeks. Ship faster than ever."
  },
  {
    icon: Lightbulb,
    title: "Open Innovation",
    description: "Collaborate on open experiments and contribute to the builder community."
  }
];

const Features = () => {
  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Built for <span className="text-gradient">Builders</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Everything you need to experiment, iterate, and ship innovative projects.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div 
              key={feature.title}
              className="group relative p-6 rounded-2xl card-gradient border-glow hover:border-primary/40 transition-all duration-300 hover:-translate-y-1"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Icon */}
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>

              {/* Content */}
              <h3 className="text-lg font-semibold mb-2 text-foreground">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>

              {/* Hover glow effect */}
              <div className="absolute inset-0 rounded-2xl bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity -z-10 blur-xl" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
