"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { cn, formatDate } from "@/lib/utils";
import {
  Recycle,
  AlertTriangle,
  Trophy,
  Calendar,
  ArrowRight,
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
import Link from "next/link";
import type { Segnalazione, Badge, CalendarioRaccolta } from "@prisma/client";

interface DashboardData {
  punteggio: number;
  badgeCount: number;
  badgeList: (Badge & { ottenutoIl: string })[];
  segnalazioniRecenti: Segnalazione[];
  prossimaRaccolta: (CalendarioRaccolta & { giornoNome: string })[];
  rank: number;
}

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

export default function DashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profilo")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-4">
        <div className="col-span-2 rounded-2xl border border-gray-200 bg-gradient-to-br from-emerald-500 to-emerald-700 p-6 text-white">
          <h1 className="text-2xl font-bold">
            Ciao, {session?.user?.name || "Utente"} 👋
          </h1>
          <p className="mt-1 text-emerald-100">
            Benvenuto nella tua dashboard Riciclapp
          </p>
          <div className="mt-4 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-300" />
            <span className="text-lg font-semibold">
              {data?.punteggio || 0} punti
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100">
              <Trophy className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                #{data?.rank || "-"}
              </p>
              <p className="text-xs text-gray-500">in classifica</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
              <Trophy className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {data?.badgeCount || 0}
              </p>
              <p className="text-xs text-gray-500">badge ottenuti</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Calendar className="h-5 w-5 text-emerald-600" />
            Prossime Raccolte
          </h2>
          <Link
            href="/dashboard/calendario"
            className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700"
          >
            Vedi tutto <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data?.prossimaRaccolta?.map((r) => (
            <div
              key={r.id}
              className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                {ICONE_CATEGORIA[r.tipologia] || <Trash2 className="h-5 w-5 text-gray-400" />}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {r.giornoNome}
                </p>
                <p className="text-xs text-gray-500">
                  {r.tipologia === "ORGANICO"
                    ? "Umido"
                    : r.tipologia === "INDIFERENZIATO"
                      ? "Indifferenziato"
                      : r.tipologia.toLowerCase()}
                </p>
              </div>
            </div>
          ))}
          {(!data?.prossimaRaccolta || data.prossimaRaccolta.length === 0) && (
            <p className="col-span-full text-sm text-gray-400">
              Nessuna raccolta trovata per la tua zona
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
              <AlertTriangle className="h-5 w-5 text-emerald-600" />
              Segnalazioni Recenti
            </h2>
            <Link
              href="/dashboard/segnalazioni"
              className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700"
            >
              Vedi tutto <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {data?.segnalazioniRecenti?.slice(0, 3).map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 p-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-lg text-sm",
                      s.stato === "APERTA" && "bg-yellow-100 text-yellow-700",
                      s.stato === "IN_LAVORAZIONE" &&
                        "bg-blue-100 text-blue-700",
                      s.stato === "CHIUSA" && "bg-green-100 text-green-700",
                    )}
                  >
                    {s.stato === "APERTA" ? "!" : s.stato === "CHIUSA" ? "✓" : "→"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {s.tipo.replace(/_/g, " ").toLowerCase()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(s.createdAt)}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-medium",
                    s.stato === "APERTA" &&
                      "bg-yellow-100 text-yellow-700",
                    s.stato === "IN_LAVORAZIONE" &&
                      "bg-blue-100 text-blue-700",
                    s.stato === "CHIUSA" &&
                      "bg-green-100 text-green-700",
                  )}
                >
                  {s.stato === "APERTA"
                    ? "Aperta"
                    : s.stato === "IN_LAVORAZIONE"
                      ? "In corso"
                      : "Risolto"}
                </span>
              </div>
            ))}
            {(!data?.segnalazioniRecenti ||
              data.segnalazioniRecenti.length === 0) && (
              <p className="py-4 text-center text-sm text-gray-400">
                Nessuna segnalazione ancora
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
              <Recycle className="h-5 w-5 text-emerald-600" />
              Badge Recenti
            </h2>
            <Link
              href="/dashboard/gamification"
              className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700"
            >
              Vedi tutto <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {data?.badgeList?.map((b) => (
              <div
                key={b.id}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-gray-100 bg-gray-50 p-3 text-center"
              >
                <span className="text-2xl">{b.icona}</span>
                <p className="text-xs font-medium text-gray-900 leading-tight">{b.nome}</p>
                <p className="text-[10px] text-gray-400 leading-tight">{b.descrizione}</p>
              </div>
            ))}
            {(!data?.badgeList || data.badgeList.length === 0) && (
              <p className="col-span-full py-4 text-sm text-gray-400">
                Nessun badge ancora. Inizia a contribuire!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}