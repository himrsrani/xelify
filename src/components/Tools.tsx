import { CreditCard, MapPin, Mail, Key } from "lucide-react";
import { Link } from "react-router-dom";

const tools = [
  {
    icon: CreditCard,
    title: "CC Generator",
    description: "Generate valid test credit card numbers with custom BIN, date, and CVV options.",
    href: "/cc-generator",
    gradient: "from-cyan-500 to-blue-500"
  },
  {
    icon: MapPin,
    title: "Address Generator",
    description: "Generate realistic fake addresses with full details for any country.",
    href: "/address-generator",
    gradient: "from-orange-500 to-pink-500"
  },
  {
    icon: Mail,
    title: "Temp Mail",
    description: "Create temporary email addresses to receive emails instantly.",
    href: "/temp-mail",
    gradient: "from-pink-500 to-purple-500"
  },
  {
    icon: Key,
    title: "Password Generator",
    description: "Generate secure random passwords with customizable length and options.",
    href: "/password-generator",
    gradient: "from-green-500 to-emerald-500"
  }
];

const Tools = () => {
  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Available <span className="text-gradient">Tools</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Powerful utilities for developers and testers. Generate test data instantly.
          </p>
        </div>

        {/* Tool Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {tools.map((tool) => (
            <Link 
              key={tool.title}
              to={tool.href}
              className="group relative p-6 rounded-2xl card-gradient border-glow hover:border-primary/40 transition-all duration-300 hover:-translate-y-1"
            >
              {/* Icon with gradient background */}
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${tool.gradient} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                <tool.icon className="w-7 h-7 text-white" />
              </div>

              {/* Content */}
              <h3 className="text-xl font-semibold mb-3 text-foreground">
                {tool.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {tool.description}
              </p>

              {/* Hover glow effect */}
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${tool.gradient} opacity-0 group-hover:opacity-5 transition-opacity -z-10 blur-xl`} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Tools;
