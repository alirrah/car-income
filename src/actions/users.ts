"use server";

import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { Permission } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/permissions";
import { userSchema } from "@/lib/validators";

export type ActionResult = { ok: boolean; message?: string };

function parsePermissions(formData: FormData): Permission[] {
  return formData
    .getAll("permissions")
    .map(String)
    .filter((p): p is Permission =>
      Object.values(Permission).includes(p as Permission),
    );
}

export async function createUserAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission(Permission.MANAGE_USERS);

  const parsed = userSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    password: formData.get("password"),
    driverPercent: formData.get("driverPercent"),
    isActive: formData.get("isActive") === "on" || formData.get("isActive") === "true",
    permissions: parsePermissions(formData),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "داده نامعتبر" };
  }
  if (!parsed.data.password) {
    return { ok: false, message: "رمز عبور الزامی است" };
  }

  const existing = await prisma.user.findUnique({
    where: { username: parsed.data.username },
  });
  if (existing) {
    return { ok: false, message: "این نام کاربری قبلاً ثبت شده است" };
  }

  await prisma.user.create({
    data: {
      name: parsed.data.name,
      username: parsed.data.username,
      passwordHash: await hash(parsed.data.password, 12),
      driverPercent: parsed.data.driverPercent,
      isActive: parsed.data.isActive,
      permissions: parsed.data.permissions,
    },
  });

  revalidatePath("/dashboard/users");
  return { ok: true, message: "کاربر ایجاد شد" };
}

export async function updateUserAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission(Permission.MANAGE_USERS);
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, message: "شناسه کاربر نامعتبر است" };

  const parsed = userSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    password: formData.get("password") || "",
    driverPercent: formData.get("driverPercent"),
    isActive: formData.get("isActive") === "on" || formData.get("isActive") === "true",
    permissions: parsePermissions(formData),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "داده نامعتبر" };
  }

  const duplicate = await prisma.user.findFirst({
    where: { username: parsed.data.username, NOT: { id } },
  });
  if (duplicate) {
    return { ok: false, message: "این نام کاربری قبلاً ثبت شده است" };
  }

  const data: {
    name: string;
    username: string;
    driverPercent: number;
    isActive: boolean;
    permissions: Permission[];
    passwordHash?: string;
  } = {
    name: parsed.data.name,
    username: parsed.data.username,
    driverPercent: parsed.data.driverPercent,
    isActive: parsed.data.isActive,
    permissions: parsed.data.permissions,
  };

  if (parsed.data.password) {
    data.passwordHash = await hash(parsed.data.password, 12);
  }

  await prisma.user.update({ where: { id }, data });
  revalidatePath("/dashboard/users");
  return { ok: true, message: "کاربر به‌روزرسانی شد" };
}
