"use client";

import { useState, useEffect, useCallback } from "react";
import { Calendar as CalendarIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import { TIPOLOGIA_COLORI_BG } from "@/components/calendar/colori";
import CalendarioPDF from "@/components/calendar/CalendarioPDF";

interface Entry {
  id: string;
  zona: string;
  giornoSettimana: number;
  tipologia: string;
  orario: string | null;
  note: string | null;
  attivo: boolean;
}

const GIORNI = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];

export default function CalendarioPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [zona, setZona] = useState("");

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((me) => {
        const z = me.zona || "";
        setZona(z);
        return fetch(`/api/calendario${z ? `?zona=${z}` : ""}`);
      })
      .then((r) => r.json())
      .then((data) => setEntries(Array.isArray(data) ? data : []))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, []);

  const oggi = new Date().getDay();

  const oggiEntries = entries.filter((e) => e.giornoSettimana === oggi);

  const raggruppati = GIORNI.map((nome, idx) => ({
    giorno: idx,
    nome,
    entries: entries.filter((e) => e.giornoSettimana === idx),
  }));

  return (
    <div className="space-y-4">
      {oggiEntries.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="r-dash-card border-emerald-700">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-sm font-black text-white">
                {new Date().getDate()}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-black text-[#151816]">Oggi si butta</h3>
                <div className="mt-0.5 flex flex-wrap gap-1.5">
                  {oggiEntries.map((e) => (
                    <span key={e.id} className="rounded-full border border-emerald-700 bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                      {e.tipologia.toLowerCase()}
                      {e.orario && <span className="font-medium"> · {e.orario}</span>}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <div className="r-dash-card">
          <div className="r-dash-sec">
            <div className="r-dash-sec__left">
              <div className="r-dash-sec__mark">
                <CalendarIcon className="h-4 w-4" />
              </div>
              <h2>
                Calendario Raccolta
                {zona && <span className="ml-1 font-medium text-[#666]">· {zona}</span>}
              </h2>
            </div>
            <CalendarioPDF entries={entries} zona={zona} />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : entries.length === 0 ? (
            <p className="r-dash-empty">
              Nessuna raccolta disponibile per la tua zona.<br />Contatta l&apos;amministratore
            </p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {raggruppati.filter((g) => g.entries.length > 0).map((g, i) => (
                <motion.div
                  key={g.giorno}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.2 }}
                  className={cn(
                    "rounded-2xl border-2 p-3",
                    g.giorno === oggi
                      ? "border-emerald-700 bg-emerald-50"
                      : "border-[#151816]/10 bg-[#fbfaf7]"
                  )}
                >
                  <div className="mb-2 flex items-center gap-2">
                    <div
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full text-xs font-black",
                        g.giorno === oggi
                          ? "bg-emerald-600 text-white"
                          : "bg-[#151816]/10 text-[#666]"
                      )}
                    >
                      {g.giorno}
                    </div>
                    <h4 className="text-sm font-extrabold text-[#151816]">
                      {g.nome}
                      {g.giorno === oggi && (
                        <span className="ml-1.5 text-[10px] font-bold text-emerald-700">· oggi</span>
                      )}
                    </h4>
                  </div>
                  <div className="space-y-1.5">
                    {g.entries.map((entry) => (
                      <div
                        key={entry.id}
                        className={cn(
                          "rounded-lg border p-2.5",
                          TIPOLOGIA_COLORI_BG[entry.tipologia] || "bg-card border-border"
                        )}
                      >
                        <p className="text-sm font-bold capitalize">
                          {entry.tipologia.toLowerCase()}
                        </p>
                        {entry.orario && (
                          <p className="text-xs font-medium opacity-70">{entry.orario}</p>
                        )}
                        {entry.note && (
                          <p className="text-xs opacity-50">{entry.note}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
