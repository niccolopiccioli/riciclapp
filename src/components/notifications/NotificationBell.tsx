"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Loader2, ArrowRight } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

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

export default function NotificationBell() {
  const [notifiche, setNotifiche] = useState<Notifica[]>([]);
  const [nonLette, setNonLette] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  const carica = () => {
    setLoading(true);
    fetch("/api/notifiche")
      .then((r) => r.json())
      .then((data) => {
        setNotifiche(data.notifiche || []);
        setNonLette(data.nonLette || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    carica();
    const interval = setInterval(carica, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const segnaLetta = async (id: string) => {
    await fetch("/api/notifiche", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setNotifiche((prev) =>
      prev.map((n) => (n.id === id ? { ...n, letta: true } : n)),
    );
    setNonLette((prev) => Math.max(0, prev - 1));
  };

  const segnaTutteLette = async () => {
    await fetch("/api/notifiche/read-all", { method: "POST" });
    setNotifiche((prev) => prev.map((n) => ({ ...n, letta: true })));
    setNonLette(0);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-xl p-2 text-gray-500 transition-all hover:bg-gray-100 hover:text-gray-700"
      >
        <Bell className="h-5 w-5" />
        {nonLette > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {nonLette > 9 ? "9+" : nonLette}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-[9999] mt-2 w-80 rounded-2xl border border-gray-200 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <span className="text-sm font-semibold text-gray-900">
              Notifiche
            </span>
            {nonLette > 0 && (
              <button
                onClick={segnaTutteLette}
                className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Leggi tutto
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
              </div>
            ) : notifiche.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400">
                Nessuna notifica
              </div>
            ) : (
              notifiche.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    "flex items-start gap-3 border-b border-gray-50 px-4 py-3 transition-colors",
                    !n.letta ? "bg-emerald-50/50" : "hover:bg-gray-50",
                  )}
                  onClick={() => !n.letta && segnaLetta(n.id)}
                >
                  <span className="mt-0.5 text-lg">
                    {TIPO_ICONE[n.tipo] || "🔔"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {n.titolo}
                    </p>
                    <p className="text-xs text-gray-500">{n.messaggio}</p>
                    <p className="mt-1 text-[10px] text-gray-400">
                      {formatDate(n.createdAt)}
                    </p>
                  </div>
                  {!n.letta && (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                  )}
                </div>
              ))
            )}
          </div>

          <Link
            href="/dashboard/notifiche"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between border-t border-gray-100 px-4 py-2.5 text-sm font-medium text-emerald-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
          >
            Visualizza tutto
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}