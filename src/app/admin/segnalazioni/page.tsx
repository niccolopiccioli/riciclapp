"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { AlertTriangle, Plus, Loader2, Clock, CheckCircle2, RefreshCw } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import "leaflet/dist/leaflet.css";

interface Segnalazione {
  id: string;
  tipo: string;
  descrizione: string | null;
  latitudine: number | null;
  longitudine: number | null;
  indirizzo: string | null;
  stato: string;
  createdAt: string;
  user: { id: string; name: string | null; email: string };
}

const STATI = ["TUTTI", "APERTA", "IN_LAVORAZIONE", "CHIUSA"] as const;

const STATO_CONFIG: Record<string, { label: string; variant: "warning" | "default" | "success"; icon: typeof Clock }> = {
  APERTA: { label: "Aperta", variant: "warning", icon: AlertTriangle },
  IN_LAVORAZIONE: { label: "In corso", variant: "default", icon: Clock },
  CHIUSA: { label: "Risolto", variant: "success", icon: CheckCircle2 },
};

const PROSSIMO_STATO: Record<string, string> = {
  APERTA: "IN_LAVORAZIONE",
  IN_LAVORAZIONE: "CHIUSA",
  CHIUSA: "APERTA",
};

const PROSSIMO_LABEL: Record<string, string> = {
  APERTA: "Prendi in carico",
  IN_LAVORAZIONE: "Chiudi",
  CHIUSA: "Riapri",
};

const TIPI_SEGNALAZIONE = [
  { value: "RIFIUTI_ABBADONATI", label: "Rifiuti abbandonati" },
  { value: "CASSONETTO_PIENO", label: "Cassonetto pieno" },
  { value: "CASSONETTO_ROTTO", label: "Cassonetto rotto" },
  { value: "DISCARICA_ABUSIVA", label: "Discarica abusiva" },
  { value: "ODORE_INSALUBRE", label: "Odore insalubre" },
  { value: "STRADA_SPORCA", label: "Strada sporca" },
  { value: "ALTRO", label: "Altro" },
];

const MapView = dynamic(() => import("./MapView"), { ssr: false });

export default function AdminSegnalazioniPage() {
  const [segnalazioni, setSegnalazioni] = useState<Segnalazione[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroStato, setFiltroStato] = useState("TUTTI");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const statoSel = params.get("stato");
    if (statoSel && STATI.includes(statoSel as typeof STATI[number])) {
      setFiltroStato(statoSel);
    }
  }, []);
  const [showForm, setShowForm] = useState(false);
  const [tipo, setTipo] = useState("");
  const [descrizione, setDescrizione] = useState("");
  const [inviando, setInviando] = useState(false);
  const [aggiornando, setAggiornando] = useState<string | null>(null);
  const { data: session } = useSession();

  const caricaSegnalazioni = useCallback(() => {
    setLoading(true);
    const params = filtroStato !== "TUTTI" ? `?stato=${filtroStato}` : "";
    fetch(`/api/segnalazioni${params}`)
      .then((r) => r.json())
      .then((data) => setSegnalazioni(Array.isArray(data) ? data : []))
      .catch(() => setSegnalazioni([]))
      .finally(() => setLoading(false));
  }, [filtroStato]);

  useEffect(() => {
    caricaSegnalazioni();
  }, [caricaSegnalazioni]);

  const inviaSegnalazione = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipo) return;
    setInviando(true);
    const res = await fetch("/api/segnalazioni", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo, descrizione: descrizione || null }),
    });
    if (res.ok) {
      setShowForm(false);
      setTipo("");
      setDescrizione("");
      caricaSegnalazioni();
    }
    setInviando(false);
  };

  const cambiaStato = async (id: string, statoCorrente: string) => {
    setAggiornando(id);
    const nuovoStato = PROSSIMO_STATO[statoCorrente];
    await fetch(`/api/segnalazioni/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stato: nuovoStato }),
    });
    caricaSegnalazioni();
  };

  const lista = Array.isArray(segnalazioni) ? segnalazioni : [];
  const countByStatus = (stato: string) =>
    lista.filter((s) => s.stato === stato).length;

  return (
    <div className="space-y-4">
      {/* Map */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-2xl border-2 border-[#151816] shadow-[4px_4px_0_rgba(16,185,129,.9)]"
      >
        <MapView segnalazioni={segnalazioni} userId={session?.user?.id} userRuolo={session?.user?.ruolo} onSegnalazioneCreata={caricaSegnalazioni} />
      </motion.div>

      {/* Status pills */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="flex flex-wrap items-center gap-2"
      >
        {STATI.map((s) => {
          const count = s === "TUTTI" ? lista.length : countByStatus(s);
          const isActive = filtroStato === s;
          const cfg = s !== "TUTTI" ? STATO_CONFIG[s] : null;
          return (
            <button
              key={s}
              onClick={() => setFiltroStato(s)}
              className={cn(
                "inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-sm font-bold transition-all active:scale-95",
                isActive
                  ? "border-[#151816] bg-[#151816] text-white shadow-[2px_2px_0_rgba(16,185,129,1)]"
                  : "border-[#151816]/15 bg-white text-[#555] hover:border-[#151816]/40",
              )}
            >
              {cfg && <cfg.icon className="h-3.5 w-3.5" />}
              {s === "TUTTI" ? "Tutti" : cfg?.label}
              <span className={cn(
                "ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-black",
                isActive ? "bg-emerald-500 text-white" : "bg-[#151816]/10 text-[#151816]",
              )}>
                {count}
              </span>
            </button>
          );
        })}
      </motion.div>

      {/* Table card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="r-dash-card">
            {/* Header */}
            <div className="r-dash-sec">
              <div className="r-dash-sec__left">
                <div className="r-dash-sec__mark">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <h2>Segnalazioni</h2>
                {lista.length > 0 && (
                  <span className="rounded-full border-2 border-[#151816] bg-emerald-200 px-2 py-0.5 text-[11px] font-black text-emerald-900">
                    {lista.length}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button className="r-btn r-btn--sm r-btn--outline" onClick={caricaSegnalazioni}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Aggiorna
                </button>
                <button className="r-btn r-btn--sm" onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4" />
                  Nuova
                </button>
              </div>
            </div>

            {/* Nuova segnalazione form dialog */}
            <Dialog open={showForm} onOpenChange={setShowForm}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nuova Segnalazione</DialogTitle>
                  <DialogDescription>
                    Crea una segnalazione come amministratore
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={inviaSegnalazione} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Tipo</label>
                    <Select value={tipo} onValueChange={setTipo}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIPI_SEGNALAZIONE.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Descrizione</label>
                    <textarea
                      value={descrizione}
                      onChange={(e) => setDescrizione(e.target.value)}
                      rows={3}
                      placeholder="Descrivi la segnalazione..."
                      className="w-full rounded-xl border border-input bg-card px-4 py-2.5 text-sm shadow-sm transition-all duration-200 placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                    />
                  </div>
                  <DialogFooter className="gap-2">
                    <button type="button" className="r-btn r-btn--sm r-btn--outline flex-1" onClick={() => setShowForm(false)}>
                      Annulla
                    </button>
                    <button type="submit" className="r-btn r-btn--sm flex-1" disabled={!tipo || inviando}>
                      {inviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                      Invia segnalazione
                    </button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            {/* Table */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : lista.length === 0 ? (
              <p className="r-dash-empty">
                Nessuna segnalazione
                {filtroStato !== "TUTTI"
                  ? ` con stato "${STATO_CONFIG[filtroStato]?.label?.toLowerCase() || filtroStato}"`
                  : " — non ci sono ancora segnalazioni"}
              </p>
            ) : (
              <>
                {/* Card — telefono */}
                <div className="space-y-2 sm:hidden">
                  {lista.map((s) => {
                    const cfg = STATO_CONFIG[s.stato];
                    return (
                      <div key={s.id} className="r-dash-item flex-col !items-stretch gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-extrabold capitalize text-[#151816]">
                            {s.tipo.replace(/_/g, " ").toLowerCase()}
                          </p>
                          <Badge variant={cfg.variant} className="shrink-0 whitespace-nowrap">
                            <cfg.icon className="mr-1 h-3 w-3" />
                            {cfg.label}
                          </Badge>
                        </div>
                        {s.descrizione && (
                          <p className="text-xs font-medium text-[#666] line-clamp-2">{s.descrizione}</p>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-medium text-[#999]">
                            {s.user?.name || s.user?.email || "-"} · {formatDate(s.createdAt)}
                          </span>
                          <button
                            className="r-btn r-btn--sm shrink-0"
                            onClick={() => cambiaStato(s.id, s.stato)}
                            disabled={aggiornando === s.id}
                          >
                            {aggiornando === s.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              PROSSIMO_LABEL[s.stato]
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {/* Tabella — desktop */}
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full min-w-[480px]">
                      <thead>
                        <tr className="border-b border-border text-left text-xs font-medium uppercase text-muted-foreground">
                          <th className="pb-3 pr-3">Tipo</th>
                          <th className="hidden pb-3 pr-3 sm:table-cell">Utente</th>
                          <th className="hidden pb-3 pr-3 md:table-cell">Descrizione</th>
                          <th className="pb-3 pr-3">Stato</th>
                          <th className="hidden pb-3 pr-3 lg:table-cell">Data</th>
                          <th className="pb-3 text-right">Azioni</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/50">
                        {lista.map((s) => {
                          const cfg = STATO_CONFIG[s.stato];
                          return (
                            <tr key={s.id} className="transition-colors hover:bg-muted/50">
                              <td className="py-3 pr-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium capitalize text-foreground leading-snug">
                                    {s.tipo.replace(/_/g, " ").toLowerCase()}
                                  </span>
                                </div>
                                <span className="mt-0.5 block text-xs text-muted-foreground sm:hidden">
                                  {s.user?.name || s.user?.email || "-"}
                                </span>
                              </td>
                              <td className="hidden py-3 pr-3 sm:table-cell">
                                <span className="text-sm text-muted-foreground">
                                  {s.user?.name || s.user?.email || "-"}
                                </span>
                              </td>
                              <td className="hidden max-w-[160px] truncate py-3 pr-3 md:table-cell">
                                <span className="text-sm text-muted-foreground">
                                  {s.descrizione || "-"}
                                </span>
                              </td>
                              <td className="py-3 pr-3">
                                <Badge variant={cfg.variant} className="whitespace-nowrap">
                                  <cfg.icon className="mr-1 h-3 w-3" />
                                  {cfg.label}
                                </Badge>
                              </td>
                              <td className="hidden py-3 pr-3 lg:table-cell">
                                <span className="text-sm text-muted-foreground whitespace-nowrap">
                                  {formatDate(s.createdAt)}
                                </span>
                              </td>
                              <td className="py-3 text-right">
                                <button
                                  onClick={() => cambiaStato(s.id, s.stato)}
                                  disabled={aggiornando === s.id}
                                  className="r-btn r-btn--sm whitespace-nowrap"
                                >
                                  {aggiornando === s.id ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    PROSSIMO_LABEL[s.stato]
                                  )}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
              </>
            )}
        </div>
      </motion.div>
    </div>
  );
}
