"use client";

import { useState, useEffect, useCallback } from "react";
import { Calendar as CalendarIcon, ChevronDown, Loader2, Trash2, BottleWine, Newspaper, Apple, Shirt, Sofa, Droplets, Cpu, Package, Box } from "lucide-react";
import { cn } from "@/lib/utils";

interface Entry {
  id: string;
  zona: string;
  giornoSettimana: number;
  tipologia: string;
  orario: string | null;
  note: string | null;
}

const ZONE = ["centro", "periferia", "nord", "sud", "ovest"];
const GIORNI_ORDINATI = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];

const ICONE_CATEGORIA: Record<string, React.ReactNode> = {
  PLASTICA: <Trash2 className="h-5 w-5 text-yellow-600" />,
  VETRO: <BottleWine className="h-5 w-5 text-green-600" />,
  CARTA: <Newspaper className="h-5 w-5 text-blue-600" />,
  ORGANICO: <Apple className="h-5 w-5 text-orange-600" />,
  INDIFERENZIATO: <Package className="h-5 w-5 text-gray-600" />,
  ALLUMINIO: <Box className="h-5 w-5 text-purple-600" />,
  OLIO: <Droplets className="h-5 w-5 text-amber-600" />,
  RAEE: <Cpu className="h-5 w-5 text-red-600" />,
  INGOMBRANTI: <Sofa className="h-5 w-5 text-pink-600" />,
  TESSILE: <Shirt className="h-5 w-5 text-teal-600" />,
};

export default function CalendarioPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [zona, setZona] = useState("centro");
  const [showDropdown, setShowDropdown] = useState(false);

  const carica = useCallback(() => {
    setLoading(true);
    fetch(`/api/calendario?zona=${zona}`)
      .then((r) => r.json())
      .then((data) => setEntries(Array.isArray(data) ? data : []))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [zona]);

  useEffect(() => { carica(); }, [carica]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h3 className="flex items-center gap-2 text-base font-semibold text-gray-900">
            <CalendarIcon className="h-5 w-5 text-emerald-600" />
            Calendario Raccolta
          </h3>
          <div className="relative">
            <button onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:border-gray-300">
              Zona: {zona}
              <ChevronDown className={cn("h-4 w-4 transition-transform", showDropdown && "rotate-180")} />
            </button>
            {showDropdown && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                <div className="absolute right-0 z-20 mt-2 w-40 rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
                  {ZONE.map((z) => (
                    <button key={z} onClick={() => { setZona(z); setShowDropdown(false); }}
                      className={cn("flex w-full items-center px-3 py-2 text-sm", z === zona ? "bg-emerald-50 font-medium text-emerald-700" : "text-gray-600 hover:bg-gray-50")}>
                      {z}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-emerald-500" /></div>
        ) : entries.length === 0 ? (
          <div className="py-12 text-center"><CalendarIcon className="mx-auto h-10 w-10 text-gray-300" /><p className="mt-3 text-sm text-gray-500">Nessuna raccolta per questa zona</p></div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {GIORNI_ORDINATI.map((nome, idx) => {
              const g = entries.filter((e) => e.giornoSettimana === idx + 1);
              if (g.length === 0) return null;
              return (
                <div key={idx} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <h4 className="mb-3 text-sm font-semibold text-gray-900">{nome}</h4>
                  <div className="space-y-2">
                    {g.map((entry) => (
                      <div key={entry.id} className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                          {ICONE_CATEGORIA[entry.tipologia] || <Trash2 className="h-5 w-5 text-gray-400" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{entry.tipologia.toLowerCase()}</p>
                          {entry.orario && <p className="text-xs text-gray-500">{entry.orario}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}