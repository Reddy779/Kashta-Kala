import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Home, LayoutGrid, Calculator, Receipt, Image as ImageIcon } from "lucide-react";
import { Toaster } from "sonner";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/catalog", label: "Catalog", icon: LayoutGrid },
  { to: "/estimator", label: "Estimate", icon: Calculator },
  { to: "/quote", label: "Quote", icon: Receipt },
  { to: "/portfolio", label: "Work", icon: ImageIcon },
] as const;

export function AppShell() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 pb-24 max-w-md w-full mx-auto">
        <Outlet />
      </main>

      <nav
        className="fixed bottom-0 left-0 right-0 border-t border-border bg-card/95 backdrop-blur-md z-50"
        aria-label="Primary"
      >
        <div className="max-w-md mx-auto grid grid-cols-5">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active =
              to === "/" ? pathname === "/" : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-col items-center gap-1 py-2.5 text-xs transition-colors ${
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon
                  className={`size-5 ${active ? "stroke-[2.5]" : ""}`}
                  aria-hidden
                />
                <span className={active ? "font-semibold" : ""}>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <Toaster position="top-center" richColors />
    </div>
  );
}
