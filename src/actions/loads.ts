"use server";

import { revalidatePath } from "next/cache";
import { Permission } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/permissions";
import { getJalaliParts } from "@/lib/jalali";
import { loadSchema } from "@/lib/validators";

export type ActionResult = { ok: boolean; message?: string };

function parseDate(value: string): Date {
  // Expect ISO or yyyy-mm-dd from date input / jalali picker converted to ISO
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new Error("تاریخ نامعتبر");
  }
  return d;
}

export async function createLoadAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requirePermission(Permission.MANAGE_LOADS);

  const parsed = loadSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    driverId: formData.get("driverId"),
    date: formData.get("date"),
    weight: formData.get("weight"),
    rate: formData.get("rate"),
    tip: formData.get("tip") || 0,
    waybillCost: formData.get("waybillCost") || 0,
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "داده نامعتبر" };
  }

  const driver = await prisma.user.findUnique({
    where: { id: parsed.data.driverId },
  });
  if (!driver) return { ok: false, message: "راننده یافت نشد" };

  let date: Date;
  try {
    date = parseDate(parsed.data.date);
  } catch {
    return { ok: false, message: "تاریخ نامعتبر است" };
  }

  const { year, month } = getJalaliParts(date);

  await prisma.load.create({
    data: {
      vehicleId: parsed.data.vehicleId,
      driverId: parsed.data.driverId,
      date,
      jYear: year,
      jMonth: month,
      weight: parsed.data.weight,
      rate: BigInt(Math.round(parsed.data.rate)),
      tip: BigInt(Math.round(parsed.data.tip)),
      waybillCost: BigInt(Math.round(parsed.data.waybillCost)),
      driverPercent: Number(driver.driverPercent),
      description: parsed.data.description,
      createdById: session.user.id,
    },
  });

  revalidatePath("/dashboard/loads");
  revalidatePath("/dashboard/work");
  revalidatePath("/dashboard");
  return { ok: true, message: "بار ثبت شد" };
}

export async function updateLoadAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission(Permission.MANAGE_LOADS);
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, message: "شناسه نامعتبر" };

  const parsed = loadSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    driverId: formData.get("driverId"),
    date: formData.get("date"),
    weight: formData.get("weight"),
    rate: formData.get("rate"),
    tip: formData.get("tip") || 0,
    waybillCost: formData.get("waybillCost") || 0,
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "داده نامعتبر" };
  }

  const driver = await prisma.user.findUnique({
    where: { id: parsed.data.driverId },
  });
  if (!driver) return { ok: false, message: "راننده یافت نشد" };

  let date: Date;
  try {
    date = parseDate(parsed.data.date);
  } catch {
    return { ok: false, message: "تاریخ نامعتبر است" };
  }
  const { year, month } = getJalaliParts(date);

  // Keep historical driverPercent from original load unless driver changed
  const existing = await prisma.load.findUnique({ where: { id } });
  if (!existing) return { ok: false, message: "بار یافت نشد" };

  const driverPercent =
    existing.driverId === parsed.data.driverId
      ? existing.driverPercent
      : driver.driverPercent;

  await prisma.load.update({
    where: { id },
    data: {
      vehicleId: parsed.data.vehicleId,
      driverId: parsed.data.driverId,
      date,
      jYear: year,
      jMonth: month,
      weight: parsed.data.weight,
      rate: BigInt(Math.round(parsed.data.rate)),
      tip: BigInt(Math.round(parsed.data.tip)),
      waybillCost: BigInt(Math.round(parsed.data.waybillCost)),
      driverPercent,
      description: parsed.data.description,
    },
  });

  revalidatePath("/dashboard/loads");
  revalidatePath("/dashboard/work");
  revalidatePath("/dashboard");
  return { ok: true, message: "بار به‌روزرسانی شد" };
}

export async function deleteLoadAction(id: string): Promise<ActionResult> {
  await requirePermission(Permission.MANAGE_LOADS);
  await prisma.load.delete({ where: { id } });
  revalidatePath("/dashboard/loads");
  revalidatePath("/dashboard/work");
  revalidatePath("/dashboard");
  return { ok: true, message: "بار حذف شد" };
}
