import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Camera, Trash2, Image as ImageIcon, Plus } from "lucide-react";
import { KEYS, readJSON, writeJSON, type PortfolioItem } from "@/lib/storage";
import { toast } from "sonner";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "My Portfolio — Kashta-Kala" },
      { name: "description", content: "Showcase your finished carpentry work to win customer trust." },
    ],
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dataUrl, setDataUrl] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setItems(readJSON<PortfolioItem[]>(KEYS.portfolio, []));
  }, []);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) {
      toast.error("Image too large. Max 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setDataUrl(String(reader.result));
    reader.readAsDataURL(f);
  };

  const save = () => {
    if (!title.trim() || !dataUrl) {
      toast.error("Add a title and a photo");
      return;
    }
    const item: PortfolioItem = {
      id: crypto.randomUUID(),
      title: title.trim(),
      notes: notes.trim(),
      dataUrl,
      createdAt: Date.now(),
    };
    const next = [item, ...items];
    setItems(next);
    writeJSON(KEYS.portfolio, next);
    setTitle("");
    setNotes("");
    setDataUrl("");
    setAdding(false);
    toast.success("Added to portfolio");
  };

  const remove = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    writeJSON(KEYS.portfolio, next);
  };

  return (
    <div className="px-4 pt-5 pb-6">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <ImageIcon className="size-6 text-primary" /> My Portfolio
        </h1>
        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="bg-primary text-primary-foreground rounded-full size-10 flex items-center justify-center shadow-md active:scale-95 transition-transform"
            aria-label="Add photo"
          >
            <Plus className="size-5" />
          </button>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        Add photos of your finished work to show new customers.
      </p>

      {adding && (
        <div className="mt-4 bg-card border border-border rounded-2xl p-4 space-y-3">
          <div
            onClick={() => fileInput.current?.click()}
            className="aspect-video rounded-xl bg-secondary border-2 border-dashed border-border flex items-center justify-center overflow-hidden cursor-pointer"
          >
            {dataUrl ? (
              <img src={dataUrl} alt="preview" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center text-muted-foreground">
                <Camera className="size-8 mx-auto mb-2" />
                <div className="text-sm font-semibold">Tap to add photo</div>
                <div className="text-xs">JPG / PNG · max 4 MB</div>
              </div>
            )}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={onFile}
            className="hidden"
          />

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project title (e.g. Walnut bed for Sharma family)"
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:border-primary"
          />
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (wood, dimensions, customer feedback)"
            rows={2}
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:border-primary resize-none"
          />

          <div className="flex gap-2">
            <button
              onClick={() => {
                setAdding(false);
                setDataUrl("");
                setTitle("");
                setNotes("");
              }}
              className="flex-1 py-2 rounded-lg bg-secondary text-foreground text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={save}
              className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold"
            >
              Save
            </button>
          </div>
        </div>
      )}

      {items.length === 0 && !adding ? (
        <div className="mt-10 text-center">
          <div className="size-20 rounded-2xl bg-secondary mx-auto flex items-center justify-center">
            <ImageIcon className="size-8 text-muted-foreground" />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            No work added yet. Tap the + button to add your first photo.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3">
          {items.map((it) => (
            <article key={it.id} className="bg-card rounded-2xl overflow-hidden border border-border">
              <div className="aspect-square bg-muted">
                <img src={it.dataUrl} alt={it.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-2.5">
                <div className="text-sm font-semibold text-foreground line-clamp-1">{it.title}</div>
                {it.notes && (
                  <div className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{it.notes}</div>
                )}
                <button
                  onClick={() => remove(it.id)}
                  className="mt-2 text-[11px] text-destructive font-semibold flex items-center gap-1"
                >
                  <Trash2 className="size-3" /> Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
