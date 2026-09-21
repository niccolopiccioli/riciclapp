"use client";

import { useState, useEffect } from "react";
import { Users, Loader2, MapPin, Shield, CalendarDays, X, Search } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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
  const [ricerca, setRicerca] = useState("");

  useEffect(() => {
    fetch("/api/admin/utenti")
      .then((r) => r.json())
      .then((data) => setUtenti(Array.isArray(data) ? data : []))
      .catch(() => setUtenti([]))
      .finally(() => setLoading(false));
  }, []);

  const filtrati = utenti.filter(
    (u) =>
      u.name?.toLowerCase().includes(ricerca.toLowerCase()) ||
      u.email.toLowerCase().includes(ricerca.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="r-dash-card">
          <div className="r-dash-sec">
            <div className="r-dash-sec__left">
              <div className="r-dash-sec__mark">
                <Users className="h-4 w-4" />
              </div>
              <h2>Utenti</h2>
              {utenti.length > 0 && (
                <span className="rounded-full border-2 border-[#151816] bg-emerald-200 px-2 py-0.5 text-[11px] font-black text-emerald-900">
                  {utenti.length}
                </span>
              )}
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cerca utenti..."
              value={ricerca}
              onChange={(e) => setRicerca(e.target.value)}
              className="h-11 pl-9 text-base sm:h-10 sm:text-sm"
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filtrati.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <Users className="h-7 w-7 text-muted-foreground" />
              </div>
              <p className="mt-4 text-sm font-medium text-foreground">
                {ricerca ? "Nessun utente trovato" : "Nessun utente registrato"}
              </p>
            </div>
          ) : (
            <>
              {/* Card — telefono */}
              <div className="space-y-2 sm:hidden">
                {filtrati.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelezionato(u)}
                    className="flex w-full items-center gap-3 rounded-2xl border-2 border-[#151816] bg-white p-3 text-left transition-all active:scale-[0.99]"
                  >
                    <Avatar className="h-11 w-11 shrink-0">
                      <AvatarFallback>
                        {u.name?.charAt(0)?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {u.name || "Senza nome"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <Badge variant={u.ruolo === "ADMIN" ? "accent" : "secondary"}>
                          {u.ruolo === "ADMIN" ? "Admin" : "User"}
                        </Badge>
                        <span className="text-xs font-semibold text-primary">{u.punti} pt</span>
                        <span className="text-xs text-muted-foreground">
                          · {u._count?.segnalazioni ?? 0} segnalazioni
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              {/* Tabella — desktop */}
              <div className="hidden overflow-x-auto sm:block">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium uppercase text-muted-foreground">
                    <th className="pb-3 pr-4">Nome</th>
                    <th className="pb-3 pr-4">Email</th>
                    <th className="pb-3 pr-4">Ruolo</th>
                    <th className="pb-3 pr-4">Zona</th>
                    <th className="pb-3 pr-4">Punti</th>
                    <th className="pb-3 pr-4">Segnalazioni</th>
                    <th className="pb-3 pr-4">Registrato</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filtrati.map((u) => (
                    <tr
                      key={u.id}
                      onClick={() => setSelezionato(u)}
                      className="cursor-pointer transition-colors hover:bg-muted/50"
                    >
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>
                              {u.name?.charAt(0)?.toUpperCase() || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium text-foreground">
                            {u.name || "\u2014"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-sm text-muted-foreground">
                        {u.email}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={u.ruolo === "ADMIN" ? "accent" : "secondary"}>
                          {u.ruolo === "ADMIN" ? (
                            <><Shield className="mr-1 h-3 w-3" /> Admin</>
                          ) : (
                            <><Users className="mr-1 h-3 w-3" /> User</>
                          )}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-sm text-muted-foreground">
                        {u.zona || "\u2014"}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="font-semibold text-primary">{u.punti}</span>
                      </td>
                      <td className="py-3 pr-4 text-sm text-muted-foreground">
                        {u._count?.segnalazioni ?? 0}
                      </td>
                      <td className="py-3 pr-4 text-sm text-muted-foreground">
                        {formatDate(u.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </>
          )}
      </div>

      <Dialog open={!!selezionato} onOpenChange={() => setSelezionato(null)}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback>
                  {selezionato?.name?.charAt(0)?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <DialogTitle>{selezionato?.name || "Senza nome"}</DialogTitle>
                <p className="break-all text-sm text-muted-foreground">{selezionato?.email}</p>
              </div>
            </div>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-muted p-4">
                <p className="text-xs text-muted-foreground">Punti</p>
                <p className="text-lg font-bold text-primary">{selezionato?.punti || 0}</p>
              </div>
              <div className="rounded-xl bg-muted p-4">
                <p className="text-xs text-muted-foreground">Segnalazioni</p>
                <p className="text-lg font-bold text-foreground">
                  {selezionato?._count?.segnalazioni ?? 0}
                </p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="h-4 w-4" />
                Ruolo: <span className="font-medium text-foreground">
                  {selezionato?.ruolo === "ADMIN" ? "Amministratore" : "Utente"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                Zona: <span className="font-medium text-foreground">
                  {selezionato?.zona || "Non assegnata"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="h-4 w-4" />
                Registrato: <span className="font-medium text-foreground">
                  {selezionato ? formatDate(selezionato.createdAt) : "-"}
                </span>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
