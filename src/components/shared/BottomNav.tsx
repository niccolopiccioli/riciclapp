"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, LogOut, X, ArrowLeftRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/lib/navigation";

interface Fab {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface BottomNavProps {
  items: NavItem[];
  moreItems: NavItem[];
  fab?: Fab;
  userSwitchHref?: string;
  userSwitchLabel?: string;
}

export default function BottomNav({
  items,
  moreItems,
  fab,
  userSwitchHref = "/dashboard",
  userSwitchLabel = "Vista cittadino",
}: BottomNavProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [moreOpen, setMoreOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" || href === "/dashboard"
      ? pathname === href
      : pathname.startsWith(href);

  const fabActive = fab ? pathname.startsWith(fab.href) : false;
  const moreActive = moreItems.some((i) => isActive(i.href));

  const left = fab ? items.slice(0, 2) : items.slice(0, 2);
  const right = fab ? items.slice(2) : items.slice(2, 4);

  const renderTab = (item: NavItem) => {
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-label={item.label}
        aria-current={active ? "page" : undefined}
        className={cn(
          "app-tab flex min-h-[76px] min-w-0 flex-1 flex-col items-center justify-center gap-1",
          active ? "text-primary" : "text-muted-foreground",
        )}
      >
        <item.icon className="h-7 w-7" strokeWidth={active ? 2.4 : 2} />
        <span className={cn("max-w-full truncate text-[11px] leading-none", active ? "font-bold" : "font-medium")}>
          {item.label}
        </span>
        <span className={cn("h-1 w-6 rounded-full transition-all duration-200", active ? "bg-primary" : "bg-transparent")} />
      </Link>
    );
  };

  return (
    <>
      <nav
        aria-label="Navigazione principale"
        className="app-tabbar fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/90 backdrop-blur-xl lg:hidden"
      >
        <div className="flex items-stretch px-1 pt-1">
          {left.map(renderTab)}
          {fab && (
            <div className="flex min-w-0 flex-1 flex-col items-center justify-start">
              <Link
                href={fab.href}
                aria-label={fab.label}
                aria-current={fabActive ? "page" : undefined}
                className={cn(
                  "app-fab -mt-5 flex h-12 w-12 items-center justify-center rounded-full border-2 text-white transition-transform active:scale-95",
                  fabActive
                    ? "border-primary-foreground bg-primary"
                    : "border-white/40 bg-gradient-to-br from-emerald-500 to-teal-600 dark:border-white/10",
                )}
              >
                <fab.icon className="h-6 w-6" />
              </Link>
              <span className={cn("mt-1 text-[11px] leading-none", fabActive ? "font-bold text-primary" : "font-medium text-muted-foreground")}>
                {fab.label}
              </span>
              <span className={cn("mt-1 h-1 w-6 rounded-full", fabActive ? "bg-primary" : "bg-transparent")} />
            </div>
          )}
          {right.map(renderTab)}
          {/* Tab Altro */}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="Altro menu"
            className={cn(
              "app-tab flex min-h-[76px] min-w-0 flex-1 flex-col items-center justify-center gap-1",
              moreActive ? "text-primary" : "text-muted-foreground",
            )}
          >
            <Menu className="h-7 w-7" strokeWidth={moreActive ? 2.4 : 2} />
            <span className={cn("text-[11px] leading-none", moreActive ? "font-bold" : "font-medium")}>
              Altro
            </span>
            <span className={cn("h-1 w-6 rounded-full", moreActive ? "bg-primary" : "bg-transparent")} />
          </button>
        </div>
      </nav>

      {/* Foglio Altro */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm lg:hidden"
              onClick={() => setMoreOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="app-sheet fixed inset-x-0 bottom-0 z-[61] rounded-t-3xl border-t border-border bg-card lg:hidden"
              role="dialog"
              aria-label="Altro menu"
            >
              <div className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-muted" />
              <div className="max-h-[70dvh] overflow-y-auto px-4 pt-3">
                {/* Utente */}
                <div className="flex items-center gap-3 rounded-2xl bg-muted/50 px-3 py-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-base font-bold text-white">
                    {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {session?.user?.name || "Utente"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {session?.user?.email || ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMoreOpen(false)}
                    aria-label="Chiudi menu"
                    className="rounded-xl p-2.5 text-muted-foreground hover:bg-muted"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Voci secondarie */}
                <div className="py-2">
                  {moreItems.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreOpen(false)}
                        className={cn(
                          "flex min-h-[52px] items-center gap-3 rounded-xl px-3 text-sm font-medium",
                          active ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted",
                        )}
                      >
                        <item.icon className="h-5 w-5 shrink-0" />
                        {item.label}
                      </Link>
                    );
                  })}
                  <Link
                    href={userSwitchHref}
                    onClick={() => setMoreOpen(false)}
                    className="flex min-h-[52px] items-center gap-3 rounded-xl px-3 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    <ArrowLeftRight className="h-5 w-5 shrink-0" />
                    {userSwitchLabel}
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="flex min-h-[52px] w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="h-5 w-5 shrink-0" />
                    Esci
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
