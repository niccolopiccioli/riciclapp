"use client";

import { useState, useEffect } from "react";
import { Trophy, Loader2, Medal, Star, TrendingUp, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { motion } from "framer-motion";

interface BadgeData {
  id: string;
  nome: string;
  icona: string;
  descrizione: string | null;
  sbloccato: boolean;
  sbloccatoIl: string | null;
}

interface ClassificaUtente {
  id: string;
  name: string | null;
  email: string;
  punti: number;
  livello: number;
}

export default function GamificationPage() {
  const [badge, setBadge] = useState<BadgeData[]>([]);
  const [classifica, setClassifica] = useState<ClassificaUtente[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/badge").then((r) => r.json()),
      fetch("/api/classifica").then((r) => r.json()),
    ])
      .then(([b, c]) => {
        setBadge(Array.isArray(b) ? b : []);
        setClassifica(Array.isArray(c) ? c : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="r-dash-card">
          <div className="r-dash-sec">
            <div className="r-dash-sec__left">
              <div className="r-dash-sec__mark">
                <Medal className="h-4 w-4" />
              </div>
              <h2>I tuoi badge</h2>
              {badge.filter((b) => b.sbloccato).length > 0 && (
                <span className="rounded-full border-2 border-[#151816] bg-amber-200 px-2 py-0.5 text-[11px] font-black text-amber-900">
                  {badge.filter((b) => b.sbloccato).length}
                </span>
              )}
            </div>
          </div>
          {badge.length === 0 ? (
            <p className="r-dash-empty">Nessun badge</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {badge.map((b, i) => (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03, duration: 0.2 }}
                  className={`flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition-all ${
                    b.sbloccato
                      ? "border-amber-700 bg-amber-100"
                      : "border-[#151816]/10 bg-[#fbfaf7] opacity-50"
                  }`}
                >
                  <span className="text-2xl">{b.icona || "🏅"}</span>
                  <p className="mt-1 text-xs font-extrabold text-[#151816] leading-tight">{b.nome}</p>
                  {b.descrizione && (
                    <p className="mt-0.5 text-[10px] font-medium text-[#666] leading-tight line-clamp-2">{b.descrizione}</p>
                  )}
                  {b.sbloccato && (
                    <span className="mt-1.5 inline-flex items-center rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white">
                      <Star className="mr-0.5 h-2.5 w-2.5" /> Sbloccato
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
          )}
      </div>

      <div className="r-dash-card">
          <div className="r-dash-sec">
            <div className="r-dash-sec__left">
              <div className="r-dash-sec__mark">
                <TrendingUp className="h-4 w-4" />
              </div>
              <h2>Classifica</h2>
            </div>
          </div>
          {classifica.length === 0 ? (
            <p className="r-dash-empty">Classifica vuota</p>
          ) : (
            <div className="space-y-2">
              {classifica.map((u, i) => (
                <div key={u.id} className={cn("r-dash-item", i === 0 && "border-amber-700 bg-amber-100")}>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center">
                    {i === 0 ? (
                      <Crown className="h-5 w-5 text-amber-600" />
                    ) : (
                      <span className="text-sm font-black text-[#999]">#{i + 1}</span>
                    )}
                  </div>
                  <Avatar className="h-9 w-9 border-2 border-[#151816]/10">
                    <AvatarFallback>
                      {u.name?.charAt(0)?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#151816]">
                      {u.name || "Anonimo"}
                    </p>
                    <p className="text-xs font-medium text-[#666]">Livello {u.livello}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-black text-emerald-700">{u.punti}</p>
                    <p className="text-[10px] font-medium text-[#666]">punti</p>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
