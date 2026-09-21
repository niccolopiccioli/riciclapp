"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Recycle,
  AlertTriangle,
  Trophy,
  Calendar,
  ArrowRight,
  Search,
  Award,
  TrendingUp,
  Trash2,
  BottleWine,
  Newspaper,
  Apple,
  Package,
  Box,
  Droplets,
  Cpu,
  Sofa,
  Shirt,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Segnalazione, Badge as PrismaBadge, CalendarioRaccolta } from "@prisma/client";

interface RicicloItem {
  id: string;
  tipologia: string;
  quantita: number;
  data: string;
  note: string | null;
}

interface DashboardData {
  punteggio: number;
  badgeCount: number;
  badgeList: (PrismaBadge & { ottenutoIl: string })[];
  segnalazioniRecenti: Segnalazione[];
  prossimaRaccolta: (CalendarioRaccolta & { giornoNome: string })[];
  rank: number;
}

const TIPOLOGIA_ICONE: Record<string, string> = {
  PLASTICA: "🥤", VETRO: "🍾", CARTA: "📦", ORGANICO: "🥬",
  INDIFERENZIATO: "🗑️", ALLUMINIO: "🥫", OLIO: "🫒",
  RAEE: "🔋", INGOMBRANTI: "🪑", TESSILE: "👕",
};

const ICONE_CATEGORIA: Record<string, React.ReactNode> = {
  PLASTICA: <Trash2 className="h-5 w-5" />,
  VETRO: <BottleWine className="h-5 w-5" />,
  CARTA: <Newspaper className="h-5 w-5" />,
  ORGANICO: <Apple className="h-5 w-5" />,
  INDIFERENZIATO: <Package className="h-5 w-5" />,
  ALLUMINIO: <Box className="h-5 w-5" />,
  OLIO: <Droplets className="h-5 w-5" />,
  RAEE: <Cpu className="h-5 w-5" />,
  INGOMBRANTI: <Sofa className="h-5 w-5" />,
  TESSILE: <Shirt className="h-5 w-5" />,
};

const CATEGORIA_STILI: Record<string, string> = {
  PLASTICA: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  VETRO: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  CARTA: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  ORGANICO: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  INDIFERENZIATO: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
  ALLUMINIO: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  OLIO: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  RAEE: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  INGOMBRANTI: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
  TESSILE: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
};

const STATO_LABEL: Record<string, string> = {
  APERTA: "Aperta",
  IN_LAVORAZIONE: "In corso",
  CHIUSA: "Risolto",
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [ricicli, setRicicli] = useState<RicicloItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/profilo").then((r) => r.json()),
      fetch("/api/riciclo").then((r) => r.json()),
    ])
      .then(([profilo, ricicloData]) => {
        setData(profilo);
        setRicicli(Array.isArray(ricicloData) ? ricicloData.slice(0, 5) : []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 rounded-2xl" />
        <div className="grid gap-6 md:grid-cols-4">
          <Skeleton className="h-24 rounded-2xl md:col-span-2" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </div>
    );
  }

  const getTipologiaLabel = (tipologia: string) => {
    const labels: Record<string, string> = {
      ORGANICO: "Umido",
      INDIFERENZIATO: "Indifferenziato",
    };
    return labels[tipologia] || tipologia.toLowerCase();
  };

  return (
    <div className="space-y-4">
      {/* Greeting hero — stile home */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="r-dash-hero relative overflow-hidden rounded-2xl p-4 sm:p-6">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.18),transparent_55%)]" />
          <div className="r-dash-hero__pixels" aria-hidden="true">
            <i /><i /><i /><i /><i /><i /><i /><i />
          </div>
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <span className="r-graffiti r-graffiti--dash">La tua differenziata</span>
                <h1 className="mt-2 text-2xl font-black tracking-tight text-[#151816] sm:text-3xl">
                  Ciao, <span className="r-h1__accent">{session?.user?.name?.split(" ")[0] || "Green"}</span>.
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-[#555]">
                  Meno tastiera. Più pianeta. Ecco la tua situazione.
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-[3px_3px_0_#151816]">
                <Recycle className="h-6 w-6 text-white" strokeWidth={2.2} />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-sm text-[#444]">
                <Trophy className="h-4 w-4 text-emerald-600" />
                <strong className="font-extrabold text-[#151816]">{data?.punteggio || 0}</strong> punti
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm text-[#444]">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                <strong className="font-extrabold text-[#151816]">#{data?.rank || "-"}</strong> in classifica
              </span>
              <Link
                href="/dashboard/calendario"
                className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 hover:text-emerald-900"
              >
                Calendario <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {/* Raccolta di oggi */}
            {(() => {
              const oggiSettimana = new Date().getDay();
              const lista = data?.prossimaRaccolta || [];
              const oggi = lista.filter((r) => r.giornoSettimana === oggiSettimana);
              const prossima = lista.find((r) => r.giornoSettimana > oggiSettimana);
              return (
                <Link
                  href="/dashboard/calendario"
                  className="r-dash-raccolta mt-3 flex items-center gap-2.5 rounded-xl px-3 py-2.5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600/10">
                    <Calendar className="h-5 w-5 text-emerald-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    {oggi.length > 0 ? (
                      <>
                        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-emerald-700">
                          Oggi si butta
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                          {oggi.map((r) => (
                            <span key={r.id} className="inline-flex items-center gap-1.5 text-sm font-bold text-[#151816]">
                              {ICONE_CATEGORIA[r.tipologia] || <Trash2 className="h-5 w-5" />}
                              {getTipologiaLabel(r.tipologia)}
                              {r.orario && (
                                <span className="font-normal text-[#666]">· {r.orario}</span>
                              )}
                            </span>
                          ))}
                        </div>
                      </>
                    ) : prossima ? (
                      <>
                        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-emerald-700">
                          Prossima raccolta
                        </p>
                        <p className="mt-0.5 truncate text-sm font-bold text-[#151816]">
                          {getTipologiaLabel(prossima.tipologia)} · {prossima.giornoNome}
                          {prossima.orario && (
                            <span className="font-normal text-[#666]"> · {prossima.orario}</span>
                          )}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm font-semibold text-[#151816]">
                        Nessuna raccolta in programma — apri il calendario
                      </p>
                    )}
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-emerald-700/60" />
                </Link>
              );
            })()}
          </div>
        </div>
      </motion.div>

      {/* Azioni rapide */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="grid grid-cols-3 gap-3 sm:gap-4"
      >
        {[
          { href: "/dashboard/riciclo", icon: <Search className="h-6 w-6" />, label: "Scansiona", sub: "Scatta e scopri" },
          { href: "/dashboard/segnalazioni", icon: <AlertTriangle className="h-6 w-6" />, label: "Segnala", sub: "30 secondi" },
          { href: "/dashboard/calendario", icon: <Calendar className="h-6 w-6" />, label: "Calendario", sub: "Mai più errori" },
        ].map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="r-dash-card group flex min-h-[88px] flex-col items-center justify-center gap-1 p-2.5 text-center transition-transform hover:-translate-y-0.5"
          >
            <span className="r-dash-sec__mark r-dash-act__mark transition-transform group-hover:scale-110">
              {a.icon}
            </span>
            <span className="text-[13px] font-extrabold text-[#151816]">{a.label}</span>
            <span className="hidden text-[11px] font-medium text-[#666] sm:block">{a.sub}</span>
          </Link>
        ))}
      </motion.div>

      {/* Prossime Raccolte + Cronologia — metà pagina */}
      <div className="grid gap-4 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
        >
          <div className="r-dash-card h-full">
              <div className="r-dash-sec">
                <div className="r-dash-sec__left">
                  <div className="r-dash-sec__mark">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <h2>Prossime Raccolte</h2>
                </div>
                <Link href="/dashboard/calendario" className="r-dash-link">
                  Vedi tutto <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {data?.prossimaRaccolta?.slice(0, 4).map((r) => (
                  <div key={r.id} className="r-dash-item">
                    <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", CATEGORIA_STILI[r.tipologia])}>
                      {ICONE_CATEGORIA[r.tipologia] || <Trash2 className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-[#151816]">{r.giornoNome}</p>
                      <p className="text-xs font-medium text-[#666]">{getTipologiaLabel(r.tipologia)}</p>
                    </div>
                  </div>
                ))}
                {(!data?.prossimaRaccolta || data.prossimaRaccolta.length === 0) && (
                  <p className="r-dash-empty col-span-full">
                    Nessuna raccolta trovata per la tua zona
                  </p>
                )}
              </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <div className="r-dash-card h-full">
              <div className="r-dash-sec">
                <div className="r-dash-sec__left">
                  <div className="r-dash-sec__mark">
                    <Recycle className="h-4 w-4" />
                  </div>
                  <h2>Cronologia riciclo</h2>
                </div>
                <Link href="/dashboard/riciclo" className="r-dash-link">
                  Vedi tutto <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              {ricicli.length === 0 ? (
                <p className="r-dash-empty">Nessun riciclo ancora</p>
              ) : (
                <div className="divide-y-2 divide-dashed divide-[#151816]/10">
                  {ricicli.slice(0, 3).map((r) => (
                    <div key={r.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="text-xl">{TIPOLOGIA_ICONE[r.tipologia] || "♻️"}</span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#151816]">{r.note || r.tipologia.toLowerCase()}</p>
                          <p className="text-xs font-medium text-[#666]">
                            {r.note ? `${r.tipologia.toLowerCase()} · ` : ""}
                            {new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short" }).format(new Date(r.data))}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border-2 border-[#151816] bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">{r.quantita} kg</span>
                    </div>
                  ))}
                </div>
              )}
          </div>
        </motion.div>
      </div>

      {/* Due colonne: segnalazioni recenti + badge */}
      <div className="grid gap-4 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <div className="r-dash-card h-full">
              <div className="r-dash-sec">
                <div className="r-dash-sec__left">
                  <div className="r-dash-sec__mark">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <h2>Segnalazioni Recenti</h2>
                  {(data?.segnalazioniRecenti?.length || 0) > 0 && (
                    <span className="rounded-full border-2 border-[#151816] bg-amber-200 px-2 py-0.5 text-[11px] font-black text-amber-900">
                      {data?.segnalazioniRecenti?.length}
                    </span>
                  )}
                </div>
                <Link href="/dashboard/segnalazioni" className="r-dash-link">
                  Vedi tutto <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="space-y-2.5">
                {data?.segnalazioniRecenti?.slice(0, 3).map((s) => (
                  <div key={s.id} className="r-dash-item">
                    <div
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#151816] text-sm font-black",
                        s.stato === "APERTA" && "bg-amber-200 text-amber-900",
                        s.stato === "IN_LAVORAZIONE" && "bg-blue-200 text-blue-900",
                        s.stato === "CHIUSA" && "bg-emerald-200 text-emerald-900",
                      )}
                    >
                      {s.stato === "APERTA" ? "!" : s.stato === "CHIUSA" ? "\u2713" : "\u2192"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#151816]">
                        {s.tipo.replace(/_/g, " ").toLowerCase()}
                      </p>
                      <p className="text-xs font-medium text-[#666]">
                        {new Intl.DateTimeFormat("it-IT", {
                          day: "numeric",
                          month: "short",
                        }).format(new Date(s.createdAt))}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border-2 border-[#151816] bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#151816]">
                      {STATO_LABEL[s.stato] || s.stato}
                    </span>
                  </div>
                ))}
                {(!data?.segnalazioniRecenti || data.segnalazioniRecenti.length === 0) && (
                  <p className="r-dash-empty">
                    Nessuna segnalazione ancora
                  </p>
                )}
              </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
        >
          <div className="r-dash-card h-full">
              <div className="r-dash-sec">
                <div className="r-dash-sec__left">
                  <div className="r-dash-sec__mark">
                    <Award className="h-4 w-4" />
                  </div>
                  <h2>Badge Recenti</h2>
                  {(data?.badgeCount || 0) > 0 && (
                    <span className="rounded-full border-2 border-[#151816] bg-emerald-200 px-2 py-0.5 text-[11px] font-black text-emerald-900">
                      {data?.badgeCount}
                    </span>
                  )}
                </div>
                <Link href="/dashboard/gamification" className="r-dash-link">
                  Vedi tutto <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {data?.badgeList?.map((b) => (
                  <div
                    key={b.id}
                    className="group flex flex-col items-center gap-1 rounded-2xl border-2 border-[#151816]/10 bg-[#fbfaf7] p-2.5 text-center transition-all hover:-translate-y-0.5 hover:border-emerald-600"
                  >
                    <span className="text-2xl transition-transform group-hover:scale-110">{b.icona}</span>
                    <p className="text-xs font-extrabold text-[#151816] leading-tight">{b.nome}</p>
                    <p className="text-xs font-medium text-[#666] leading-tight">{b.descrizione}</p>
                  </div>
                ))}
                {(!data?.badgeList || data.badgeList.length === 0) && (
                  <p className="r-dash-empty col-span-full">
                    Nessun badge ancora.<br />Inizia a contribuire!
                  </p>
                )}
              </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
