import {
  LayoutDashboard,
  AlertTriangle,
  Calendar,
  Users,
  Search,
  Trophy,
  Bell,
  BarChart3,
  Award,
  Sparkles,
  Recycle,
  ScanLine,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const adminNavItems: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/segnalazioni", label: "Segnalazioni", icon: AlertTriangle },
  { href: "/admin/calendario", label: "Calendario", icon: Calendar },
  { href: "/admin/utenti", label: "Utenti", icon: Users },
  { href: "/admin/statistiche", label: "Statistiche", icon: BarChart3 },
  { href: "/admin/sfide", label: "Sfide", icon: Sparkles },
  { href: "/admin/oggetti", label: "Oggetti Riciclo", icon: Recycle },
  { href: "/admin/badge", label: "Badge", icon: Award },
];

export const dashboardNavItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/riciclo", label: "Riciclo Smart", icon: Search },
  { href: "/dashboard/calendario", label: "Calendario", icon: Calendar },
  { href: "/dashboard/segnalazioni", label: "Segnalazioni", icon: AlertTriangle },
  { href: "/dashboard/gamification", label: "Gamification", icon: Trophy },
  { href: "/dashboard/notifiche", label: "Notifiche", icon: Bell },
];

// Bottom tab bar (4 voci + tab Altro) — tutte uguali
export const dashboardBottomItems: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/calendario", label: "Calendario", icon: Calendar },
  { href: "/dashboard/riciclo", label: "Scansiona", icon: ScanLine },
  { href: "/dashboard/segnalazioni", label: "Segnala", icon: AlertTriangle },
];

// Bottom tab bar admin (4 voci + tab Altro)
export const adminBottomItems: NavItem[] = [
  { href: "/admin", label: "Home", icon: LayoutDashboard },
  { href: "/admin/calendario", label: "Calendario", icon: Calendar },
  { href: "/admin/utenti", label: "Utenti", icon: Users },
  { href: "/admin/segnalazioni", label: "Segnalazioni", icon: AlertTriangle },
];
