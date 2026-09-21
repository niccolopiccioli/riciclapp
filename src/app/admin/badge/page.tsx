"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Award, Loader2, Users, Search } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface BadgeData {
  id: string;
  nome: string;
  descrizione: string;
  icona: string;
  soglia: number;
  _count: { user: number };
  user: { userId: string; ottenutoIl: string; user: { name: string | null; email: string; punti: number } }[];
}

export default function AdminBadgePage() {
  const [badge, setBadge] = useState<BadgeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [ricerca, setRicerca] = useState("");
  const [espanso, setEspanso] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/badge")
      .then((r) => r.json())
      .then((data) => setBadge(Array.isArray(data) ? data : []))
      .catch(() => setBadge([]))
      .finally(() => setLoading(false));
  }, []);

  const filtrati = badge.filter(
    (b) => b.nome?.toLowerCase().includes(ricerca.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="r-dash-sec__mark">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-foreground">Badge</h1>
              <p className="text-sm text-muted-foreground">{badge.length} badge disponibili</p>
            </div>
          </div>
          <div className="relative w-40 sm:w-48">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={ricerca}
              onChange={(e) => setRicerca(e.target.value)}
              placeholder="Cerca badge..."
              className="h-11 pl-8 text-base sm:h-9 sm:text-sm"
            />
          </div>
        </div>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtrati.map((b, i) => {
          const isExpanded = espanso === b.id;
          return (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <div
                className={cn(
                  "r-dash-card cursor-pointer transition-all hover:-translate-y-0.5",
                  isExpanded && "!border-emerald-700",
                )}
                onClick={() => setEspanso(isExpanded ? null : b.id)}
              >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#151816] bg-gradient-to-br from-amber-400 to-orange-500 text-xl">
                      {b.icona}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-extrabold text-[#151816]">{b.nome}</h3>
                      <p className="truncate text-xs font-medium text-[#666]">{b.descrizione}</p>
                      <div className="mt-1 flex items-center gap-2 text-xs font-bold text-[#444]">
                        <Users className="h-3 w-3" />
                        <span>{b._count?.user ?? 0} utenti</span>
                        <span className="rounded-full bg-[#151816]/10 px-1.5 py-0.5 text-[10px] font-black text-[#151816]">
                          soglia {b.soglia}
                        </span>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (b.user || []).length > 0 && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      className="mt-3 space-y-1.5 border-t-2 border-dashed border-[#151816]/10 pt-2.5"
                    >
                      <p className="text-[11px] font-black uppercase tracking-widest text-[#999]">
                        Chi lo ha ottenuto
                      </p>
                      {b.user.map((u) => (
                        <div key={u.userId} className="flex items-center gap-2.5 rounded-xl bg-[#fbfaf7] px-3 py-2">
                          <Avatar className="h-7 w-7 border border-[#151816]/10">
                            <AvatarFallback className="bg-emerald-100 text-[10px] font-extrabold text-emerald-900">
                              {u.user.name?.charAt(0)?.toUpperCase() || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-[#151816]">
                              {u.user.name || "Anonimo"}
                            </p>
                            <p className="text-[11px] font-medium text-[#999]">
                              {new Date(u.ottenutoIl).toLocaleDateString("it-IT")}
                            </p>
                          </div>
                          <span className="text-xs font-black text-emerald-700">{u.user.punti} pt</span>
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {isExpanded && (!b.user || b.user.length === 0) && (
                    <div className="mt-3 border-t-2 border-dashed border-[#151816]/10 pt-2.5 text-center text-xs font-medium text-[#999]">
                      Nessun utente ha ancora ottenuto questo badge
                    </div>
                  )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {filtrati.length === 0 && (
        <p className="r-dash-empty">Nessun badge trovato</p>
      )}
    </div>
  );
}
