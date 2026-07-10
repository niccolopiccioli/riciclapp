import "next-auth";

declare module "next-auth" {
  interface User {
    ruolo?: "USER" | "ADMIN";
  }
  interface Session {
    user: {
      id: string;
      ruolo: "USER" | "ADMIN";
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}