"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Trophy, Loader2, Plus, Users, Target, Calendar, Power, PowerOff,
  CheckCircle2, Clock, Sparkles,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface Sfida {
  id: string;
  titolo: string;
  descrizione: string;
  puntiRicompensa: number;
  obiettivo: number;
  tipo: string;
  inizio: string;
  fine: string;
  attivo: boolean;
  createdAt: string;
  partecipanti: number;
  completati: number;
}

const TIPI = [
  "SEGNALAZIONI", "RICERCHE", "PUNTI", "RICICLO",
];

export default function AdminSfidePage() {
  const [sfide, setSfide] = useState<Sfida[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creando, setCreando] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);

  const [titolo, setTitolo] = useState("");
  const [descrizione, setDescrizione] = useState("");
  const [punti, setPunti] = useState("50");
  const [obiettivo, setObiettivo] = useState("10");
  const [tipo, setTipo] = useState("");
  const [inizio, setInizio] = useState("");
  const [fine, setFine] = useState("");

  useEffect(() => {
    fetch("/api/admin/sfide")
      .then((r) => r.json())
      .then((data) => setSfide(Array.isArray(data) ? data : []))
      .catch(() => setSfide([]))
      .finally(() => setLoading(false));
  }, []);

  const carica = () =>
    fetch("/api/admin/sfide")
      .then((r) => r.json())
      .then((data) => setSfide(Array.isArray(data) ? data : []));

  const creaSfida = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreando(true);
    const res = await fetch("/api/admin/sfide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titolo, descrizione, puntiRicompensa: punti, obiettivo, tipo, inizio, fine }),
    });
    if (res.ok) {
      toast.success("Sfida creata");
      setShowForm(false);
      setTitolo(""); setDescrizione(""); setPunti("50"); setObiettivo("10"); setTipo(""); setInizio(""); setFine("");
      carica();
    } else toast.error("Errore");
    setCreando(false);
  };

  const toggleSfida = async (id: string, attivo: boolean) => {
    setToggling(id);
    await fetch("/api/admin/sfide", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, attivo: !attivo }),
    });
    setToggling(null);
    carica();
  };

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-40 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="r-dash-sec__mark">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-foreground">Sfide</h1>
              <p className="text-sm text-muted-foreground">
                {sfide.filter((s) => s.attivo).length} attive &middot; {sfide.length} totali
              </p>
            </div>
          </div>
          <button className="r-btn r-btn--sm" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" /> Nuova sfida
          </button>
        </div>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sfide.map((s, i) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <div className={cn("r-dash-card", !s.attivo && "opacity-60")}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#151816]/10",
                      s.attivo ? "bg-emerald-100" : "bg-[#fbfaf7]",
                    )}>
                      <Sparkles className={cn("h-5 w-5", s.attivo ? "text-emerald-700" : "text-[#999]")} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-extrabold text-[#151816]">{s.titolo}</h3>
                      <p className="text-xs font-medium capitalize text-[#666]">{s.tipo.toLowerCase()}</p>
                    </div>
                  </div>
                  <span className={cn(
                    "shrink-0 rounded-full border-2 border-[#151816] px-2 py-0.5 text-[10px] font-black",
                    s.attivo ? "bg-emerald-200 text-emerald-900" : "bg-white text-[#666]",
                  )}>
                    {s.attivo ? "Attiva" : "Off"}
                  </span>
                </div>

                <p className="mt-2.5 text-xs font-medium text-[#555] line-clamp-2">{s.descrizione}</p>

                <div className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1 text-xs font-bold text-[#444]">
                  <span className="flex items-center gap-1">
                    <Target className="h-3 w-3" /> {s.obiettivo}
                  </span>
                  <span className="flex items-center gap-1">
                    <Trophy className="h-3 w-3 text-amber-600" /> +{s.puntiRicompensa} pt
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" /> {s.partecipanti} iscritti
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" /> {s.completati} ok
                  </span>
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t-2 border-dashed border-[#151816]/10 pt-2.5">
                  <span className="text-[10px] font-medium text-[#999]">
                    {new Date(s.inizio).toLocaleDateString("it-IT")} &ndash; {new Date(s.fine).toLocaleDateString("it-IT")}
                  </span>
                  <button
                    onClick={() => toggleSfida(s.id, s.attivo)}
                    disabled={toggling === s.id}
                    aria-label={s.attivo ? "Disattiva" : "Attiva"}
                    className={cn("rounded-lg p-2 transition-colors", s.attivo ? "text-red-500 hover:bg-red-500/10" : "text-emerald-600 hover:bg-emerald-500/10")}
                  >
                    {toggling === s.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : s.attivo ? (
                      <PowerOff className="h-4 w-4" />
                    ) : (
                      <Power className="h-4 w-4" />
                    )}
                  </button>
                </div>
            </div>
          </motion.div>
        ))}
      </div>

      {sfide.length === 0 && (
        <p className="r-dash-empty">
          Nessuna sfida.<br />Crea la prima sfida
        </p>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuova sfida</DialogTitle>
            <DialogDescription>Crea una sfida per i cittadini</DialogDescription>
          </DialogHeader>
          <form onSubmit={creaSfida} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Titolo</label>
              <Input value={titolo} onChange={(e) => setTitolo(e.target.value)} required placeholder="es. Ricicla 10 volte" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Descrizione</label>
              <Input value={descrizione} onChange={(e) => setDescrizione(e.target.value)} required placeholder="Descrivi la sfida..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Tipo</label>
                <Select value={tipo} onValueChange={setTipo} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIPI.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Obiettivo</label>
                <Input type="number" value={obiettivo} onChange={(e) => setObiettivo(e.target.value)} required min={1} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Punti ricompensa</label>
              <Input type="number" value={punti} onChange={(e) => setPunti(e.target.value)} required min={1} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Inizio</label>
                <Input type="date" value={inizio} onChange={(e) => setInizio(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Fine</label>
                <Input type="date" value={fine} onChange={(e) => setFine(e.target.value)} required />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <button type="button" className="r-btn r-btn--sm r-btn--outline flex-1" onClick={() => setShowForm(false)}>Annulla</button>
              <button type="submit" className="r-btn r-btn--sm flex-1" disabled={creando}>
                {creando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Crea sfida
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
