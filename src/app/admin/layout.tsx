"use client";

import AuthProvider from "@/components/shared/SessionProvider";
import Shell from "@/components/shared/Shell";
import { adminNavItems } from "@/lib/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <Shell
        navItems={adminNavItems}
        title="Admin"
        showUserSwitch={true}
        userSwitchHref="/dashboard"
        userSwitchLabel="Vista cittadino"
      >
        {children}
      </Shell>
    </AuthProvider>
  );
}
