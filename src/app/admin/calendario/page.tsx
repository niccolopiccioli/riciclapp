"use client";

import { useState, useEffect, useCallback } from "react";
import { Calendar as CalendarIcon, ChevronDown, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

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

function CustomSelect({ value, options, onChange, label }: { value: string; options: { value: string; label: string }[]; onChange: (v: string) => void; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 transition-all hover:border-gray-300">
        <span className={value ? "text-gray-900" : "text-gray-400"}>{value ? options.find((o) => o.value === value)?.label || value : label}</span>
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 z-20 mt-1 w-full rounded-xl border border-gray-200 bg-white py-1 shadow-lg max-h-48 overflow-y-auto">
            {options.map((o) => (
              <button key={o.value} type="button" onClick={() => { onChange(o.value); setOpen(false); }}
                className={cn("flex w-full items-center px-3 py-2 text-sm", o.value === value ? "bg-emerald-50 font-medium text-emerald-700" : "text-gray-600 hover:bg-gray-50")}>
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function CalendarioPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroZona, setFiltroZona] = useState("centro");
  const [showZonaDropdown, setShowZonaDropdown] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formZona, setFormZona] = useState(filtroZona);
  const [formGiorno, setFormGiorno] = useState(1);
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
    setFormGiorno(1);
    setFormTipologia("");
    setFormOrario("");
    setFormNote("");
  };

  const apriModifica = (entry: Entry) => {
    setEditId(entry.id);
    setFormZona(entry.zona);
    setFormGiorno(entry.giornoSettimana);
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
        giornoSettimana: formGiorno,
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
    const res = await fetch(`/api/calendario?id=${id}`, { method: "DELETE" });
    if (res.ok) carica();
  };

  const raggruppati = GIORNI.map((nome, idx) => ({
    giorno: idx,
    nome,
    entries: entries.filter((e) => e.giornoSettimana === idx),
  }));

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h3 className="flex items-center gap-2 text-base font-semibold text-gray-900">
            <CalendarIcon className="h-5 w-5 text-emerald-600" />
            Calendario Raccolta
          </h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button onClick={() => setShowZonaDropdown(!showZonaDropdown)}
                className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:border-gray-300">
                Zona: {filtroZona}
                <ChevronDown className={cn("h-4 w-4 transition-transform", showZonaDropdown && "rotate-180")} />
              </button>
              {showZonaDropdown && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowZonaDropdown(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-40 rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
                    {ZONE.map((z) => (
                      <button key={z} onClick={() => { setFiltroZona(z); setShowZonaDropdown(false); }}
                        className={cn("flex w-full items-center px-3 py-2 text-sm", z === filtroZona ? "bg-emerald-50 font-medium text-emerald-700" : "text-gray-600 hover:bg-gray-50")}>
                        {z}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <button onClick={() => { resetForm(); setShowForm(!showForm); }}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-emerald-700">
              <Plus className="h-4 w-4" /> Aggiungi
            </button>
          </div>
        </div>

        {showForm && (
          <form onSubmit={salva} className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="mb-4 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-emerald-800">{editId ? "Modifica" : "Nuova"} voce calendario</h4>
              <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="text-emerald-600 hover:text-emerald-800">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <CustomSelect label="Zona" value={formZona} onChange={setFormZona}
                options={ZONE.map((z) => ({ value: z, label: z }))} />
              <CustomSelect label="Giorno" value={String(formGiorno)} onChange={(v) => setFormGiorno(Number(v))}
                options={GIORNI.map((g, i) => ({ value: String(i), label: g }))} />
              <CustomSelect label="Tipologia" value={formTipologia} onChange={setFormTipologia}
                options={TIPOLOGIE.map((t) => ({ value: t, label: t.toLowerCase() }))} />
              <div>
                <label className="mb-1 block text-xs font-medium text-emerald-800">Orario</label>
                <input value={formOrario} onChange={(e) => setFormOrario(e.target.value)}
                  placeholder="es. 6:00-8:00"
                  className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-400" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-emerald-800">Note</label>
                <input value={formNote} onChange={(e) => setFormNote(e.target.value)}
                  placeholder="Note opzionali"
                  className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-400" />
              </div>
            </div>
            <button type="submit" disabled={!formTipologia || saving}
              className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-emerald-700 disabled:opacity-50">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Salva
            </button>
          </form>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-emerald-500" /></div>
        ) : entries.length === 0 ? (
          <div className="py-12 text-center"><CalendarIcon className="mx-auto h-10 w-10 text-gray-300" /><p className="mt-3 text-sm text-gray-500">Nessuna voce per questa zona</p></div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {raggruppati.filter((g) => g.entries.length > 0).map((g) => (
              <div key={g.giorno} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <h4 className="mb-3 text-sm font-semibold text-gray-900">{g.nome}</h4>
                <div className="space-y-2">
                  {g.entries.map((entry) => (
                    <div key={entry.id} className="group flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3 transition-all hover:border-emerald-200">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{entry.tipologia.toLowerCase()}</p>
                        {entry.orario && <p className="text-xs text-gray-500">{entry.orario}</p>}
                        {entry.note && <p className="text-xs text-gray-400">{entry.note}</p>}
                      </div>
                      <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <button onClick={() => apriModifica(entry)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                          <Save className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => elimina(entry.id)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}