"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bell, Loader2, CheckCheck, ArrowLeft } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import Link from "next/link";

interface Notifica {
  id: string;
  tipo: string;
  titolo: string;
  messaggio: string;
  link: string | null;
  letta: boolean;
  createdAt: string;
}

const TIPO_ICONE: Record<string, string> = {
  BADGE: "🏅",
  SFIDA: "🎯",
  SEGNALAZIONE: "📋",
  PUNTI: "⭐",
};

export default function NotifichePage() {
  const [notifiche, setNotifiche] = useState<Notifica[]>([]);
  const [loading, setLoading] = useState(true);

  const carica = () => {
    setLoading(true);
    fetch("/api/notifiche")
      .then((r) => r.json())
      .then((data) => setNotifiche(data.notifiche || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { carica(); }, []);

  const segnaLetta = async (id: string) => {
    await fetch("/api/notifiche", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setNotifiche((prev) =>
      prev.map((n) => (n.id === id ? { ...n, letta: true } : n)),
    );
  };

  const segnaTutteLette = async () => {
    await fetch("/api/notifiche/read-all", { method: "POST" });
    setNotifiche((prev) => prev.map((n) => ({ ...n, letta: true })));
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="r-dash-card">
        <div className="r-dash-sec !mb-0">
          <div className="r-dash-sec__left">
            <div className="r-dash-sec__mark">
              <Bell className="h-4 w-4" />
            </div>
            <h2>Notifiche</h2>
            {notifiche.some((n) => !n.letta) && (
              <span className="rounded-full border-2 border-[#151816] bg-emerald-600 px-2 py-0.5 text-[11px] font-black text-white">
                {notifiche.filter((n) => !n.letta).length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {notifiche.some((n) => !n.letta) && (
              <button className="r-btn r-btn--sm r-btn--outline" onClick={segnaTutteLette}>
                <CheckCheck className="h-3.5 w-3.5" />
                Leggi tutto
              </button>
            )}
            <Link href="/dashboard" className="r-btn r-btn--sm r-btn--outline" aria-label="Indietro">
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="r-dash-card !p-2">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : notifiche.length === 0 ? (
            <p className="r-dash-empty m-2">
              Nessuna notifica.<br />Non ci sono ancora notifiche
            </p>
          ) : (
            <div className="space-y-1.5">
              {notifiche.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3 transition-colors",
                    !n.letta ? "border-emerald-700 bg-emerald-50" : "border-transparent hover:border-[#151816]/10 hover:bg-[#fbfaf7]",
                  )}
                  onClick={() => !n.letta && segnaLetta(n.id)}
                >
                  <span className="mt-0.5 text-lg">
                    {TIPO_ICONE[n.tipo] || "🔔"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#151816]">
                      {n.titolo}
                    </p>
                    <p className="text-sm font-medium text-[#666]">
                      {n.messaggio}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#999]">
                      {formatDate(n.createdAt)}
                    </p>
                  </div>
                  {!n.letta && (
                    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-600" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
