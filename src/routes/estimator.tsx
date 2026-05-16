import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { zodValidator } from "@tanstack/zod-adapter";
import { Calculator, Info, Receipt } from "lucide-react";
import { DESIGNS, WOOD_TYPES } from "@/lib/catalog";

const searchSchema = z.object({ preset: z.string().optional() });

export const Route = createFileRoute("/estimator")({
  validateSearch: zodValidator(searchSchema),
  head: () => ({
    meta: [
      { title: "Material Estimator — Kashta-Kala" },
      { name: "description", content: "Estimate square feet of wood needed for any furniture build. Supports multiple wood types." },
    ],
  }),
  component: EstimatorPage,
});

function EstimatorPage() {
  const { preset } = Route.useSearch();
  const presetDesign = preset ? DESIGNS.find((d) => d.id === preset) : undefined;

  // dimensions in inches
  const [length, setLength] = useState(presetDesign ? "72" : "60");
  const [width, setWidth] = useState(presetDesign ? "36" : "24");
  const [height, setHeight] = useState(presetDesign ? "30" : "30");
  const [panels, setPanels] = useState("4"); // number of major surfaces
  const [woodIdx, setWoodIdx] = useState(3); // teak default
  const [wastage, setWastage] = useState(15);

  const wood = WOOD_TYPES[woodIdx];

  const result = useMemo(() => {
    const L = parseFloat(length) || 0;
    const W = parseFloat(width) || 0;
    const H = parseFloat(height) || 0;
    const P = Math.max(parseInt(panels) || 0, 1);

    // Surface area approach: average panel = (L*W + L*H + W*H)*2 / 6 — simplified.
    // We compute total surface area of bounding box and scale by panel ratio.
    const boxSurfaceSqIn = 2 * (L * W + L * H + W * H);
    const panelRatio = P / 6; // 6 = full enclosed box
    const usedSqIn = boxSurfaceSqIn * panelRatio;
    const baseSqFt = usedSqIn / 144;
    const withWastage = baseSqFt * (1 + wastage / 100);
    const cost = withWastage * wood.ratePerSqft;
    const volumeCft = (L * W * H) / 1728;

    return {
      baseSqFt: Number(baseSqFt.toFixed(2)),
      finalSqFt: Number(withWastage.toFixed(2)),
      cost: Math.round(cost),
      volumeCft: Number(volumeCft.toFixed(2)),
    };
  }, [length, width, height, panels, wastage, wood]);

  return (
    <div className="px-4 pt-5 pb-6">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Calculator className="size-6 text-primary" />
          Material Estimator
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Enter dimensions in inches. Get sq ft of wood and rough cost.
        </p>
      </div>

      {presetDesign && (
        <div className="mb-4 p-3 bg-accent/15 border border-accent/30 rounded-xl text-sm">
          Pre-filled for <strong>{presetDesign.name}</strong>. Adjust as needed.
        </div>
      )}

      {/* Dimensions */}
      <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
        <h2 className="text-sm font-bold text-foreground">Dimensions (inches)</h2>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Length" value={length} onChange={setLength} />
          <Field label="Width" value={width} onChange={setWidth} />
          <Field label="Height" value={height} onChange={setHeight} />
        </div>
        <Field
          label="Major panels (sides + top + back + shelves)"
          value={panels}
          onChange={setPanels}
          help="Typical: cabinet 6, table 2, bed 4"
        />
      </div>

      {/* Wood type */}
      <div className="bg-card border border-border rounded-2xl p-4 mt-4 space-y-3">
        <h2 className="text-sm font-bold text-foreground">Wood type</h2>
        <div className="grid grid-cols-2 gap-2">
          {WOOD_TYPES.map((w, i) => (
            <button
              key={w.name}
              onClick={() => setWoodIdx(i)}
              className={`px-3 py-2.5 rounded-xl border text-left transition-colors ${
                woodIdx === i
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-border text-foreground"
              }`}
            >
              <div className="text-sm font-semibold">{w.name}</div>
              <div className="text-[11px] opacity-80">₹{w.ratePerSqft}/sq ft</div>
            </button>
          ))}
        </div>

        <div>
          <label className="text-xs text-muted-foreground flex justify-between">
            <span>Wastage allowance</span>
            <span className="font-semibold text-foreground">{wastage}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={30}
            value={wastage}
            onChange={(e) => setWastage(parseInt(e.target.value))}
            className="w-full mt-1 accent-primary"
          />
        </div>
      </div>

      {/* Result */}
      <div className="mt-4 rounded-2xl p-5 bg-gradient-to-br from-primary to-primary-glow text-primary-foreground">
        <div className="text-xs uppercase tracking-wider opacity-80">Estimated material</div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-4xl font-bold">{result.finalSqFt}</span>
          <span className="text-lg opacity-80">sq ft</span>
        </div>
        <div className="text-xs opacity-80 mt-1">
          Base {result.baseSqFt} sq ft + {wastage}% wastage · Volume {result.volumeCft} cu ft
        </div>

        <div className="mt-4 pt-4 border-t border-primary-foreground/20 flex items-end justify-between">
          <div>
            <div className="text-xs opacity-80">Rough material cost ({wood.name})</div>
            <div className="text-2xl font-bold mt-0.5">₹{result.cost.toLocaleString("en-IN")}</div>
          </div>
          <Link
            to="/quote"
            search={{ sqft: result.finalSqFt, wood: wood.name, rate: wood.ratePerSqft }}
            className="bg-background text-foreground rounded-xl px-3 py-2 text-sm font-semibold flex items-center gap-1.5"
          >
            <Receipt className="size-4" /> Make quote
          </Link>
        </div>
      </div>

      <div className="mt-4 p-3 bg-secondary rounded-xl text-xs text-muted-foreground flex gap-2">
        <Info className="size-4 shrink-0 mt-0.5" />
        <p>
          Formula: surface area = 2(LW + LH + WH), scaled by your panel count out of 6,
          converted from sq inches to sq ft, then padded for wastage.
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  help,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  help?: string;
}) {
  return (
    <div>
      <label className="text-xs text-muted-foreground">{label}</label>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full mt-1 px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:border-primary"
      />
      {help && <div className="text-[10px] text-muted-foreground mt-1">{help}</div>}
    </div>
  );
}
