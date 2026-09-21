"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Recycle, Loader2, Plus, Trash2, Scan, Camera, CheckCircle, Sparkles, Building2, Star, AlertTriangle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn, formatDate } from "@/lib/utils";

interface Riciclo {
  id: string;
  tipologia: string;
  quantita: number;
  data: string;
  note: string | null;
}

const TIPOLOGIA_ICONE: Record<string, string> = {
  PLASTICA: "🥤",
  VETRO: "🍾",
  CARTA: "📦",
  ORGANICO: "🥬",
  INDIFERENZIATO: "🗑️",
  ALLUMINIO: "🥫",
  OLIO: "🫒",
  RAEE: "🔋",
  INGOMBRANTI: "🪑",
  TESSILE: "👕",
};

const TIPOLOGIA_COLORI: Record<string, string> = {
  PLASTICA: "bg-amber-100 text-amber-700 border-amber-200",
  VETRO: "bg-green-100 text-green-700 border-green-200",
  CARTA: "bg-blue-100 text-blue-700 border-blue-200",
  ORGANICO: "bg-emerald-100 text-emerald-700 border-emerald-200",
  INDIFERENZIATO: "bg-gray-100 text-gray-700 border-gray-200",
  ALLUMINIO: "bg-yellow-100 text-yellow-700 border-yellow-200",
  OLIO: "bg-orange-100 text-orange-700 border-orange-200",
  RAEE: "bg-red-100 text-red-700 border-red-200",
  INGOMBRANTI: "bg-purple-100 text-purple-700 border-purple-200",
  TESSILE: "bg-pink-100 text-pink-700 border-pink-200",
};

export default function RicicloPage() {
  const [items, setItems] = useState<Riciclo[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [tipologia, setTipologia] = useState("");
  const [quantita, setQuantita] = useState("");
  const [saving, setSaving] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const [scansionando, setScansionando] = useState(false);
  const [scanFase, setScanFase] = useState<"idle" | "scanning" | "done">("idle");
  const [noApiKey, setNoApiKey] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [risultato, setRisultato] = useState<{
    riconosciuto: string;
    categoria: string;
    descrizione: string;
    curiosita: string;
    presenteInDb: boolean;
    imageBase64?: string;
    pesoKg: number;
    punti: number;
  } | null>(null);
  const [showRegister, setShowRegister] = useState(false);
  const [nomeOggetto, setNomeOggetto] = useState("");
  const [registrato, setRegistrato] = useState(false);
  const [showScanChoice, setShowScanChoice] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setShowScanChoice(false);
      setShowCamera(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      toast.error("Impossibile accedere alla fotocamera");
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      stopCamera();
      const file = new File([blob], "photo.jpg", { type: "image/jpeg" });
      scanImage(file);
    }, "image/jpeg");
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setShowCamera(false);
  };

  useEffect(() => {
    Promise.all([
      fetch("/api/riciclo").then((r) => r.json()),
      fetch("/api/check-apikey").then((r) => r.json()),
    ])
      .then(([data, keyCheck]) => {
        setItems(Array.isArray(data) ? data : []);
        setNoApiKey(!keyCheck.hasKey);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const carica = () => {
    fetch("/api/riciclo")
      .then((r) => r.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => setItems([]));
  };

  const invia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipologia || !quantita) return;
    setSaving(true);
    const res = await fetch("/api/riciclo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipologia, quantita: Number(quantita), note: nomeOggetto || null }),
    });
    if (res.ok) {
      toast.success("Riciclo registrato!");
      setOpen(false);
      setShowRegister(false);
      setRegistrato(true);
      setTipologia("");
      setQuantita("");
      setNomeOggetto("");
      carica();
    }
    setSaving(false);
  };

  const elimina = async (id: string) => {
    await fetch(`/api/riciclo?id=${id}`, { method: "DELETE" });
    carica();
  };

  const scanImage = async (file: File) => {
    setScansionando(true);
    setScanFase("scanning");
    setRisultato(null);
    setShowRegister(false);
    setRegistrato(false);

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    await new Promise((r) => setTimeout(r, 1200));

    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch("/api/riciclo/scan", { method: "POST", body: fd });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Errore scan");
      }
      const data = await res.json();
      setRisultato(data);
      setScanFase("done");
      const msg = data.riconosciuto
        ? `${data.riconosciuto} — ${data.punti} punti guadagnati!`
        : "Scansione completata";
      toast.success(msg);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Errore nel riconoscimento");
      setScanFase("idle");
    } finally {
      setScansionando(false);
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) scanImage(file);
  };

  const totali = items.reduce<Record<string, number>>((acc, r) => {
    acc[r.tipologia] = (acc[r.tipologia] || 0) + r.quantita;
    return acc;
  }, {});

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
        <div className="flex items-center gap-3">
          <div className="r-dash-sec__mark">
            <Recycle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-foreground">Riciclo</h1>
            <p className="text-sm text-muted-foreground">Scansiona un oggetto per sapere dove buttarlo</p>
          </div>
        </div>
      </motion.div>

      <div
        className={cn(
          "r-dash-card relative overflow-hidden transition-all duration-500",
          scanFase === "scanning" && "border-emerald-600",
        )}
      >
        {scanFase === "scanning" && (
          <motion.div
            className="pointer-events-none absolute inset-0 z-10"
            initial={false}
            animate={{ opacity: [0, 0.15, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
            <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-transparent via-primary to-transparent" />
            <div className="absolute inset-y-0 right-0 w-1 bg-gradient-to-b from-transparent via-primary to-transparent" />
          </motion.div>
        )}
        <div className="p-1">
          {scanFase === "scanning" && preview ? (
            <div className="relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative mx-auto max-w-[200px] overflow-hidden rounded-2xl"
              >
                <img src={preview} alt="scan" className="h-48 w-full object-cover" />
                <motion.div
                  className="absolute left-0 right-0 h-1 bg-primary shadow-[0_0_12px_rgba(59,130,246,0.8)]"
                  animate={{ top: ["0%", "100%"] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                />
              </motion.div>
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Scan className="h-4 w-4 text-primary" />
                </motion.div>
                Analisi in corso...
              </div>
            </div>
          ) : scanFase === "done" && risultato && risultato.imageBase64 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-4"
            >
              <div className="relative shrink-0">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className="h-20 w-20 overflow-hidden rounded-2xl border-2 border-primary/20"
                >
                  <img src={risultato.imageBase64} alt="" className="h-full w-full object-cover" />
                </motion.div>
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                  className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-green-500 text-white shadow"
                >
                  <CheckCircle className="h-4 w-4" />
                </motion.div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-foreground capitalize">{risultato.riconosciuto}</h3>
                  <Badge className={cn("text-xs capitalize border", TIPOLOGIA_COLORI[risultato.categoria] || "")}>
                    {risultato.categoria.toLowerCase()}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{risultato.descrizione}</p>
                    {risultato.pesoKg > 0 && <p className="mt-0.5 text-xs text-muted-foreground">Peso stimato: <strong>{risultato.pesoKg} kg</strong></p>}
              </div>
            </motion.div>
          ) : (
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                <Camera className="h-7 w-7 text-primary" />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-base font-semibold text-foreground">Scansione AI</h3>
                <p className="text-sm text-muted-foreground">Fai una foto all&apos;oggetto per scoprire come riciclarlo correttamente</p>
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
              <button disabled={scansionando || noApiKey} onClick={() => fileRef.current?.click()} className="r-btn w-full shrink-0 sm:w-auto">
                <Scan className="h-5 w-5" /> Scansiona
              </button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {risultato && scanFase === "done" && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.95 }}
          >
            <div className="r-dash-card overflow-hidden">
              <div className="p-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={cn(
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      risultato.presenteInDb ? "bg-primary/10 text-primary" : "bg-amber-100 text-amber-600",
                    )}>
                      {risultato.presenteInDb ? <CheckCircle className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-foreground capitalize">{risultato.riconosciuto}</h3>
                        <Badge className={cn("shrink-0 text-[10px] capitalize border", TIPOLOGIA_COLORI[risultato.categoria] || "")}>
                          {risultato.categoria.toLowerCase()}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{risultato.descrizione}</p>
                      {risultato.curiosita && <p className="mt-0.5 text-[11px] italic text-muted-foreground/70">{risultato.curiosita}</p>}
                    </div>
                  </div>
                  <Badge className={cn(
                    "shrink-0 text-xs",
                    !risultato.presenteInDb ? "bg-amber-500 text-white" : "bg-primary text-white",
                  )}>
                    <Star className="mr-0.5 h-3 w-3 fill-current" />+{risultato.punti}
                  </Badge>
                </div>
                {!risultato.presenteInDb && (
                  <p className="mt-2 text-[11px] text-amber-600">
                    <Building2 className="mr-1 inline h-3 w-3" />
                    Proposta inviata all&apos;admin
                  </p>
                )}
                <div className="mt-3 flex items-center gap-2">
                  <button className="r-btn r-btn--sm flex-1" disabled={registrato}
                    onClick={() => {
                      setTipologia(risultato.categoria);
                      setQuantita(risultato.pesoKg ? String(risultato.pesoKg) : "");
                      setNomeOggetto(risultato.riconosciuto);
                      setShowRegister(true);
                    }}
                  >
                    {registrato ? <CheckCircle className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    {registrato ? "Fatto" : "Registra"}
                  </button>
                  <button className="r-btn r-btn--sm r-btn--outline flex-1"
                    onClick={() => {
                      setScanFase("idle");
                      setRisultato(null);
                      setRegistrato(false);
                      setPreview(null);
                    }}
                  >
                    <Scan className="h-3.5 w-3.5" /> Nuova scan
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={showRegister || open} onOpenChange={(v) => { setShowRegister(v); setOpen(v); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registra riciclo</DialogTitle>
          </DialogHeader>
          <form onSubmit={invia} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Tipologia</label>
              <Select value={tipologia} onValueChange={setTipologia}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleziona" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(TIPOLOGIA_ICONE).map((t) => (
                    <SelectItem key={t} value={t}>
                      {TIPOLOGIA_ICONE[t]} {t.toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Quantità (kg)</label>
              <input
                type="number"
                step="0.1"
                value={quantita}
                onChange={(e) => setQuantita(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-border bg-background px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="0.0"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setShowRegister(false); setOpen(false); }}>Annulla</Button>
              <Button type="submit" disabled={!tipologia || !quantita || saving}>
                {saving && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
                Salva
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="r-dash-card">
          <div className="r-dash-sec">
            <div className="r-dash-sec__left">
              <div className="r-dash-sec__mark">
                <Recycle className="h-4 w-4" />
              </div>
              <h2>Cronologia riciclo</h2>
            </div>
            <button className="r-btn r-btn--sm" onClick={() => { setTipologia(""); setOpen(true); }}>
              <Plus className="h-4 w-4" /> Registra
            </button>
          </div>

          {Object.keys(totali).length > 0 && (
            <div className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
              {Object.entries(totali).slice(0, 4).map(([tipo, qta]) => (
                <div key={tipo} className="rounded-xl border-2 border-[#151816]/10 bg-[#fbfaf7] p-2.5">
                  <p className="text-[11px] font-bold uppercase text-[#666]">
                    {TIPOLOGIA_ICONE[tipo] || "♻️"} {tipo.toLowerCase()}
                  </p>
                  <p className="mt-0.5 text-lg font-black text-[#151816]">{qta} kg</p>
                </div>
              ))}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : items.length === 0 ? (
            <p className="r-dash-empty">
              Nessun riciclo registrato.<br />Inizia a contribuire all&apos;ambiente
            </p>
          ) : (
            <div className="divide-y-2 divide-dashed divide-[#151816]/10">
              {items.map((r) => (
                <div key={r.id} className="group flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#151816]/10 bg-[#fbfaf7] text-base">
                      {TIPOLOGIA_ICONE[r.tipologia] || "♻️"}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#151816]">
                        {r.note || r.tipologia.toLowerCase()}
                      </p>
                      {r.note ? (
                        <p className="text-xs font-medium text-[#666] capitalize">{r.tipologia.toLowerCase()} · {formatDate(r.data)}</p>
                      ) : (
                        <p className="text-xs font-medium text-[#666]">{formatDate(r.data)}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded-full border-2 border-[#151816] bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
                      {r.quantita} kg
                    </span>
                    <button
                      onClick={() => elimina(r.id)}
                      aria-label="Elimina"
                      className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-red-500/10 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
