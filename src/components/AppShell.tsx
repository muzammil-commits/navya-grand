"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { GlobalPopups } from "./GlobalPopups";
import type { ContactInfo } from "@/lib/types";

export function AppShell({
  contact,
  children,
}: {
  contact: ContactInfo;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminPanel = Boolean(pathname?.startsWith("/admin"));

  if (isAdminPanel) {
    return <main className="min-h-dvh w-full">{children}</main>;
  }

  return (
    <>
      <SiteHeader contact={contact} />
      <main className="flex-1 w-full">{children}</main>
      <SiteFooter contact={contact} />
      <GlobalPopups contact={contact} />
    </>
  );
}
