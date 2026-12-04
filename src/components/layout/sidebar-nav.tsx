"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car,
  LayoutDashboard,
  Package,
  Receipt,
  Users,
  Wallet,
} from "lucide-react";
import { Permission } from "@prisma/client";
import { cn } from "@/lib/utils";
import { hasPermission } from "@/lib/permissions-client";

const links = [
  {
    href: "/dashboard",
    label: "داشبورد",
    icon: LayoutDashboard,
    permission: null as Permission | null,
  },
  {
    href: "/dashboard/work",
    label: "کارکرد",
    icon: Wallet,
    permission: Permission.VIEW_OWN_WORK,
  },
  {
    href: "/dashboard/loads",
    label: "بارها",
    icon: Package,
    permission: Permission.MANAGE_LOADS,
  },
  {
    href: "/dashboard/expenses",
    label: "هزینه‌ها",
    icon: Receipt,
    permission: Permission.MANAGE_EXPENSES,
  },
  {
    href: "/dashboard/vehicles",
    label: "خودروها",
    icon: Car,
    permission: Permission.MANAGE_VEHICLES,
  },
  {
    href: "/dashboard/users",
    label: "کاربران",
    icon: Users,
    permission: Permission.VIEW_USERS,
  },
];

export function SidebarNav({
  permissions,
  onNavigate,
}: {
  permissions: Permission[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 p-3">
      {links
        .filter(
          (l) =>
            l.permission === null || hasPermission(permissions, l.permission),
        )
        .map((link) => {
          const active =
            link.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {link.label}
            </Link>
          );
        })}
    </nav>
  );
}
