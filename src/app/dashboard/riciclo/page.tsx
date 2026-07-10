"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Search, Upload, ImageUp, X, Leaf, Info, Lightbulb, Loader2, History, Zap, ScanLine } from "lucide-react";
import { cn, CATEGORIE_COLORS, CATEGORIE_ICONE } from "@/lib/utils";

interface Oggetto {
  id: string;
  nome: string;
  categoria: string;
  istruzioni: string;
  curiosita: string | null;
  immagineUrl: string | null;
}

interface ScanResult {
  riconosciuto: string;
  categoria: string;
  descrizione: string;
  oggetto: Oggetto | null;
  punti: number;
}

interface StoricoItem {
  id: string;
  query: string;
  categoria: string | null;
  tipo: string;
  punti: number;
  createdAt: string;
}

function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function RicicloPage() {
  const [query, setQuery] = useState("");
  const [oggetti, setOggetti] = useState<Oggetto[]>([]);
  const [loading, setLoading] = useState(false);
  const [selezionato, setSelezionato] = useState<Oggetto | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [storico, setStorico] = useState<StoricoItem[]>([]);
  const [storicoOpen, setStoricoOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    fetch("/api/ricerche/storico")
      .then((r) => r.json())
      .then((data) => setStorico(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setOggetti([]);
      return;
    }
    setLoading(true);
    fetch(`/api/oggetti?q=${encodeURIComponent(debouncedQuery)}`)
      .then((r) => r.json())
      .then((data) => setOggetti(data))
      .catch(() => setOggetti([]))
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  const doScan = useCallback(async (base64: string) => {
    setScanning(true);
    setScanResult(null);
    setScanError(null);
    try {
      const res = await fetch("/api/ricerche/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setScanError(data.error || "Errore scansione");
        return;
      }
      setScanResult(data);
      if (data.oggetto) setSelezionato(data.oggetto);
      const storicoRes = await fetch("/api/ricerche/storico");
      const storicoData: StoricoItem[] = await storicoRes.json();
      setStorico(storicoData);
    } catch {
      setScanError("Errore di rete");
    } finally {
      setScanning(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file?.type.startsWith("image/")) {
      fileToBase64(file).then(doScan);
    }
  }, [doScan]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file?.type.startsWith("image/")) {
      fileToBase64(file).then(doScan);
    }
  }, [doScan]);

  const handleDragOver = useCallback((e: React.DragEvent) => { e.preventDefault(); setDragOver(true); }, []);
  const handleDragLeave = useCallback(() => { setDragOver(false); }, []);

  const handleSelect = useCallback(async (oggetto: Oggetto) => {
    if (selezionato?.id !== oggetto.id) {
      await fetch("/api/ricerche", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: oggetto.nome, oggettoId: oggetto.id, categoria: oggetto.categoria, tipo: "RICERCA" }),
      });
      const storicoRes = await fetch("/api/ricerche/storico");
      const storicoData: StoricoItem[] = await storicoRes.json();
      setStorico(storicoData);
    }
    setSelezionato(selezionato?.id === oggetto.id ? null : oggetto);
  }, [selezionato]);

  const clearAll = useCallback(() => {
    setQuery("");
    setOggetti([]);
    setSelezionato(null);
    setScanResult(null);
    setScanError(null);
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca un oggetto (es. bottiglia, lattina, giornale...)"
            className="w-full rounded-xl border border-gray-200 py-3 pl-12 pr-4 text-sm outline-none transition-all focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          />
          {query && (
            <button onClick={clearAll} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "rounded-2xl border-2 border-dashed p-8 text-center transition-all",
          dragOver ? "border-emerald-400 bg-emerald-50" : "border-gray-200 bg-white hover:border-gray-300",
        )}
      >
        {scanning ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
            <p className="text-sm text-gray-500">Analizzo con AI...</p>
          </div>
        ) : scanResult ? (
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
              <Leaf className="h-6 w-6 text-emerald-600" />
            </div>
            <p className="text-sm font-medium text-gray-900">
              Oggetto riconosciuto: <span className="font-semibold text-emerald-600">&quot;{scanResult.riconosciuto}&quot;</span>
            </p>
            <p className="text-xs text-gray-500 capitalize">{scanResult.categoria.toLowerCase()} · {scanResult.descrizione}</p>
            <div className="flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              <Zap className="h-3.5 w-3.5" />
              +{scanResult.punti} punti
            </div>
          </div>
        ) : scanError ? (
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm font-medium text-red-600">Errore: {scanError}</p>
            <button onClick={() => setScanError(null)} className="text-xs text-emerald-600 hover:underline">Riprova</button>
          </div>
        ) : (
          <>
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
              <ImageUp className="h-6 w-6 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-700">Trascina qui una foto per riconoscere l&apos;oggetto</p>
            <p className="mt-1 text-xs text-gray-400">Oppure clicca per caricare</p>
            <button
              onClick={() => inputRef.current?.click()}
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-emerald-600"
            >
              <Upload className="h-4 w-4" />
              Carica foto
            </button>
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
        </div>
      )}

      {!loading && oggetti.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {oggetti.map((oggetto) => (
            <button
              key={oggetto.id}
              onClick={() => handleSelect(oggetto)}
              className={cn(
                "rounded-2xl border p-5 text-left transition-all",
                selezionato?.id === oggetto.id
                  ? "border-emerald-300 bg-emerald-50 shadow-md"
                  : "border-gray-200 bg-white hover:border-emerald-200 hover:shadow-sm",
              )}
            >
              <div className="flex items-start gap-4">
                <span className="text-3xl">{CATEGORIE_ICONE[oggetto.categoria] || "🗑️"}</span>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-gray-900">{oggetto.nome}</h3>
                  <span className={cn("mt-1 inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium", CATEGORIE_COLORS[oggetto.categoria] || "bg-gray-100 text-gray-700 border-gray-200")}>
                    {oggetto.categoria.toLowerCase()}
                  </span>
                  <p className="mt-2 text-sm text-gray-600 line-clamp-2">{oggetto.istruzioni}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {!loading && debouncedQuery && oggetti.length === 0 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
          <Search className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm text-gray-500">Nessun oggetto trovato per &quot;{debouncedQuery}&quot;</p>
        </div>
      )}

      {selezionato && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <span className="text-3xl">{CATEGORIE_ICONE[selezionato.categoria] || "🗑️"}</span>
            <div>
              <h3 className="text-lg font-bold text-gray-900">{selezionato.nome}</h3>
              <span className={cn("inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium", CATEGORIE_COLORS[selezionato.categoria] || "bg-gray-100 text-gray-700 border-gray-200")}>
                {selezionato.categoria.toLowerCase()}
              </span>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-blue-50 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-700">
                <Info className="h-4 w-4" />
                Dove smaltirlo
              </div>
              <p className="text-sm text-blue-900">{selezionato.istruzioni}</p>
            </div>
            {selezionato.curiosita && (
              <div className="rounded-xl bg-amber-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-700">
                  <Lightbulb className="h-4 w-4" />
                  Curiosità
                </div>
                <p className="text-sm text-amber-900">{selezionato.curiosita}</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-gray-200 bg-white">
        <button onClick={() => setStoricoOpen(!storicoOpen)} className="flex w-full items-center justify-between px-6 py-4 text-left">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <History className="h-4 w-4" />
            Cronologia ricerche e scansioni
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">{storico.length}</span>
          </div>
          <span className={cn("text-gray-400 transition-transform", storicoOpen && "rotate-180")}>▼</span>
        </button>
        {storicoOpen && (
          <div className="border-t border-gray-100">
            {storico.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-gray-400">Nessuna ricerca o scansione effettuata</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {storico.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 px-6 py-3">
                    <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", item.tipo === "SCAN" ? "bg-emerald-100" : "bg-gray-100")}>
                      {item.tipo === "SCAN" ? <ScanLine className="h-4 w-4 text-emerald-600" /> : <Search className="h-4 w-4 text-gray-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">{item.query}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(item.createdAt).toLocaleDateString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                        {item.categoria && <span className="ml-2">· {item.categoria.toLowerCase()}</span>}
                      </p>
                    </div>
                    {item.punti > 0 && <span className="shrink-0 text-xs font-semibold text-emerald-600">+{item.punti}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}