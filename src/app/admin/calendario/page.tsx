"use client";

import { useState, useEffect, useCallback } from "react";
import { Calendar as CalendarIcon, Loader2, Plus, Save, Trash2, X, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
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
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { TIPOLOGIA_COLORI_BG as TIPOLOGIA_COLORI } from "@/components/calendar/colori";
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
const TIPOLOGIE = ["PLASTICA", "VETRO", "CARTA", "ORGANICO", "INDIFERENZIATO", "ALLUMINIO", "OLIO", "RAEE", "INGOMBRANTI", "TESSILE"];
const ZONE = ["centro", "periferia", "nord", "sud", "ovest"];



export default function CalendarioPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroZona, setFiltroZona] = useState("centro");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formZona, setFormZona] = useState(filtroZona);
  const [formGiorno, setFormGiorno] = useState("1");
  const [formTipologia, setFormTipologia] = useState("");
  const [formOrario, setFormOrario] = useState("");
  const [formNote, setFormNote] = useState("");
  const [saving, setSaving] = useState(false);

  const carica = useCallback(() => {
    setLoading(true);
    fetch(`/api/calendario${filtroZona ? `?zona=${filtroZona}` : ""}`)
      .then((r) => r.json())
      .then((data) => setEntries(Array.isArray(data) ? data : []))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [filtroZona]);

  useEffect(() => { carica(); }, [carica]);

  const resetForm = () => {
    setEditId(null);
    setFormZona(filtroZona);
    setFormGiorno("1");
    setFormTipologia("");
    setFormOrario("");
    setFormNote("");
  };

  const apriModifica = (entry: Entry) => {
    setEditId(entry.id);
    setFormZona(entry.zona);
    setFormGiorno(String(entry.giornoSettimana));
    setFormTipologia(entry.tipologia);
    setFormOrario(entry.orario || "");
    setFormNote(entry.note || "");
    setShowForm(true);
  };

  const salva = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTipologia) return;
    setSaving(true);
    const method = editId ? "PATCH" : "POST";
    const url = editId ? `/api/calendario?id=${editId}` : "/api/calendario";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        zona: formZona,
        giornoSettimana: Number(formGiorno),
        tipologia: formTipologia,
        orario: formOrario || null,
        note: formNote || null,
      }),
    });
    if (res.ok) {
      setShowForm(false);
      resetForm();
      carica();
    }
    setSaving(false);
  };

  const elimina = async (id: string) => {
    if (!confirm("Eliminare questa voce?")) return;
    await fetch(`/api/calendario?id=${id}`, { method: "DELETE" });
    carica();
  };

  const raggruppati = GIORNI.map((nome, idx) => ({
    giorno: idx,
    nome,
    entries: entries.filter((e) => e.giornoSettimana === idx),
  }));

  return (
    <div className="space-y-4">
      <div className="r-dash-card">
          <div className="r-dash-sec">
            <div className="r-dash-sec__left">
              <div className="r-dash-sec__mark">
                <CalendarIcon className="h-4 w-4" />
              </div>
              <h2>Calendario Raccolta</h2>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <Select value={filtroZona} onValueChange={setFiltroZona}>
                <SelectTrigger className="h-11 w-full sm:h-10 sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ZONE.map((z) => (
                    <SelectItem key={z} value={z}>{z}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <CalendarioPDF entries={entries} zona={filtroZona} className="w-full sm:w-auto" />
              <button className="r-btn r-btn--sm w-full sm:w-auto" onClick={() => { resetForm(); setShowForm(true); }}>
                <Plus className="h-4 w-4" /> Aggiungi
              </button>
            </div>
          </div>

          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editId ? "Modifica" : "Nuova"} voce calendario</DialogTitle>
                <DialogDescription>
                  Aggiungi o modifica una raccolta per la zona selezionata
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={salva} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Zona</label>
                    <Select value={formZona} onValueChange={setFormZona}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ZONE.map((z) => (
                          <SelectItem key={z} value={z}>{z}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Giorno</label>
                    <Select value={formGiorno} onValueChange={setFormGiorno}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {GIORNI.map((g, i) => (
                          <SelectItem key={i} value={String(i)}>{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Tipologia</label>
                    <Select value={formTipologia} onValueChange={setFormTipologia}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIPOLOGIE.map((t) => (
                          <SelectItem key={t} value={t}>{t.toLowerCase()}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Orario</label>
                    <Input value={formOrario} onChange={(e) => setFormOrario(e.target.value)} placeholder="es. 6:00-8:00" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <label className="text-sm font-medium text-foreground">Note</label>
                    <Input value={formNote} onChange={(e) => setFormNote(e.target.value)} placeholder="Note opzionali" />
                  </div>
                </div>
                <DialogFooter className="gap-2">
                  <button type="button" className="r-btn r-btn--sm r-btn--outline flex-1" onClick={() => { setShowForm(false); resetForm(); }}>
                    Annulla
                  </button>
                  <button type="submit" className="r-btn r-btn--sm flex-1" disabled={!formTipologia || saving}>
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Salva
                  </button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : entries.length === 0 ? (
            <p className="r-dash-empty">
              Nessuna voce per la zona &quot;{filtroZona}&quot;
            </p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {raggruppati.filter((g) => g.entries.length > 0).map((g, i) => (
                <motion.div
                  key={g.giorno}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.2 }}
                  className="rounded-2xl border-2 border-[#151816]/10 bg-[#fbfaf7] p-3"
                >
                  <h4 className="mb-2 text-sm font-extrabold text-[#151816]">{g.nome}</h4>
                  <div className="space-y-1.5">
                    {g.entries.map((entry) => (
                      <div
                        key={entry.id}
                        className={cn(
                          "group flex items-center justify-between gap-2 rounded-lg border p-2.5 transition-all hover:shadow-sm",
                          TIPOLOGIA_COLORI[entry.tipologia] || "bg-card border-border"
                        )}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold">{entry.tipologia.toLowerCase()}</p>
                          {entry.orario && <p className="text-xs font-medium opacity-70">{entry.orario}</p>}
                          {entry.note && <p className="truncate text-xs opacity-50">{entry.note}</p>}
                        </div>
                        <div className="flex shrink-0 gap-1 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                          <button onClick={() => apriModifica(entry)} aria-label="Modifica"
                            className="rounded-lg p-2 transition-colors hover:bg-black/10">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button onClick={() => elimina(entry.id)} aria-label="Elimina"
                            className="rounded-lg p-2 transition-colors hover:bg-red-500/10 hover:text-red-500">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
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
