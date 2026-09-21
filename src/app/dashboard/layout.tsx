"use client";

import { useSession } from "next-auth/react";
import AuthProvider from "@/components/shared/SessionProvider";
import Shell from "@/components/shared/Shell";
import { dashboardNavItems } from "@/lib/navigation";

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const isAdmin = session?.user?.ruolo === "ADMIN";

  return (
    <Shell
      navItems={dashboardNavItems}
      title="Dashboard"
      showUserSwitch={isAdmin}
      userSwitchHref="/admin"
      userSwitchLabel="Pannello admin"
    >
      {children}
    </Shell>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <DashboardContent>{children}</DashboardContent>
    </AuthProvider>
  );
}
