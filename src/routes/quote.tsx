import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { zodValidator } from "@tanstack/zod-adapter";
import { Receipt, Save, Trash2, Share2 } from "lucide-react";
import { WOOD_TYPES } from "@/lib/catalog";
import { KEYS, readJSON, writeJSON, type Quote } from "@/lib/storage";
import { toast } from "sonner";

const searchSchema = z.object({
  sqft: z.coerce.number().optional(),
  wood: z.string().optional(),
  rate: z.coerce.number().optional(),
});

export const Route = createFileRoute("/quote")({
  validateSearch: zodValidator(searchSchema),
  head: () => ({
    meta: [
      { title: "Price Quote — Kashta-Kala" },
      { name: "description", content: "Generate clean price quotes with material, labor, and extras. Save for future reference." },
    ],
  }),
  component: QuotePage,
});

function QuotePage() {
  const search = Route.useSearch();

  const [customer, setCustomer] = useState("");
  const [item, setItem] = useState("");
  const [woodType, setWoodType] = useState(search.wood ?? "Teak");
  const [sqft, setSqft] = useState(String(search.sqft ?? 30));
  const [rate, setRate] = useState(String(search.rate ?? WOOD_TYPES.find((w) => w.name === (search.wood ?? "Teak"))?.ratePerSqft ?? 560));
  const [labor, setLabor] = useState("3500");
  const [extras, setExtras] = useState("500");

  const [quotes, setQuotes] = useState<Quote[]>([]);
  useEffect(() => {
    setQuotes(readJSON<Quote[]>(KEYS.quotes, []));
  }, []);

  const calc = useMemo(() => {
    const s = parseFloat(sqft) || 0;
    const r = parseFloat(rate) || 0;
    const l = parseFloat(labor) || 0;
    const e = parseFloat(extras) || 0;
    const material = s * r;
    const total = material + l + e;
    return { material, total };
  }, [sqft, rate, labor, extras]);

  const save = () => {
    if (!customer.trim() || !item.trim()) {
      toast.error("Add customer name and item to save");
      return;
    }
    const q: Quote = {
      id: crypto.randomUUID(),
      customer: customer.trim(),
      item: item.trim(),
      woodType,
      sqft: parseFloat(sqft) || 0,
      woodRate: parseFloat(rate) || 0,
      laborCost: parseFloat(labor) || 0,
      extras: parseFloat(extras) || 0,
      total: Math.round(calc.total),
      createdAt: Date.now(),
    };
    const next = [q, ...quotes];
    setQuotes(next);
    writeJSON(KEYS.quotes, next);
    toast.success("Quote saved");
  };

  const remove = (id: string) => {
    const next = quotes.filter((q) => q.id !== id);
    setQuotes(next);
    writeJSON(KEYS.quotes, next);
  };

  const share = (q: Quote) => {
    const text =
      `Kashta-Kala Quote\n` +
      `Customer: ${q.customer}\n` +
      `Item: ${q.item}\n` +
      `Wood: ${q.woodType} — ${q.sqft} sq ft @ ₹${q.woodRate}/sq ft\n` +
      `Material: ₹${(q.sqft * q.woodRate).toLocaleString("en-IN")}\n` +
      `Labor: ₹${q.laborCost.toLocaleString("en-IN")}\n` +
      `Extras: ₹${q.extras.toLocaleString("en-IN")}\n` +
      `TOTAL: ₹${q.total.toLocaleString("en-IN")}`;
    if (navigator.share) {
      navigator.share({ title: "Quote", text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      toast.success("Quote copied to clipboard");
    }
  };

  return (
    <div className="px-4 pt-5 pb-6">
      <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <Receipt className="size-6 text-primary" /> Price Quote
      </h1>
      <p className="text-sm text-muted-foreground mt-1">
        Build a clean quote in seconds.
      </p>

      <div className="mt-5 bg-card border border-border rounded-2xl p-4 space-y-3">
        <Input label="Customer name" value={customer} onChange={setCustomer} placeholder="Ramesh Verma" />
        <Input label="Item" value={item} onChange={setItem} placeholder="King-size bed" />

        <div>
          <label className="text-xs text-muted-foreground">Wood type</label>
          <select
            value={woodType}
            onChange={(e) => {
              setWoodType(e.target.value);
              const w = WOOD_TYPES.find((w) => w.name === e.target.value);
              if (w) setRate(String(w.ratePerSqft));
            }}
            className="w-full mt-1 px-3 py-2 rounded-lg bg-background border border-border text-sm"
          >
            {WOOD_TYPES.map((w) => (
              <option key={w.name} value={w.name}>{w.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input label="Sq ft of wood" value={sqft} onChange={setSqft} type="number" />
          <Input label="Rate ₹/sq ft" value={rate} onChange={setRate} type="number" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Labor cost ₹" value={labor} onChange={setLabor} type="number" />
          <Input label="Extras ₹" value={extras} onChange={setExtras} type="number" />
        </div>
      </div>

      {/* Total */}
      <div className="mt-4 rounded-2xl p-5 bg-gradient-to-br from-primary to-primary-glow text-primary-foreground">
        <div className="flex justify-between text-sm opacity-90">
          <span>Material ({sqft} × ₹{rate})</span>
          <span>₹{calc.material.toLocaleString("en-IN")}</span>
        </div>
        <div className="flex justify-between text-sm opacity-90 mt-1">
          <span>Labor</span>
          <span>₹{Number(labor || 0).toLocaleString("en-IN")}</span>
        </div>
        <div className="flex justify-between text-sm opacity-90 mt-1">
          <span>Extras</span>
          <span>₹{Number(extras || 0).toLocaleString("en-IN")}</span>
        </div>
        <div className="mt-3 pt-3 border-t border-primary-foreground/20 flex justify-between items-end">
          <span className="text-sm opacity-90">Total quote</span>
          <span className="text-3xl font-bold">₹{Math.round(calc.total).toLocaleString("en-IN")}</span>
        </div>

        <button
          onClick={save}
          className="mt-4 w-full bg-background text-foreground rounded-xl py-2.5 font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
        >
          <Save className="size-4" /> Save quote
        </button>
      </div>

      {/* Saved quotes */}
      {quotes.length > 0 && (
        <section className="mt-6">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">
            Saved quotes ({quotes.length})
          </h2>
          <div className="space-y-2">
            {quotes.map((q) => (
              <div key={q.id} className="bg-card border border-border rounded-xl p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{q.customer}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {q.item} · {q.woodType} · {q.sqft} sq ft
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(q.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-primary">
                      ₹{q.total.toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => share(q)}
                    className="flex-1 text-xs font-semibold py-1.5 rounded-lg bg-secondary text-foreground flex items-center justify-center gap-1"
                  >
                    <Share2 className="size-3.5" /> Share
                  </button>
                  <button
                    onClick={() => remove(q.id)}
                    className="text-xs font-semibold py-1.5 px-3 rounded-lg bg-destructive/10 text-destructive flex items-center gap-1"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="text-xs text-muted-foreground">{label}</label>
      <input
        type={type}
        inputMode={type === "number" ? "decimal" : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full mt-1 px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:border-primary"
      />
    </div>
  );
}
