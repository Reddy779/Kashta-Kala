// Local persistence helpers for Kashta-Kala
// Favorites, saved quotes, and portfolio photos are stored in localStorage
// so the prototype works instantly without authentication.

export const KEYS = {
  favorites: "kk:favorites",
  quotes: "kk:quotes",
  portfolio: "kk:portfolio",
} as const;

export function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota exceeded — ignore */
  }
}

export type Quote = {
  id: string;
  customer: string;
  item: string;
  woodType: string;
  sqft: number;
  woodRate: number;
  laborCost: number;
  extras: number;
  total: number;
  createdAt: number;
};

export type PortfolioItem = {
  id: string;
  title: string;
  notes: string;
  dataUrl: string; // base64 image
  createdAt: number;
};
