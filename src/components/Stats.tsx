const stats = [
  {
    value: "100%",
    label: "Free to Use"
  },
  {
    value: "Fast",
    label: "Instant Results"
  },
  {
    value: "Secure",
    label: "No Data Stored"
  },
  {
    value: "24/7",
    label: "Always Available"
  }
];

const Stats = () => {
  return (
    <section className="py-16">
      <div className="container mx-auto px-6">
        <div className="rounded-2xl border border-primary/50 bg-card/50 backdrop-blur-sm p-8 md:p-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat) => (
              <div key={stat.label} className="space-y-2">
                <div className="text-3xl md:text-4xl font-bold text-primary">
                  {stat.value}
                </div>
                <div className="text-muted-foreground text-sm">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Stats;
