"use client";

import { useState, useEffect } from "react";
import { Users, Loader2, MapPin, Shield, CalendarDays, AlertTriangle, X } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

interface Utente {
  id: string;
  name: string | null;
  email: string;
  ruolo: string;
  zona: string | null;
  punti: number;
  createdAt: string;
  _count: { segnalazioni: number };
}

export default function UtentiPage() {
  const [utenti, setUtenti] = useState<Utente[]>([]);
  const [loading, setLoading] = useState(true);
  const [selezionato, setSelezionato] = useState<Utente | null>(null);

  useEffect(() => {
    fetch("/api/admin/utenti")
      .then((r) => r.json())
      .then((data) => setUtenti(Array.isArray(data) ? data : []))
      .catch(() => setUtenti([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-2">
          <Users className="h-5 w-5 text-emerald-600" />
          <h3 className="text-base font-semibold text-gray-900">Utenti</h3>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-emerald-500" /></div>
        ) : utenti.length === 0 ? (
          <div className="py-12 text-center"><Users className="mx-auto h-10 w-10 text-gray-300" /><p className="mt-3 text-sm text-gray-500">Nessun utente trovato</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs font-medium uppercase text-gray-400">
                  <th className="pb-3 pr-4">Nome</th>
                  <th className="pb-3 pr-4">Email</th>
                  <th className="pb-3 pr-4">Ruolo</th>
                  <th className="pb-3 pr-4">Zona</th>
                  <th className="pb-3 pr-4">Punti</th>
                  <th className="pb-3 pr-4">Segnalazioni</th>
                  <th className="pb-3 pr-4">Registrato</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {utenti.map((u) => (
                  <tr key={u.id} onClick={() => setSelezionato(u)}
                    className="cursor-pointer transition-colors hover:bg-gray-50">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
                          {u.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{u.name || "—"}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-sm text-gray-500">{u.email}</td>
                    <td className="py-3 pr-4">
                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", u.ruolo === "ADMIN" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600")}>
                        {u.ruolo === "ADMIN" ? <Shield className="h-3 w-3" /> : <Users className="h-3 w-3" />}
                        {u.ruolo === "ADMIN" ? "Admin" : "User"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-sm text-gray-500">{u.zona || "—"}</td>
                    <td className="py-3 pr-4">
                      <span className="font-semibold text-emerald-600">{u.punti}</span>
                    </td>
                    <td className="py-3 pr-4 text-sm text-gray-500">{u._count?.segnalazioni ?? 0}</td>
                    <td className="py-3 pr-4 text-sm text-gray-500">{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selezionato && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setSelezionato(null)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-lg font-semibold text-emerald-700">
                    {selezionato.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">{selezionato.name || "Senza nome"}</h3>
                    <p className="text-xs text-gray-500">{selezionato.email}</p>
                  </div>
                </div>
                <button onClick={() => setSelezionato(null)} className="text-gray-400 hover:text-gray-600">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-4 px-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-gray-50 p-3">
                    <p className="text-xs text-gray-500">Punti</p>
                    <p className="text-lg font-bold text-emerald-600">{selezionato.punti}</p>
                  </div>
                  <div className="rounded-xl bg-gray-50 p-3">
                    <p className="text-xs text-gray-500">Segnalazioni</p>
                    <p className="text-lg font-bold text-gray-900">{selezionato._count?.segnalazioni ?? 0}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Shield className="h-4 w-4 text-gray-400" />
                    Ruolo: <span className="font-medium text-gray-900">{selezionato.ruolo === "ADMIN" ? "Amministratore" : "Utente"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    Zona: <span className="font-medium text-gray-900">{selezionato.zona || "Non assegnata"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CalendarDays className="h-4 w-4 text-gray-400" />
                    Registrato: <span className="font-medium text-gray-900">{formatDate(selezionato.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}