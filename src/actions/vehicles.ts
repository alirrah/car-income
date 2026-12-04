"use server";

import { revalidatePath } from "next/cache";
import { Permission } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/permissions";
import { ownershipSchema, vehicleSchema } from "@/lib/validators";

export type ActionResult = { ok: boolean; message?: string };

export async function createVehicleAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission(Permission.MANAGE_VEHICLES);

  const parsed = vehicleSchema.safeParse({
    name: formData.get("name"),
    plateNumber: formData.get("plateNumber"),
    isActive: formData.get("isActive") !== "false",
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "داده نامعتبر" };
  }

  await prisma.vehicle.create({ data: parsed.data });
  revalidatePath("/dashboard/vehicles");
  return { ok: true, message: "خودرو ایجاد شد" };
}

export async function updateVehicleAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission(Permission.MANAGE_VEHICLES);
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, message: "شناسه نامعتبر" };

  const parsed = vehicleSchema.safeParse({
    name: formData.get("name"),
    plateNumber: formData.get("plateNumber"),
    isActive: formData.get("isActive") === "on" || formData.get("isActive") === "true",
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "داده نامعتبر" };
  }

  await prisma.vehicle.update({ where: { id }, data: parsed.data });
  revalidatePath("/dashboard/vehicles");
  return { ok: true, message: "خودرو به‌روزرسانی شد" };
}

export async function setOwnershipAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission(Permission.MANAGE_VEHICLES);

  const userIds = formData.getAll("shareUserId").map(String);
  const percents = formData.getAll("sharePercent").map(String);

  const shares = userIds.map((userId, i) => ({
    userId,
    sharePercent: Number(percents[i] ?? 0),
  }));

  const parsed = ownershipSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    effectiveFromYear: formData.get("effectiveFromYear"),
    effectiveFromMonth: formData.get("effectiveFromMonth"),
    shares,
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "داده نامعتبر" };
  }

  const total = parsed.data.shares.reduce((s, x) => s + x.sharePercent, 0);
  if (Math.abs(total - 100) > 0.01) {
    return { ok: false, message: `جمع سهام باید ۱۰۰ باشد (الان ${total})` };
  }

  await prisma.vehicleOwnership.createMany({
    data: parsed.data.shares.map((s) => ({
      vehicleId: parsed.data.vehicleId,
      userId: s.userId,
      sharePercent: s.sharePercent,
      effectiveFromYear: parsed.data.effectiveFromYear,
      effectiveFromMonth: parsed.data.effectiveFromMonth,
    })),
  });

  revalidatePath("/dashboard/vehicles");
  revalidatePath("/dashboard/users");
  revalidatePath("/dashboard/work");
  return { ok: true, message: "سهام مالکیت ثبت شد" };
}
