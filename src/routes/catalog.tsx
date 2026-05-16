import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Heart, Search, Calculator } from "lucide-react";
import { CATEGORIES, DESIGNS } from "@/lib/catalog";
import { KEYS, readJSON, writeJSON } from "@/lib/storage";
import { toast } from "sonner";

export const Route = createFileRoute("/catalog")({
  head: () => ({
    meta: [
      { title: "Design Catalog — Kashta-Kala" },
      { name: "description", content: "Browse modern sofas, beds, cabinets, and more. Favorite the designs your customers love." },
    ],
  }),
  component: CatalogPage,
});

function CatalogPage() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [onlyFavs, setOnlyFavs] = useState(false);

  useEffect(() => {
    setFavorites(readJSON<string[]>(KEYS.favorites, []));
  }, []);

  const toggleFav = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeJSON(KEYS.favorites, next);
      toast.success(next.includes(id) ? "Added to favorites" : "Removed from favorites");
      return next;
    });
  };

  const filtered = useMemo(() => {
    return DESIGNS.filter((d) => {
      if (category !== "All" && d.category !== category) return false;
      if (onlyFavs && !favorites.includes(d.id)) return false;
      if (query && !d.name.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [category, query, onlyFavs, favorites]);

  return (
    <div>
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="px-4 pt-5 pb-3">
          <h1 className="text-2xl font-bold text-foreground">Design Catalog</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "design" : "designs"}
          </p>
        </div>

        {/* Search */}
        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search designs..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Category pills */}
        <div className="px-4 pb-3 flex gap-2 overflow-x-auto scrollbar-hide">
          <button
            onClick={() => setOnlyFavs((v) => !v)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors flex items-center gap-1 ${
              onlyFavs
                ? "bg-accent text-accent-foreground border-accent"
                : "bg-card text-muted-foreground border-border"
            }`}
          >
            <Heart className={`size-3.5 ${onlyFavs ? "fill-current" : ""}`} />
            Favorites
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                category === c
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="px-4 py-4 grid grid-cols-2 gap-3">
        {filtered.map((d) => {
          const fav = favorites.includes(d.id);
          return (
            <article
              key={d.id}
              className="bg-card rounded-2xl overflow-hidden border border-border flex flex-col"
            >
              <div className="relative aspect-square bg-muted">
                <img
                  src={d.image}
                  alt={d.name}
                  width={800}
                  height={800}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => toggleFav(d.id)}
                  aria-label={fav ? "Remove from favorites" : "Add to favorites"}
                  className="absolute top-2 right-2 size-9 rounded-full bg-background/90 backdrop-blur flex items-center justify-center shadow-sm active:scale-90 transition-transform"
                >
                  <Heart
                    className={`size-4.5 ${
                      fav ? "fill-destructive text-destructive" : "text-foreground"
                    }`}
                  />
                </button>
              </div>
              <div className="p-3 flex-1 flex flex-col">
                <div className="text-[10px] text-accent font-bold uppercase tracking-wider">
                  {d.category}
                </div>
                <h3 className="text-sm font-semibold text-foreground line-clamp-2 mt-0.5">
                  {d.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2 flex-1">
                  {d.description}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    ~<span className="text-foreground font-semibold">{d.estSqft}</span> sq ft
                  </span>
                  <Link
                    to="/estimator"
                    search={{ preset: d.id }}
                    className="text-[11px] text-primary font-semibold flex items-center gap-1"
                  >
                    <Calculator className="size-3" /> Estimate
                  </Link>
                </div>
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-2 text-center py-16 text-muted-foreground text-sm">
            No designs found. Try a different filter.
          </div>
        )}
      </div>
    </div>
  );
}
