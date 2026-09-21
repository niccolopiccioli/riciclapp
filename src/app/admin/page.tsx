"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle, Clock, CheckCircle2, Users, Calendar, 
  MapPin, ArrowRight, FileWarning, Loader2,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatDate } from "@/lib/utils";

interface Stats {
  totaleSegnalazioni: number;
  aperte: number;
  inLavorazione: number;
  chiuse: number;
  totaleUtenti: number;
  totalePunti: number;
}

interface Segnalazione {
  id: string;
  tipo: string;
  stato: string;
  indirizzo: string | null;
  createdAt: string;
  user: { id: string; name: string | null; email: string };
}

const STATO_BADGE: Record<string, string> = {
  APERTA: "bg-amber-50 text-amber-700 border-amber-200",
  IN_LAVORAZIONE: "bg-blue-50 text-blue-700 border-blue-200",
  CHIUSA: "bg-green-50 text-green-700 border-green-200",
};

const STATO_ICONA: Record<string, typeof AlertTriangle> = {
  APERTA: AlertTriangle,
  IN_LAVORAZIONE: Clock,
  CHIUSA: CheckCircle2,
};

const TIPI = [
  "STRADALE", "ILLUMINAZIONE", "RIFIUTI", "VERDE", "ALTRO",
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recenti, setRecenti] = useState<Segnalazione[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/stats").then((r) => r.json()),
      fetch("/api/segnalazioni?stato=APERTA").then((r) => r.json()),
    ])
      .then(([s, aperte]) => {
        setStats(s);
        setRecenti((Array.isArray(aperte) ? aperte : []).slice(0, 5));
      })
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const totale = stats?.totaleSegnalazioni || 1;
  const chiusePct = Math.round(((stats?.chiuse || 0) / totale) * 100);
  const apertePct = Math.round(((stats?.aperte || 0) / totale) * 100);

  return (
    <div className="space-y-4">
      {/* Hero — stato segnalazioni in una barra compatta */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="overflow-hidden rounded-2xl border-2 border-[#151816] bg-[#0b0e0c] shadow-[6px_6px_0_rgba(16,185,129,.9)]">
          <div className="px-5 py-4 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="r-graffiti r-graffiti--dash">Controllo</span>
                <h1 className="mt-2 text-xl font-black tracking-tight text-white sm:text-2xl">
                  Pannello Amministrazione
                </h1>
                <p className="mt-0.5 text-sm text-white/55">
                  {stats?.totaleSegnalazioni || 0} segnalazioni totali &middot;{" "}
                  {stats?.totaleUtenti || 0} utenti
                </p>
              </div>
              <div className="hidden shrink-0 items-center gap-2 sm:flex">
                <span className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-extrabold text-emerald-300">
                  {chiusePct}% risolte
                </span>
              </div>
            </div>
          </div>
          <div className="flex divide-x divide-white/10 border-t border-white/10">
            {[
              { label: "Aperte", value: stats?.aperte ?? 0, color: "bg-amber-400", pct: apertePct },
              { label: "In lavorazione", value: stats?.inLavorazione ?? 0, color: "bg-blue-400" },
              { label: "Chiuse", value: stats?.chiuse ?? 0, color: "bg-emerald-400" },
            ].map((s) => (
              <Link
                key={s.label}
                href={`/admin/segnalazioni?stato=${s.label === "Aperte" ? "APERTA" : s.label === "In lavorazione" ? "IN_LAVORAZIONE" : "CHIUSA"}`}
                className="group flex flex-1 items-center gap-2 px-3 py-2.5 transition-colors hover:bg-white/5 sm:px-4"
              >
                <div className={cn("h-2.5 w-2.5 shrink-0 rounded-full", s.color)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] text-white/50">{s.label}</p>
                  <p className="text-sm font-extrabold text-white">{s.value}</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-white/0 transition-all group-hover:text-white/60" />
              </Link>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Sezioni rapide — 3 card grosse e cliccabili */}
      <div className="grid gap-3 sm:grid-cols-3">
        <SezioneCard
          href="/admin/segnalazioni"
          icon={AlertTriangle}
          label="Segnalazioni"
          desc="Gestisci le segnalazioni dei cittadini"
          count={stats?.totaleSegnalazioni ?? 0}
          sub={
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                {stats?.aperte ?? 0} aperte
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                {stats?.inLavorazione ?? 0} in corso
              </span>
            </div>
          }
          gradient="from-amber-500/10 via-amber-500/5 to-transparent"
          borderColor="border-l-amber-500"
          delay={0}
        />
        <SezioneCard
          href="/admin/utenti"
          icon={Users}
          label="Utenti"
          desc="Visualizza e gestisci gli account"
          count={stats?.totaleUtenti ?? 0}
          sub={
            <div className="text-xs text-muted-foreground">
              {(stats?.totaleUtenti ?? 0) > 0
                ? `Media ${Math.round((stats?.totalePunti ?? 0) / (stats?.totaleUtenti ?? 1))} pt/utente`
                : "Nessun utente"}
            </div>
          }
          gradient="from-blue-500/10 via-blue-500/5 to-transparent"
          borderColor="border-l-blue-500"
          delay={0.05}
        />
        <SezioneCard
          href="/admin/calendario"
          icon={Calendar}
          label="Calendario"
          desc="Gestisci il calendario raccolta"
          count={0}
          sub={
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {new Date().toLocaleDateString("it-IT", { month: "long", year: "numeric" })}
            </div>
          }
          gradient="from-emerald-500/10 via-emerald-500/5 to-transparent"
          borderColor="border-l-emerald-500"
          delay={0.1}
        />
      </div>

      {/* Attività recenti + metrica */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Segnalazioni aperte recenti */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-2"
        >
          <div className="r-dash-card">
            <div className="r-dash-sec">
              <div className="r-dash-sec__left">
                <div className="r-dash-sec__mark">
                  <FileWarning className="h-4 w-4" />
                </div>
                <h2>Segnalazioni aperte</h2>
                {recenti.length > 0 && (
                  <span className="rounded-full border-2 border-[#151816] bg-amber-200 px-2 py-0.5 text-[11px] font-black text-amber-900">
                    {recenti.length}
                  </span>
                )}
              </div>
              <Link href="/admin/segnalazioni" className="r-dash-link">
                Vedi tutte <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {recenti.length === 0 ? (
              <p className="r-dash-empty">
                Nessuna segnalazione aperta.<br />Tutte gestite
              </p>
            ) : (
              <div className="space-y-2">
                {recenti.map((s) => {
                  const Icona = STATO_ICONA[s.stato] || AlertTriangle;
                  return (
                    <Link
                      key={s.id}
                      href={`/admin/segnalazioni`}
                      className="r-dash-item"
                    >
                      <Avatar className="h-9 w-9 shrink-0 border-2 border-[#151816]/10">
                        <AvatarFallback className="bg-emerald-100 text-xs font-extrabold text-emerald-900">
                          {s.user.name?.charAt(0)?.toUpperCase() || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#151816]">
                          {s.user.name || "Anonimo"}
                        </p>
                        <p className="truncate text-xs font-medium text-[#666]">
                          {s.indirizzo || s.tipo.toLowerCase()}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className={cn("inline-flex items-center rounded-full border-2 border-[#151816] px-2 py-0.5 text-[10px] font-black", STATO_BADGE[s.stato])}>
                          <Icona className="mr-0.5 inline h-3 w-3" />
                          {s.stato === "IN_LAVORAZIONE" ? "in corso" : s.stato.toLowerCase()}
                        </span>
                        <p className="mt-0.5 text-[10px] font-medium text-[#999]">
                          {formatDate(s.createdAt)}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>

        {/* Numeri veloci */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="r-dash-card h-full">
              <div className="r-dash-sec">
                <div className="r-dash-sec__left">
                  <div className="r-dash-sec__mark">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <h2>In sintesi</h2>
                </div>
              </div>
              <div className="space-y-2.5">
                <div className="rounded-2xl border-2 border-[#151816] bg-[#0b0e0c] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-white/50">Segnalazioni</p>
                  <p className="mt-0.5 text-2xl font-black text-white">
                    {stats?.totaleSegnalazioni ?? 0}
                  </p>
                  <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 via-blue-400 to-emerald-400"
                      style={{ width: "100%" }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[10px] font-bold text-white/50">
                    <span>Aperte {stats?.aperte ?? 0}</span>
                    <span>Chiuse {stats?.chiuse ?? 0}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border-2 border-[#151816]/10 bg-[#fbfaf7] p-2.5">
                    <p className="text-[11px] font-bold uppercase text-[#999]">Utenti</p>
                    <p className="mt-0.5 text-xl font-black text-[#151816]">
                      {stats?.totaleUtenti ?? 0}
                    </p>
                  </div>
                  <div className="rounded-xl border-2 border-[#151816]/10 bg-[#fbfaf7] p-2.5">
                    <p className="text-[11px] font-bold uppercase text-[#999]">Punti</p>
                    <p className="mt-0.5 text-xl font-black text-[#151816]">
                      {(stats?.totalePunti ?? 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border-2 border-[#151816]/10 bg-[#fbfaf7] p-2.5">
                    <p className="text-[11px] font-bold uppercase text-[#999]">Risoluzione</p>
                    <p className="mt-0.5 text-xl font-black text-[#151816]">
                      {chiusePct}%
                    </p>
                  </div>
                  <div className="rounded-xl border-2 border-[#151816]/10 bg-[#fbfaf7] p-2.5">
                    <p className="text-[11px] font-bold uppercase text-[#999]">Aperte ora</p>
                    <p className="mt-0.5 text-xl font-black text-[#151816]">
                      {stats?.aperte ?? 0}
                    </p>
                  </div>
                </div>
              </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function SezioneCard({
  href, icon: Icon, label, desc, count, sub, gradient, borderColor, delay,
}: {
  href: string;
  icon: typeof AlertTriangle;
  label: string;
  desc: string;
  count: number;
  sub: React.ReactNode;
  gradient: string;
  borderColor: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
    >
      <Link href={href}>
        <div className={cn(
          "r-dash-card group relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5",
        )}>
          <div className="flex items-start justify-between gap-2">
            <div className="r-dash-sec__mark">
              <Icon className="h-5 w-5" />
            </div>
            {count > 0 && (
              <span className="text-2xl font-black text-[#151816]">{count}</span>
            )}
          </div>
          <h3 className="mt-2.5 text-sm font-extrabold text-[#151816]">{label}</h3>
          <p className="mt-0.5 text-xs font-medium text-[#666]">{desc}</p>
          <div className="mt-2">{sub}</div>
        </div>
      </Link>
    </motion.div>
  );
}
