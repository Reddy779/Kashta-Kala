import { createFileRoute, Link } from "@tanstack/react-router";
import { LayoutGrid, Calculator, Receipt, Image as ImageIcon, ArrowRight, Hammer, Heart } from "lucide-react";
import hero from "@/assets/hero-carpenter.jpg";
import { DESIGNS } from "@/lib/catalog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kashta-Kala — Modern Designs for Local Carpenters" },
      { name: "description", content: "Browse modern furniture designs, estimate wood needed, and create instant price quotes for your customers." },
    ],
  }),
  component: HomePage,
});

const ACTIONS = [
  { to: "/catalog", label: "Design Catalog", desc: "Browse modern furniture", icon: LayoutGrid },
  { to: "/estimator", label: "Material Estimator", desc: "Calculate wood needed", icon: Calculator },
  { to: "/quote", label: "Price Quote", desc: "Instant cost calculator", icon: Receipt },
  { to: "/portfolio", label: "My Portfolio", desc: "Showcase your work", icon: ImageIcon },
] as const;

function HomePage() {
  const featured = DESIGNS.slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <header className="relative overflow-hidden">
        <img
          src={hero}
          alt="Carpenter crafting modern wooden furniture in workshop"
          width={1200}
          height={800}
          className="w-full h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <div className="flex items-center gap-2 text-accent mb-2">
            <Hammer className="size-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Kashta-Kala
            </span>
          </div>
          <h1 className="text-3xl font-bold leading-tight text-foreground">
            Modern designs.
            <br />
            <span className="text-primary">Honest quotes.</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-xs">
            The digital design catalog every local artisan deserves.
          </p>
        </div>
      </header>

      {/* Quick actions */}
      <section className="px-4 py-5">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Tools
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {ACTIONS.map(({ to, label, desc, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group bg-card border border-border rounded-2xl p-4 hover:border-primary/40 hover:shadow-md transition-all active:scale-[0.98]"
            >
              <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Icon className="size-5" />
              </div>
              <div className="font-semibold text-sm text-foreground">{label}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured catalog */}
      <section className="px-4 pb-6">
        <div className="flex items-end justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Featured Designs
            </h2>
            <p className="text-lg font-bold text-foreground">Pre-loaded catalog</p>
          </div>
          <Link
            to="/catalog"
            className="text-sm text-primary font-semibold flex items-center gap-1"
          >
            View all <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {featured.map((d) => (
            <Link
              key={d.id}
              to="/catalog"
              className="bg-card rounded-2xl overflow-hidden border border-border hover:shadow-md transition-shadow"
            >
              <div className="aspect-square bg-muted overflow-hidden">
                <img
                  src={d.image}
                  alt={d.name}
                  width={800}
                  height={800}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2.5">
                <div className="text-[11px] text-accent font-semibold uppercase">
                  {d.category}
                </div>
                <div className="text-sm font-semibold text-foreground line-clamp-1">
                  {d.name}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Tip */}
      <section className="px-4 pb-2">
        <div className="bg-secondary border border-border rounded-2xl p-4 flex gap-3">
          <Heart className="size-5 text-accent shrink-0 mt-0.5" />
          <div className="text-sm text-foreground">
            Tap the heart on any design to save it as a favorite for quick access during customer visits.
          </div>
        </div>
      </section>
    </div>
  );
}
