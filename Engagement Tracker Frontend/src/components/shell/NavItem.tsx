"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavItemProps = {
  href: string;
  icon: ReactNode;
  children: ReactNode;
  onNavigate?: () => void;
};

export function NavItem({ href, icon, children, onNavigate }: NavItemProps) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={[
        "flex items-center gap-3 rounded-sm px-3 py-2.5 text-[14px] font-medium transition-colors",
        active
          ? "bg-white/10 text-white"
          : "text-white/65 hover:bg-white/5 hover:text-white/90",
      ].join(" ")}
    >
      <span className={active ? "text-milestone-gold" : "text-white/45"}>{icon}</span>
      {children}
    </Link>
  );
}
