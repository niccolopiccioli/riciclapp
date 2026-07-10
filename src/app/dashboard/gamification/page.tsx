"use client";

import { useState, useEffect } from "react";
import {
  Trophy,
  Medal,
  Target,
  BadgeCheck,
  Loader2,
  Star,
  Flame,
  Zap,
  Crown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BadgeData {
  id: string;
  nome: string;
  descrizione: string;
  icona: string;
  requisito: string;
  ottenutoIl: string;
}

interface SfidaData {
  id: string;
  titolo: string;
  descrizione: string;
  puntiRicompensa: number;
  obiettivo: number;
  progresso: number;
  completata: boolean;
}

interface LeaderboardUser {
  id: string;
  name: string | null;
  punti: number;
  image: string | null;
}

interface GamificationData {
  badge: BadgeData[];
  sfide: SfidaData[];
  punteggio: number;
  leaderboard: LeaderboardUser[];
}

function getRankLabel(index: number): React.ReactNode {
  if (index === 0)
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-yellow-100">
        <Crown className="h-4 w-4 text-yellow-600" />
      </span>
    );
  if (index === 1)
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100">
        <Medal className="h-4 w-4 text-gray-500" />
      </span>
    );
  if (index === 2)
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100">
        <Medal className="h-4 w-4 text-amber-600" />
      </span>
    );
  return (
    <span className="flex h-7 w-7 items-center justify-center text-sm font-semibold text-gray-400">
      {index + 1}
    </span>
  );
}

function getRankTitle(punti: number): string {
  if (punti >= 500) return "Esperto del Riciclo";
  if (punti >= 200) return "Riciclatore Assertivo";
  if (punti >= 100) return "Amico dell'Ambiente";
  if (punti >= 50) return "Principiante Verde";
  return "Novizio";
}

export default function GamificationPage() {
  const [data, setData] = useState<GamificationData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/gamification")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
        <Trophy className="mx-auto h-10 w-10 text-gray-300" />
        <p className="mt-3 text-sm text-gray-500">Impossibile caricare i dati</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gradient-to-br from-emerald-500 to-emerald-700 p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-emerald-100">Il tuo punteggio</p>
            <p className="mt-1 text-4xl font-bold">{data.punteggio}</p>
            <p className="mt-1 text-sm text-emerald-200">{getRankTitle(data.punteggio)}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
                <Trophy className="h-7 w-7 text-yellow-300" />
              </div>
              <p className="mt-1 text-xs text-emerald-200">Rank</p>
            </div>
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
                <BadgeCheck className="h-7 w-7 text-white" />
              </div>
              <p className="mt-1 text-xs text-emerald-200">
                {data.badge.length} badge
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
                <Flame className="h-7 w-7 text-orange-300" />
              </div>
              <p className="mt-1 text-xs text-emerald-200">
                {data.sfide.filter((s) => s.completata).length} sfide
              </p>
            </div>
          </div>
        </div>
      </div>

      {data.sfide.length > 0 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
            <Target className="h-5 w-5 text-emerald-600" />
            Sfide Attive
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {data.sfide.map((sfida) => (
              <div
                key={sfida.id}
                className={cn(
                  "rounded-xl border p-4 transition-all",
                  sfida.completata
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-gray-100 bg-gray-50 hover:shadow-sm",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl",
                        sfida.completata ? "bg-emerald-200" : "bg-amber-100",
                      )}
                    >
                      {sfida.completata ? (
                        <Zap className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Star className="h-5 w-5 text-amber-600" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{sfida.titolo}</p>
                      <p className="text-xs text-gray-500">{sfida.descrizione}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      +{sfida.puntiRicompensa}
                      <Zap className="h-3 w-3" />
                    </span>
                  </div>
                </div>

                {!sfida.completata && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Progresso</span>
                      <span>
                        {sfida.progresso}/{sfida.obiettivo}
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{
                          width: `${Math.min((sfida.progresso / sfida.obiettivo) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {sfida.completata && (
                  <div className="mt-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                      Completata!
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
          <BadgeCheck className="h-5 w-5 text-emerald-600" />
          Badge
        </h3>
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {data.badge.map((b) => (
            <div
              key={b.id}
              className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 p-4 text-center transition-all hover:shadow-sm"
            >
              <span className="text-3xl">{b.icona}</span>
              <p className="text-xs font-medium text-gray-900">{b.nome}</p>
              <p className="text-[10px] text-gray-400">{b.descrizione}</p>
            </div>
          ))}
          {data.badge.length === 0 && (
            <p className="col-span-full py-8 text-center text-sm text-gray-400">
              Nessun badge ancora. Inizia a segnalare e riciclare!
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
          <Crown className="h-5 w-5 text-emerald-600" />
          Classifica
        </h3>

        {data.leaderboard.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">Nessun utente in classifica</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs font-medium uppercase text-gray-400">
                  <th className="pb-3 pr-4">Pos</th>
                  <th className="pb-3 pr-4">Utente</th>
                  <th className="pb-3 text-right">Punti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.leaderboard.map((u, i) => (
                  <tr key={u.id} className="transition-colors hover:bg-gray-50">
                    <td className="py-3 pr-4">{getRankLabel(i)}</td>
                    <td className="flex items-center gap-3 py-3 pr-4">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
                        {u.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {u.name || "Utente"}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600">
                        <Trophy className="h-3.5 w-3.5" />
                        {u.punti}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}