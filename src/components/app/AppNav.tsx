"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconCard,
  IconChart,
  IconChat,
  IconQr,
  IconScan,
  IconStar,
  IconUser,
  IconUsers,
} from "@/components/icons";

const ITEMS = [
  { href: "/app", label: "Tableau de bord", Icon: IconChart },
  { href: "/app/scanner", label: "Scanner", Icon: IconScan },
  { href: "/app/clients", label: "Clients", Icon: IconUser },
  { href: "/app/carte", label: "Ma carte", Icon: IconCard },
  { href: "/app/messages", label: "Messages", Icon: IconChat },
  { href: "/app/kit", label: "Kit & QR", Icon: IconQr },
  { href: "/app/equipe", label: "Équipe", Icon: IconUsers },
  { href: "/app/abonnement", label: "Abonnement", Icon: IconStar },
];

export function AppNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navigation commerçant"
      className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto px-1 pb-1"
    >
      {ITEMS.map((it) => {
        const active = it.href === "/app" ? pathname === "/app" : pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition ${
              active
                ? "bg-vert text-creme shadow-sm shadow-vert/25"
                : "text-anthracite/65 hover:bg-vert/8 hover:text-vert"
            }`}
          >
            <it.Icon className="h-4 w-4" />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
