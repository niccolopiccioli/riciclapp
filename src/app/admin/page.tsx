"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Users, Recycle, Loader2, TrendingUp, BarChart3, PieChart } from "lucide-react";
import { cn } from "@/lib/utils";

interface Stats {
  totaleSegnalazioni: number;
  aperte: number;
  inLavorazione: number;
  chiuse: number;
  totaleUtenti: number;
  totalePunti: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d) => setStats(d))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  const cards = [
    { label: "Totale Segnalazioni", value: stats?.totaleSegnalazioni ?? 0, icon: BarChart3, color: "bg-gray-100 text-gray-600" },
    { label: "Aperte", value: stats?.aperte ?? 0, icon: AlertTriangle, color: "bg-yellow-100 text-yellow-600" },
    { label: "In Lavorazione", value: stats?.inLavorazione ?? 0, icon: Clock, color: "bg-blue-100 text-blue-600" },
    { label: "Chiuse", value: stats?.chiuse ?? 0, icon: CheckCircle2, color: "bg-green-100 text-green-600" },
    { label: "Utenti Registrati", value: stats?.totaleUtenti ?? 0, icon: Users, color: "bg-purple-100 text-purple-600" },
    { label: "Punti Totali", value: stats?.totalePunti ?? 0, icon: TrendingUp, color: "bg-emerald-100 text-emerald-600" },
  ];

  const totale = stats?.totaleSegnalazioni || 1;
  const apertePct = Math.round(((stats?.aperte || 0) / totale) * 100);
  const lavorazionePct = Math.round(((stats?.inLavorazione || 0) / totale) * 100);
  const chiusePct = Math.round(((stats?.chiuse || 0) / totale) * 100);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-center gap-4">
              <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl transition-transform group-hover:scale-110", card.color)}>
                <card.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <PieChart className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-semibold text-gray-900">Distribuzione Segnalazioni</h3>
          </div>
          <div className="flex items-center justify-center gap-8 py-4">
            <div className="relative h-40 w-40">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="12" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f59e0b" strokeWidth="12"
                  strokeDasharray={`${apertePct * 2.513} 251.3`} strokeLinecap="round" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#3b82f6" strokeWidth="12"
                  strokeDasharray={`${lavorazionePct * 2.513} 251.3`} strokeDashoffset={-apertePct * 2.513} strokeLinecap="round" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#22c55e" strokeWidth="12"
                  strokeDasharray={`${chiusePct * 2.513} 251.3`} strokeDashoffset={-(apertePct + lavorazionePct) * 2.513} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-gray-900">{stats?.totaleSegnalazioni || 0}</span>
              </div>
            </div>
            <div className="space-y-3">
              {[
                { label: "Aperte", value: stats?.aperte || 0, pct: apertePct, color: "bg-yellow-500" },
                { label: "In lavorazione", value: stats?.inLavorazione || 0, pct: lavorazionePct, color: "bg-blue-500" },
                { label: "Chiuse", value: stats?.chiuse || 0, pct: chiusePct, color: "bg-green-500" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className={cn("h-3 w-3 rounded-full", item.color)} />
                  <div>
                    <p className="text-sm text-gray-600">{item.label}</p>
                    <p className="text-sm font-semibold text-gray-900">{item.value} ({item.pct}%)</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-semibold text-gray-900">Panoramica Generale</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 p-5 text-white">
              <p className="text-sm text-emerald-100">Utenti totali</p>
              <p className="mt-1 text-3xl font-bold">{stats?.totaleUtenti || 0}</p>
              <Users className="mt-2 h-8 w-8 text-emerald-300" />
            </div>
            <div className="rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 p-5 text-white">
              <p className="text-sm text-purple-100">Punti distribuiti</p>
              <p className="mt-1 text-3xl font-bold">{stats?.totalePunti || 0}</p>
              <TrendingUp className="mt-2 h-8 w-8 text-purple-300" />
            </div>
            <div className="rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 p-5 text-white">
              <p className="text-sm text-blue-100">Tasso risoluzione</p>
              <p className="mt-1 text-3xl font-bold">{chiusePct}%</p>
              <CheckCircle2 className="mt-2 h-8 w-8 text-blue-300" />
            </div>
            <div className="rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 p-5 text-white">
              <p className="text-sm text-amber-100">Media punti/utente</p>
              <p className="mt-1 text-3xl font-bold">
                {stats?.totaleUtenti ? Math.round((stats.totalePunti || 0) / stats.totaleUtenti) : 0}
              </p>
              <TrendingUp className="mt-2 h-8 w-8 text-amber-300" />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Recycle className="h-5 w-5 text-emerald-600" />
          <h3 className="text-base font-semibold text-gray-900">Stato Segnalazioni</h3>
        </div>
        <div className="space-y-4">
          {[
            { label: "Aperte", value: stats?.aperte || 0, max: totale, color: "bg-yellow-500" },
            { label: "In lavorazione", value: stats?.inLavorazione || 0, max: totale, color: "bg-blue-500" },
            { label: "Chiuse", value: stats?.chiuse || 0, max: totale, color: "bg-green-500" },
          ].map((item) => (
            <div key={item.label}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">{item.label}</span>
                <span className="text-gray-500">{item.value}/{totale}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={cn("h-full rounded-full transition-all duration-1000", item.color)}
                  style={{ width: `${Math.round((item.value / totale) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}