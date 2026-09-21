"use client";

import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";

import NotificationBell from "@/components/notifications/NotificationBell";
import BottomNav from "@/components/shared/BottomNav";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/lib/navigation";
import {
  dashboardNavItems,
  adminNavItems,
  dashboardBottomItems,
  adminBottomItems,
} from "@/lib/navigation";
import {
  LogOut,
  Settings,
  Sparkles,
  Recycle,
} from "lucide-react";

interface ShellProps {
  children: React.ReactNode;
  navItems: NavItem[];
  title: string;
  showUserSwitch?: boolean;
  userSwitchHref?: string;
  userSwitchLabel?: string;
}

export default function Shell({
  children,
  navItems,
  title,
  showUserSwitch = false,
  userSwitchHref = "/dashboard",
  userSwitchLabel = "Vista cittadino",
}: ShellProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdminArea = pathname.startsWith("/admin");

  const bottomItems = isAdminArea ? adminBottomItems : dashboardBottomItems;
  const fullItems = isAdminArea ? adminNavItems : dashboardNavItems;
  const moreItems = [
    ...fullItems.filter(
      (item) => !bottomItems.some((b) => b.href === item.href),
    ),
    // Profilo non è nella sidebar: raggiungibile dal foglio Altro
    ...(!isAdminArea
      ? [{ href: "/dashboard/impostazioni", label: "Profilo", icon: Settings }]
      : []),
  ];


  const isActive = (href: string) =>
    href === "/admin" || href === "/dashboard"
      ? pathname === href
      : pathname.startsWith(href);

  const activeLabel = navItems.find((item) => isActive(item.href))?.label;

  const navAnimation = {
    hidden: { opacity: 0, x: -20 },
    show: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: { delay: i * 0.05, duration: 0.2, ease: "easeOut" as const },
    }),
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {/* Sidebar — solo desktop, su telefono c'è la tab bar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
        {/* Logo */}
        <Link href="/dashboard" className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md ring-1 ring-white/20 dark:ring-white/10">
            <Recycle className="h-5 w-5 text-white drop-shadow-sm" />
          </div>
          <div className="flex flex-col">
            <span className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 bg-clip-text text-lg font-extrabold tracking-tight text-transparent dark:from-emerald-400 dark:via-emerald-300 dark:to-teal-300">
              Riciclapp
            </span>
            <span className="-mt-0.5 text-[10px] font-medium tracking-wider text-muted-foreground/60 uppercase">
              ricicla · risparmia · vinci
            </span>
          </div>
        </Link>

        {/* Nav */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 scrollbar-thin">
          {navItems.map((item, i) => {
            const active = isActive(item.href);
            return (
              <motion.div
                key={item.href}
                custom={i}
                initial="hidden"
                animate="show"
                variants={navAnimation}
              >
                <Link
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                    active
                      ? "bg-primary/10 text-primary shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <item.icon className={cn(
                    "h-5 w-5 shrink-0 transition-transform duration-200",
                    "group-hover:scale-110",
                    active && "scale-110",
                  )} />
                  <span>{item.label}</span>
                  {active && (
                    <motion.div
                      layoutId="active-nav"
                      className="ml-auto h-2 w-2 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="border-t border-border p-4 space-y-2">
          {showUserSwitch && (
            <Link
              href={userSwitchHref}
              className="flex items-center gap-3 rounded-xl bg-muted/50 px-3 py-2.5 text-sm transition-all hover:bg-primary/10 hover:text-primary"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-bold text-white">
                {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {session?.user?.name || "Utente"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {userSwitchLabel} →
                </p>
              </div>
            </Link>
          )}

          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            Esci
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card/50 backdrop-blur-xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <h1 className="text-base font-semibold text-foreground sm:text-lg">
              {activeLabel || title}
            </h1>
          </div>
          <div className="flex items-center gap-0.5">
            {pathname !== "/dashboard/riciclo" && (
              <Link
                href="/dashboard/riciclo"
                className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-primary sm:flex"
              >
                <Sparkles className="h-4 w-4" /> Scan AI
              </Link>
            )}
            <Link
              href="/dashboard/impostazioni"
              className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Settings className="h-5 w-5" />
            </Link>
            <NotificationBell />
          </div>
        </header>

        {/* Content */}
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="app-scroll flex-1 overflow-y-auto p-4 pb-32 sm:p-6 sm:pb-32 lg:p-8"
        >
          {children}
        </motion.div>
      </main>

      {/* Bottom tab bar + foglio Altro — solo mobile */}
      <BottomNav
        items={bottomItems}
        moreItems={moreItems}
        userSwitchHref={userSwitchHref}
        userSwitchLabel={userSwitchLabel}
      />
    </div>
  );
}
