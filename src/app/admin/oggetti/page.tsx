"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Recycle, Loader2, Plus, Search, Pencil, X, Trash2, Scan, Building2, Check, Clock, User, AlertTriangle,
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
import { TIPOLOGIA_COLORI_BG } from "@/components/calendar/colori";

interface Oggetto {
  id: string;
  nome: string;
  categoria: string;
  istruzioni: string;
  curiosita: string | null;
  searchKeywords: string;
  immagineUrl: string | null;
}

const CATEGORIE = [
  "PLASTICA", "VETRO", "CARTA", "ORGANICO", "INDIFERENZIATO",
  "ALLUMINIO", "OLIO", "RAEE", "INGOMBRANTI", "TESSILE",
];

interface Proposta {
  id: string;
  userId: string;
  nome: string;
  categoria: string;
  istruzioni: string;
  curiosita: string | null;
  keywords: string;
  stato: string;
  fotoUrl: string | null;
  createdAt: string;
  user: { id: string; name: string | null; email: string };
}

export default function AdminOggettiPage() {
  const [oggetti, setOggetti] = useState<Oggetto[]>([]);
  const [proposte, setProposte] = useState<Proposta[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"oggetti" | "proposte">("oggetti");
  const [ricerca, setRicerca] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [modifica, setModifica] = useState<Oggetto | null>(null);
  const [creando, setCreando] = useState(false);
  const [scansionando, setScansionando] = useState(false);
  const [noApiKey, setNoApiKey] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [istruzioni, setIstruzioni] = useState("");
  const [curiosita, setCuriosita] = useState("");
  const [keywords, setKeywords] = useState("");

  useEffect(() => {
    Promise.all([caricaOggetti(), caricaProposte(), fetch("/api/check-apikey").then((r) => r.json()).then((d) => setNoApiKey(!d.hasKey))]).finally(() => setLoading(false));
  }, []);

  const caricaOggetti = () =>
    fetch("/api/admin/oggetti")
      .then((r) => r.json())
      .then((data) => setOggetti(Array.isArray(data) ? data : []))
      .catch(() => setOggetti([]));

  const caricaProposte = () =>
    fetch("/api/admin/oggetti/proposte")
      .then((r) => r.json())
      .then((data) => setProposte(Array.isArray(data) ? data : []))
      .catch(() => setProposte([]));

  const filtrati = oggetti.filter((o) => {
    const matchRicerca = !ricerca || o.nome.toLowerCase().includes(ricerca.toLowerCase()) || o.categoria.toLowerCase().includes(ricerca.toLowerCase());
    const matchCategoria = !filtroCategoria || o.categoria === filtroCategoria;
    return matchRicerca && matchCategoria;
  });

  const apriForm = (oggetto?: Oggetto) => {
    if (oggetto) {
      setModifica(oggetto);
      setNome(oggetto.nome);
      setCategoria(oggetto.categoria);
      setIstruzioni(oggetto.istruzioni);
      setCuriosita(oggetto.curiosita || "");
      setKeywords(oggetto.searchKeywords || "");
    } else {
      setModifica(null);
      setNome(""); setCategoria(""); setIstruzioni(""); setCuriosita(""); setKeywords("");
    }
    setShowForm(true);
  };

  const salva = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreando(true);
    const method = modifica ? "PUT" : "POST";
    const res = await fetch("/api/admin/oggetti", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(modifica ? { id: modifica.id, nome, categoria, istruzioni, curiosita, searchKeywords: keywords } : { nome, categoria, istruzioni, curiosita, searchKeywords: keywords }),
    });
    if (res.ok) {
      toast.success(modifica ? "Oggetto aggiornato" : "Oggetto creato");
      setShowForm(false);
      caricaOggetti();
    } else toast.error("Errore");
    setCreando(false);
  };

  const scanImage = async (file: File) => {
    setScansionando(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch("/api/admin/oggetti/scan", { method: "POST", body: fd });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.nome) setNome(data.nome);
      if (data.categoria) setCategoria(data.categoria);
      if (data.istruzioni) setIstruzioni(data.istruzioni);
      if (data.curiosita) setCuriosita(data.curiosita || "");
      if (data.keywords) setKeywords(data.keywords || "");
      toast.success(data.nome ? `Riconosciuto: ${data.nome}` : "Oggetto riconosciuto!");
    } catch {
      toast.error("Errore nel riconoscimento");
    } finally {
      setScansionando(false);
    }
  };

  const approvaProposta = async (id: string) => {
    const res = await fetch("/api/admin/oggetti/proposte", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, stato: "APPROVATO" }),
    });
    if (res.ok) {
      toast.success("Proposta approvata e aggiunta al database");
      caricaProposte();
      caricaOggetti();
    } else toast.error("Errore");
  };

  const rifiutaProposta = async (id: string) => {
    await fetch(`/api/admin/oggetti/proposte?id=${id}`, { method: "DELETE" });
    toast.success("Proposta rifiutata");
    caricaProposte();
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) scanImage(file);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const inAttesa = proposte.filter((p) => p.stato === "IN_ATTESA");

  return (
    <div className="space-y-4">
      {noApiKey && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="rounded-2xl border-2 border-amber-700 bg-amber-100 p-3 text-sm font-medium text-amber-900">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <p>Nessuna chiave API configurata. Aggiungila in <a href="/dashboard/impostazioni" className="font-bold underline underline-offset-2">Impostazioni</a> per usare la scansione AI.</p>
            </div>
          </div>
        </motion.div>
      )}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="r-dash-sec__mark">
              <Recycle className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-foreground">Oggetti Riciclo</h1>
              <p className="text-sm text-muted-foreground">{oggetti.length} oggetti &middot; {inAttesa.length} proposte in attesa</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
              <SelectTrigger className="h-11 w-full text-base sm:h-9 sm:w-36 sm:text-sm">
                <SelectValue placeholder="Tutte" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Tutte le categorie</SelectItem>
                {CATEGORIE.map((c) => (
                  <SelectItem key={c} value={c}>{c.toLowerCase()}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="relative w-full sm:w-44">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={ricerca} onChange={(e) => setRicerca(e.target.value)} placeholder="Cerca..." className="h-11 pl-8 text-base sm:h-9 sm:text-sm" />
            </div>
            <button className="r-btn r-btn--sm w-full sm:w-auto" onClick={() => apriForm()}>
              <Plus className="h-4 w-4" /> Nuovo
            </button>
          </div>
        </div>
      </motion.div>

      <div className="flex gap-1 rounded-2xl border-2 border-[#151816] bg-white p-1">
        <button
          onClick={() => setTab("oggetti")}
          className={cn("flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold transition-all", tab === "oggetti" ? "bg-[#151816] text-white" : "text-[#666] hover:text-[#151816]")}
        >
          <Recycle className="h-4 w-4" /> Oggetti ({oggetti.length})
        </button>
        <button
          onClick={() => setTab("proposte")}
          className={cn("flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold transition-all", tab === "proposte" ? "bg-[#151816] text-white" : "text-[#666] hover:text-[#151816]")}
        >
          <Building2 className="h-4 w-4" /> Proposte ({inAttesa.length})
        </button>
      </div>

      {tab === "oggetti" && (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtrati.map((o, i) => {
          const bg = TIPOLOGIA_COLORI_BG[o.categoria] || "bg-gray-100 text-gray-700";
          return (
            <motion.div
              key={o.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <div className="r-dash-card group relative">
                  <button
                    onClick={() => apriForm(o)}
                    aria-label="Modifica"
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-all hover:bg-[#151816]/5 hover:text-[#151816] sm:h-7 sm:w-7 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-3">
                    <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#151816]/10 text-xs font-black", bg)}>
                      {o.nome.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-extrabold text-[#151816]">{o.nome}</h3>
                      <span className="mt-0.5 inline-block rounded-full bg-[#151816]/10 px-1.5 py-0.5 text-[10px] font-black capitalize text-[#151816]">
                        {o.categoria.toLowerCase()}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-xs font-medium text-[#555] line-clamp-2">{o.istruzioni}</p>
                  {o.curiosita && (
                    <p className="mt-1 text-[11px] italic text-[#999] line-clamp-1">
                      {o.curiosita}
                    </p>
                  )}
              </div>
            </motion.div>
          );
        })}
      </div>
      )}

      {tab === "proposte" && (
        <div className="space-y-2.5">
          {proposte.length === 0 ? (
            <p className="r-dash-empty">Nessuna proposta da revisionare</p>
          ) : (
            proposte.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <div className={cn("r-dash-card", p.stato !== "IN_ATTESA" && "opacity-60")}>
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#151816]/10 text-xs font-black",
                          TIPOLOGIA_COLORI_BG[p.categoria] || "bg-gray-100 text-gray-700",
                        )}>
                          {p.nome.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-extrabold text-[#151816]">{p.nome}</h3>
                            <span className={cn(
                              "rounded-full border-2 border-[#151816] px-1.5 py-0.5 text-[10px] font-black",
                              p.stato === "IN_ATTESA" ? "bg-amber-200 text-amber-900" : p.stato === "APPROVATO" ? "bg-emerald-200 text-emerald-900" : "bg-white text-[#666]",
                            )}>
                              {p.stato === "IN_ATTESA" ? "In attesa" : p.stato === "APPROVATO" ? "Approvato" : "Rifiutato"}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs font-bold capitalize text-[#666]">
                            {p.categoria.toLowerCase()}
                          </p>
                          <p className="mt-1 text-xs font-medium text-[#555]">{p.istruzioni}</p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-medium text-[#999]">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" /> {p.user.name || p.user.email}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" /> {new Date(p.createdAt).toLocaleDateString("it")}
                            </span>
                          </div>
                        </div>
                      </div>
                      {p.stato === "IN_ATTESA" && (
                        <div className="flex gap-2">
                          <button className="r-btn r-btn--sm r-btn--outline flex-1 !text-red-600" onClick={() => rifiutaProposta(p.id)}>
                            <X className="h-3.5 w-3.5" /> Rifiuta
                          </button>
                          <button className="r-btn r-btn--sm flex-1" onClick={() => approvaProposta(p.id)}>
                            <Check className="h-3.5 w-3.5" /> Approva
                          </button>
                        </div>
                      )}
                    </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {tab === "oggetti" && filtrati.length === 0 && (
        <p className="r-dash-empty">
          {ricerca ? "Nessun oggetto trovato" : "Nessun oggetto nel database"}
        </p>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{modifica ? "Modifica oggetto" : "Nuovo oggetto"}</DialogTitle>
            <DialogDescription>
              {modifica ? "Modifica i dati dell'oggetto" : "Aggiungi un oggetto al database"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={salva} className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-3">
              <Scan className="h-5 w-5 text-primary shrink-0" />
              <span className="flex-1 text-sm text-muted-foreground">Scansiona un'immagine per compilare automaticamente</span>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
              <button type="button" className="r-btn r-btn--sm r-btn--outline shrink-0" disabled={scansionando || noApiKey} onClick={() => fileRef.current?.click()}>
                {scansionando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scan className="h-4 w-4" />}
                {scansionando ? "Analisi..." : "Scan AI"}
              </button>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Nome</label>
              <Input value={nome} onChange={(e) => setNome(e.target.value)} required placeholder="es. Bottiglia di plastica" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Categoria</label>
              <Select value={categoria} onValueChange={setCategoria} required>
                <SelectTrigger>
                  <SelectValue placeholder="Seleziona categoria" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIE.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Istruzioni</label>
              <textarea
                value={istruzioni}
                onChange={(e) => setIstruzioni(e.target.value)}
                required
                rows={3}
                placeholder="Come si ricicla..."
                className="w-full rounded-xl border border-input bg-card px-4 py-2.5 text-sm shadow-sm transition-all placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Curiosità</label>
              <Input value={curiosita} onChange={(e) => setCuriosita(e.target.value)} placeholder="Curiosità (opzionale)" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Parole chiave</label>
              <Input value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="es. acqua, pet, riciclo" />
            </div>
            <DialogFooter className="gap-2">
              <button type="button" className="r-btn r-btn--sm r-btn--outline flex-1" onClick={() => setShowForm(false)}>Annulla</button>
              <button type="submit" className="r-btn r-btn--sm flex-1" disabled={creando}>
                {creando ? <Loader2 className="h-4 w-4 animate-spin" /> : modifica ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {modifica ? "Salva modifiche" : "Crea oggetto"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
