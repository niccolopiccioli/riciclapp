"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { AlertTriangle, Loader2, Clock, CheckCircle2, ChevronDown, Plus, X, Camera } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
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

const STATI = ["TUTTI", "APERTA", "IN_LAVORAZIONE", "CHIUSA"];

const STATO_BADGE: Record<string, string> = {
  APERTA: "bg-yellow-100 text-yellow-700",
  IN_LAVORAZIONE: "bg-blue-100 text-blue-700",
  CHIUSA: "bg-green-100 text-green-700",
};

const STATO_LABEL: Record<string, string> = {
  APERTA: "Aperta",
  IN_LAVORAZIONE: "In corso",
  CHIUSA: "Risolto",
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

const PROSSIMO_COLORE: Record<string, string> = {
  APERTA: "bg-blue-50 text-blue-700 hover:bg-blue-100",
  IN_LAVORAZIONE: "bg-green-50 text-green-700 hover:bg-green-100",
  CHIUSA: "bg-yellow-50 text-yellow-700 hover:bg-yellow-100",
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
  const [showFiltro, setShowFiltro] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [tipo, setTipo] = useState("");
  const [showTipoDropdown, setShowTipoDropdown] = useState(false);
  const [descrizione, setDescrizione] = useState("");
  const [inviando, setInviando] = useState(false);

  const caricaSegnalazioni = useCallback(() => {
    setLoading(true);
    const params = filtroStato !== "TUTTI" ? `?stato=${filtroStato}` : "";
    fetch(`/api/segnalazioni${params}`)
      .then((r) => r.json())
      .then((data) => setSegnalazioni(data))
      .catch(() => setSegnalazioni([]))
      .finally(() => setLoading(false));
  }, [filtroStato]);

  useEffect(() => { caricaSegnalazioni(); }, [caricaSegnalazioni]);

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
    const nuovoStato = PROSSIMO_STATO[statoCorrente];
    const res = await fetch(`/api/segnalazioni/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stato: nuovoStato }),
    });
    if (res.ok) caricaSegnalazioni();
  };

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
        <MapView segnalazioni={segnalazioni} />
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h3 className="flex items-center gap-2 text-base font-semibold text-gray-900">
            <AlertTriangle className="h-5 w-5 text-emerald-600" />
            Segnalazioni
          </h3>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-emerald-700">
              <Plus className="h-4 w-4" /> Nuova Segnalazione
            </button>
            <div className="relative">
              <button onClick={() => setShowFiltro(!showFiltro)}
                className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:border-gray-300">
                {filtroStato === "TUTTI" ? "Tutti gli stati" : STATO_LABEL[filtroStato]}
                <ChevronDown className={cn("h-4 w-4 transition-transform", showFiltro && "rotate-180")} />
              </button>
              {showFiltro && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowFiltro(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
                    {STATI.map((s) => (
                      <button key={s} onClick={() => { setFiltroStato(s); setShowFiltro(false); }}
                        className={cn("flex w-full items-center px-4 py-2 text-sm transition-colors", s === filtroStato ? "bg-emerald-50 font-medium text-emerald-700" : "text-gray-600 hover:bg-gray-50")}>
                        {s === "TUTTI" ? "Tutti gli stati" : STATO_LABEL[s]}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {showForm && (
          <form onSubmit={inviaSegnalazione} className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="mb-4 flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <Camera className="h-4 w-4" /> Nuova segnalazione (come amministratore)
              </h4>
              <button type="button" onClick={() => setShowForm(false)} className="text-emerald-600 hover:text-emerald-800">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mb-3">
              <label className="mb-1 block text-xs font-medium text-emerald-800">Tipo</label>
              <div className="relative">
                <button type="button" onClick={() => setShowTipoDropdown(!showTipoDropdown)}
                  className="flex w-full items-center justify-between rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm text-gray-700">
                  {tipo ? TIPI_SEGNALAZIONE.find((t) => t.value === tipo)?.label : "Seleziona tipo"}
                  <ChevronDown className={cn("h-4 w-4", showTipoDropdown && "rotate-180")} />
                </button>
                {showTipoDropdown && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowTipoDropdown(false)} />
                    <div className="absolute left-0 z-20 mt-1 w-full rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
                      {TIPI_SEGNALAZIONE.map((t) => (
                        <button key={t.value} type="button" onClick={() => { setTipo(t.value); setShowTipoDropdown(false); }}
                          className={cn("flex w-full items-center px-3 py-2 text-sm", t.value === tipo ? "bg-emerald-50 font-medium text-emerald-700" : "text-gray-600 hover:bg-gray-50")}>
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="mb-3">
              <label className="mb-1 block text-xs font-medium text-emerald-800">Descrizione</label>
              <textarea value={descrizione} onChange={(e) => setDescrizione(e.target.value)}
                rows={3} placeholder="Descrivi la segnalazione..."
                className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" />
            </div>
            <button type="submit" disabled={!tipo || inviando}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-emerald-700 disabled:opacity-50">
              {inviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Invia segnalazione
            </button>
          </form>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-emerald-500" /></div>
        ) : segnalazioni.length === 0 ? (
          <div className="py-12 text-center"><AlertTriangle className="mx-auto h-10 w-10 text-gray-300" /><p className="mt-3 text-sm text-gray-500">Nessuna segnalazione trovata</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs font-medium uppercase text-gray-400">
                  <th className="pb-3 pr-4">Tipo</th><th className="pb-3 pr-4">Utente</th><th className="pb-3 pr-4">Descrizione</th><th className="pb-3 pr-4">Stato</th><th className="pb-3 pr-4">Data</th><th className="pb-3 text-right">Azioni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {segnalazioni.map((s) => (
                  <tr key={s.id} className="transition-colors hover:bg-gray-50">
                    <td className="py-3 pr-4"><span className="text-sm font-medium capitalize text-gray-900">{s.tipo.replace(/_/g, " ").toLowerCase()}</span></td>
                    <td className="py-3 pr-4 text-sm text-gray-500">{s.user?.name || s.user?.email || "-"}</td>
                    <td className="max-w-[200px] truncate py-3 pr-4 text-sm text-gray-500">{s.descrizione || "-"}</td>
                    <td className="py-3 pr-4"><span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", STATO_BADGE[s.stato])}>
                      {s.stato === "APERTA" ? <AlertTriangle className="h-3 w-3" /> : s.stato === "IN_LAVORAZIONE" ? <Clock className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
                      {STATO_LABEL[s.stato]}</span></td>
                    <td className="py-3 pr-4 text-sm text-gray-500">{formatDate(s.createdAt)}</td>
                    <td className="py-3 text-right"><button onClick={() => cambiaStato(s.id, s.stato)} className={cn("rounded-xl px-3 py-1.5 text-xs font-medium transition-all", PROSSIMO_COLORE[s.stato])}>{PROSSIMO_LABEL[s.stato]}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}