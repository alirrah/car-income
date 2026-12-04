import { Permission } from "@prisma/client";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export const PERMISSION_LABELS: Record<Permission, string> = {
  VIEW_OWN_WORK: "مشاهده کارکرد خود",
  VIEW_ALL_WORK: "مشاهده کارکرد همه",
  MANAGE_LOADS: "مدیریت بارها",
  MANAGE_EXPENSES: "مدیریت هزینه‌ها",
  VIEW_USERS: "مشاهده کاربران",
  MANAGE_USERS: "مدیریت کاربران",
  MANAGE_VEHICLES: "مدیریت خودروها",
};

export const ALL_PERMISSIONS = Object.values(Permission);

export function hasPermission(
  permissions: Permission[] | undefined,
  required: Permission | Permission[],
): boolean {
  if (!permissions?.length) return false;
  const needed = Array.isArray(required) ? required : [required];
  return needed.every((p) => permissions.includes(p));
}

export function hasAnyPermission(
  permissions: Permission[] | undefined,
  required: Permission[],
): boolean {
  if (!permissions?.length) return false;
  return required.some((p) => permissions.includes(p));
}

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return session;
}

export async function requirePermission(required: Permission | Permission[]) {
  const session = await requireSession();
  if (!hasPermission(session.user.permissions, required)) {
    redirect("/dashboard");
  }
  return session;
}
