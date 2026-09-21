"use client";

import { useState, useEffect } from "react";
import { Plus, Loader2, MapPin, Flag } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

interface Segnalazione {
  id: string;
  titolo: string;
  descrizione: string | null;
  tipologia: string;
  lat: number;
  lng: number;
  stato: string;
  createdAt: string;
  utente: { name: string | null; email: string };
}

const STATO_COLORS: Record<string, "warning" | "primary" | "success" | "ghost"> = {
  SEGNALATO: "warning",
  IN_LAVORAZIONE: "primary",
  RISOLTO: "success",
};

export default function SegnalazioniPage() {
  const [items, setItems] = useState<Segnalazione[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [titolo, setTitolo] = useState("");
  const [descrizione, setDescrizione] = useState("");
  const [tipologia, setTipologia] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/segnalazioni")
      .then((r) => r.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const invia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titolo || !tipologia) return;
    setSaving(true);
    const res = await fetch("/api/segnalazioni", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titolo, descrizione, tipologia }),
    });
    if (res.ok) {
      toast.success("Segnalazione inviata");
      setOpen(false);
      setTitolo("");
      setDescrizione("");
      setTipologia("");
      const data = await fetch("/api/segnalazioni").then((r) => r.json());
      setItems(Array.isArray(data) ? data : []);
    }
    setSaving(false);
  };

  const TIPOLOGIA_BADGE: Record<string, string> = {
    ABBANDONO: "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400",
    RACCOLTA: "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400",
    DANNO: "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400",
    ALTRO: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
  };

  return (
    <div className="space-y-4">
      <div className="r-dash-card">
          <div className="r-dash-sec">
            <div className="r-dash-sec__left">
              <div className="r-dash-sec__mark">
                <Flag className="h-4 w-4" />
              </div>
              <h2>Le mie segnalazioni</h2>
              {items.length > 0 && (
                <span className="rounded-full border-2 border-[#151816] bg-emerald-200 px-2 py-0.5 text-[11px] font-black text-emerald-900">
                  {items.length}
                </span>
              )}
            </div>
            <button className="r-btn r-btn--sm" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> Nuova segnalazione
            </button>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nuova segnalazione</DialogTitle>
              </DialogHeader>
              <form onSubmit={invia} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Titolo</label>
                  <input
                    value={titolo}
                    onChange={(e) => setTitolo(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="Titolo"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Tipologia</label>
                  <Select value={tipologia} onValueChange={setTipologia}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleziona" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ABBANDONO">Abbandono</SelectItem>
                      <SelectItem value="RACCOLTA">Raccolta</SelectItem>
                      <SelectItem value="DANNO">Danno</SelectItem>
                      <SelectItem value="ALTRO">Altro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Descrizione</label>
                  <textarea
                    value={descrizione}
                    onChange={(e) => setDescrizione(e.target.value)}
                    className="flex min-h-[80px] w-full rounded-xl border border-border bg-background px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="Descrivi"
                  />
                </div>
                <DialogFooter className="gap-2 sm:gap-2">
                  <button type="button" className="r-btn r-btn--sm r-btn--outline flex-1" onClick={() => setOpen(false)}>Annulla</button>
                  <button type="submit" className="r-btn r-btn--sm flex-1" disabled={!titolo || !tipologia || saving}>
                    {saving && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
                    Invia
                  </button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : items.length === 0 ? (
            <p className="r-dash-empty">
              Nessuna segnalazione.<br />Crea la tua prima segnalazione
            </p>
          ) : (
            <div className="space-y-2">
              {items.map((s) => (
                <div key={s.id} className="r-dash-item">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#151816]/10 bg-[#fbfaf7]">
                    <MapPin className="h-5 w-5 text-emerald-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-[#151816]">{s.titolo}</p>
                      <Badge variant={STATO_COLORS[s.stato] || "ghost"}>{s.stato.replace(/_/g, " ")}</Badge>
                    </div>
                    {s.descrizione && (
                      <p className="mt-0.5 text-sm font-medium text-[#666] line-clamp-2">{s.descrizione}</p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-medium text-[#666]">
                      <span className={cn("rounded-md border px-2 py-0.5", TIPOLOGIA_BADGE[s.tipologia] || "")}>
                        {s.tipologia}
                      </span>
                      <span>{formatDate(s.createdAt)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
