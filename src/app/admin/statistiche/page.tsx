"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3, Loader2, AlertTriangle, CheckCircle2, Clock, Users,
  Recycle, TrendingUp, Trophy, Search, MapPin, Award,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface Stats {
  totaleSegnalazioni: number;
  aperte: number;
  inLavorazione: number;
  chiuse: number;
  totaleUtenti: number;
  totalePunti: number;
}

interface Dettaglio {
  segnalazioniPerTipo: { tipo: string; _count: number }[];
  segnalazioniPerMese: { mese: string; count: number }[];
  utentiPerZona: { zona: string; _count: number }[];
  topUtenti: { name: string | null; email: string; punti: number; _count: { segnalazioni: number } }[];
  badgeCount: number;
  badgeDistribuzione: { nome: string; count: number }[];
  totaliRicerche: number;
  punteggiRecenti: { punti: number; azione: string; descrizione: string | null; createdAt: string; user: { name: string | null } }[];
}

export default function StatistichePage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [det, setDet] = useState<Dettaglio | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/stats").then((r) => r.json()),
      fetch("/api/admin/stats/dettaglio").then((r) => r.json()),
    ])
      .then(([s, d]) => { setStats(s); setDet(d); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats || !det) return null;

  const totale = stats.totaleSegnalazioni || 1;
  const chiusePct = Math.round((stats.chiuse / totale) * 100);
  const segnalazioniPerTipo = det.segnalazioniPerTipo || [];
  const segnalazioniPerMese = det.segnalazioniPerMese || [];
  const utentiPerZona = det.utentiPerZona || [];
  const badgeDistribuzione = det.badgeDistribuzione || [];
  const topUtenti = det.topUtenti || [];
  const punteggiRecenti = det.punteggiRecenti || [];
  const maxTipo = Math.max(...segnalazioniPerTipo.map((t) => t._count), 1);

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <div className="r-dash-sec__mark">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-foreground">Statistiche</h1>
            <p className="text-sm text-muted-foreground">Tutti i numeri del sistema a colpo d&apos;occhio</p>
          </div>
        </div>
      </motion.div>

      {/* Metriche veloci */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {([
          { label: "Segnalazioni", value: stats.totaleSegnalazioni, icon: AlertTriangle, color: "text-amber-700", bg: "bg-amber-100" },
          { label: "Utenti", value: stats.totaleUtenti, icon: Users, color: "text-blue-700", bg: "bg-blue-100" },
          { label: "Punti distribuiti", value: stats.totalePunti.toLocaleString(), icon: Trophy, color: "text-violet-700", bg: "bg-violet-100" },
          { label: "Risoluzione", value: `${chiusePct}%`, icon: CheckCircle2, color: "text-emerald-700", bg: "bg-emerald-100" },
          { label: "Ricerche effettuate", value: det.totaliRicerche, icon: Search, color: "text-cyan-700", bg: "bg-cyan-100" },
          { label: "Badge totali", value: det.badgeCount, icon: Award, color: "text-amber-700", bg: "bg-amber-100" },
          { label: "Aperte", value: stats.aperte, icon: AlertTriangle, color: "text-amber-700", bg: "bg-amber-100" },
          { label: "Chiuse", value: stats.chiuse, icon: CheckCircle2, color: "text-emerald-700", bg: "bg-emerald-100" },
        ] as const).map((m, i) => (
          <motion.div key={m.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <div className="r-dash-card !p-3">
              <div className="flex items-center justify-between gap-2">
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#151816]/10", m.bg)}>
                  <m.icon className={cn("h-4 w-4", m.color)} />
                </div>
                <span className={cn("truncate text-xl font-black text-[#151816]", typeof m.value === "string" && "text-base")}>
                  {m.value}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] font-bold uppercase tracking-wide text-[#999]">{m.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Segnalazioni per tipo */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <div className="r-dash-card">
              <div className="r-dash-sec">
                <div className="r-dash-sec__left">
                  <div className="r-dash-sec__mark">
                    <Recycle className="h-4 w-4" />
                  </div>
                  <h2>Segnalazioni per tipo</h2>
                </div>
              </div>
              <div className="space-y-2.5">
                {segnalazioniPerTipo.map((t) => (
                  <div key={t.tipo}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-bold capitalize text-[#151816]">{t.tipo.replace(/_/g, " ").toLowerCase()}</span>
                      <span className="font-black text-[#151816]">{t._count}</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full border border-[#151816]/10 bg-[#151816]/5">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${(t._count / maxTipo) * 100}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                ))}
                {segnalazioniPerTipo.length === 0 && (
                  <p className="r-dash-empty">Nessuna segnalazione</p>
                )}
              </div>
          </div>
        </motion.div>

        {/* Segnalazioni per mese */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="r-dash-card">
              <div className="r-dash-sec">
                <div className="r-dash-sec__left">
                  <div className="r-dash-sec__mark">
                    <BarChart3 className="h-4 w-4" />
                  </div>
                  <h2>Andamento (12 mesi)</h2>
                </div>
              </div>
              {segnalazioniPerMese.length > 0 ? (
                <div className="flex h-36 items-end gap-1.5">
                  {segnalazioniPerMese.map((m, i) => {
                    const max = Math.max(...segnalazioniPerMese.map((x) => x.count));
                    const h = max > 0 ? (m.count / max) * 100 : 0;
                    return (
                      <div key={m.mese} className="flex flex-1 flex-col items-center gap-1">
                        <span className="text-[10px] font-black text-[#151816]">{m.count}</span>
                        <motion.div
                          className="w-full rounded-t-md border border-b-0 border-[#151816]/20 bg-gradient-to-t from-emerald-600 to-emerald-300"
                          initial={{ height: 0 }}
                          animate={{ height: `${Math.max(h, 4)}%` }}
                          transition={{ duration: 0.5, delay: i * 0.03 }}
                        />
                        <span className="origin-left rotate-45 whitespace-nowrap text-[9px] font-medium text-[#999]">
                          {m.mese.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="r-dash-empty">Nessun dato</p>
              )}
          </div>
        </motion.div>

        {/* Utenti per zona */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <div className="r-dash-card">
              <div className="r-dash-sec">
                <div className="r-dash-sec__left">
                  <div className="r-dash-sec__mark">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <h2>Utenti per zona</h2>
                </div>
              </div>
              {utentiPerZona.length > 0 ? (
                <div className="space-y-2.5">
                  {utentiPerZona.map((z) => {
                    const maxZ = Math.max(...utentiPerZona.map((x) => x._count));
                    return (
                      <div key={z.zona}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="font-bold capitalize text-[#151816]">{z.zona}</span>
                          <span className="font-black text-[#151816]">{z._count}</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full border border-[#151816]/10 bg-[#151816]/5">
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400"
                            initial={{ width: 0 }}
                            animate={{ width: `${(z._count / maxZ) * 100}%` }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="r-dash-empty">Nessun utente con zona</p>
              )}
          </div>
        </motion.div>

        {/* Badge più sbloccati */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="r-dash-card">
              <div className="r-dash-sec">
                <div className="r-dash-sec__left">
                  <div className="r-dash-sec__mark">
                    <Award className="h-4 w-4" />
                  </div>
                  <h2>Badge più ottenuti</h2>
                </div>
              </div>
              {badgeDistribuzione.length > 0 ? (
                <div className="space-y-2.5">
                  {badgeDistribuzione.map((b) => {
                    const maxB = Math.max(...badgeDistribuzione.map((x) => x.count));
                    return (
                      <div key={b.nome}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="font-bold text-[#151816]">{b.nome}</span>
                          <span className="font-black text-[#151816]">{b.count} utenti</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full border border-[#151816]/10 bg-[#151816]/5">
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400"
                            initial={{ width: 0 }}
                            animate={{ width: `${(b.count / maxB) * 100}%` }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="r-dash-empty">Nessun badge ottenuto</p>
              )}
          </div>
        </motion.div>
      </div>

      {/* Top utenti + attività recenti */}
      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <div className="r-dash-card">
            <div className="r-dash-sec">
              <div className="r-dash-sec__left">
                <div className="r-dash-sec__mark">
                  <Trophy className="h-4 w-4" />
                </div>
                <h2>Top 5 utenti</h2>
              </div>
            </div>
            {topUtenti.length > 0 ? (
              <div className="space-y-2">
                {topUtenti.map((u, i) => (
                  <div key={u.email} className="r-dash-item !p-2.5">
                    <span className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#151816] text-xs font-black",
                      i === 0 ? "bg-amber-300 text-amber-900" :
                      i === 1 ? "bg-slate-200 text-slate-700" :
                      i === 2 ? "bg-orange-300 text-orange-900" :
                      "bg-white text-[#666]",
                    )}>
                      {i + 1}
                    </span>
                    <Avatar className="h-9 w-9 shrink-0 border-2 border-[#151816]/10">
                      <AvatarFallback className="bg-emerald-100 text-xs font-extrabold text-emerald-900">
                        {u.name?.charAt(0)?.toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#151816]">{u.name || "Anonimo"}</p>
                      <p className="text-xs font-medium text-[#666]">{u._count.segnalazioni} segnalazioni</p>
                    </div>
                    <span className="shrink-0 text-sm font-black text-emerald-700">{u.punti}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="r-dash-empty">Nessun dato</p>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div className="r-dash-card">
            <div className="r-dash-sec">
              <div className="r-dash-sec__left">
                <div className="r-dash-sec__mark">
                  <Clock className="h-4 w-4" />
                </div>
                <h2>Attività recenti</h2>
              </div>
            </div>
            {punteggiRecenti.length > 0 ? (
              <div className="space-y-2">
                {punteggiRecenti.map((p, i) => (
                  <div key={i} className="r-dash-item !p-2.5">
                    <div className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#151816] text-xs font-black",
                      p.azione === "SEGNALAZIONE" ? "bg-amber-200 text-amber-900" :
                      p.azione === "RICERCA" ? "bg-blue-200 text-blue-900" :
                      "bg-emerald-200 text-emerald-900",
                    )}>
                      {p.punti > 0 ? "+" : ""}{p.punti}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#151816]">
                        {p.user.name || "Anonimo"}
                      </p>
                      <p className="truncate text-xs font-medium capitalize text-[#666]">
                        {p.azione.toLowerCase()} &middot; {p.descrizione || ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="r-dash-empty">Nessuna attività</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
