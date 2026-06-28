"use client";

import { SessionProvider } from "next-auth/react";
import { Navbar } from "@/components/navbar";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <Navbar />
      <main className="min-h-[calc(100vh-4rem)]">{children}</main>
    </SessionProvider>
  );
}
