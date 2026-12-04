import { Permission } from "@prisma/client";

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
