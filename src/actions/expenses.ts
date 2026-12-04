"use server";

import { revalidatePath } from "next/cache";
import { Permission } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/permissions";
import { getJalaliParts } from "@/lib/jalali";
import { transferSchema, vehicleExpenseSchema } from "@/lib/validators";

export type ActionResult = { ok: boolean; message?: string };

function parseDate(value: string): Date {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new Error("invalid");
  return d;
}

export async function createVehicleExpenseAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission(Permission.MANAGE_EXPENSES);

  const paidByRaw = formData.get("paidById");
  const parsed = vehicleExpenseSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    paidById: paidByRaw && String(paidByRaw) !== "" ? String(paidByRaw) : null,
    amount: formData.get("amount"),
    date: formData.get("date"),
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "داده نامعتبر" };
  }

  let date: Date;
  try {
    date = parseDate(parsed.data.date);
  } catch {
    return { ok: false, message: "تاریخ نامعتبر است" };
  }
  const { year, month } = getJalaliParts(date);

  await prisma.vehicleExpense.create({
    data: {
      vehicleId: parsed.data.vehicleId,
      paidById: parsed.data.paidById || null,
      amount: BigInt(Math.round(parsed.data.amount)),
      date,
      jYear: year,
      jMonth: month,
      description: parsed.data.description,
    },
  });

  revalidatePath("/dashboard/expenses");
  revalidatePath("/dashboard/work");
  revalidatePath("/dashboard");
  return { ok: true, message: "هزینه خودرو ثبت شد" };
}

export async function deleteVehicleExpenseAction(id: string): Promise<ActionResult> {
  await requirePermission(Permission.MANAGE_EXPENSES);
  await prisma.vehicleExpense.delete({ where: { id } });
  revalidatePath("/dashboard/expenses");
  revalidatePath("/dashboard/work");
  return { ok: true, message: "هزینه حذف شد" };
}

export async function createTransferAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  await requirePermission(Permission.MANAGE_EXPENSES);

  const parsed = transferSchema.safeParse({
    fromUserId: formData.get("fromUserId"),
    toUserId: formData.get("toUserId"),
    amount: formData.get("amount"),
    date: formData.get("date"),
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "داده نامعتبر" };
  }

  if (parsed.data.fromUserId === parsed.data.toUserId) {
    return { ok: false, message: "فرستنده و گیرنده نمی‌توانند یکسان باشند" };
  }

  let date: Date;
  try {
    date = parseDate(parsed.data.date);
  } catch {
    return { ok: false, message: "تاریخ نامعتبر است" };
  }
  const { year, month } = getJalaliParts(date);

  await prisma.transfer.create({
    data: {
      fromUserId: parsed.data.fromUserId,
      toUserId: parsed.data.toUserId,
      amount: BigInt(Math.round(parsed.data.amount)),
      date,
      jYear: year,
      jMonth: month,
      description: parsed.data.description,
    },
  });

  revalidatePath("/dashboard/expenses");
  revalidatePath("/dashboard/work");
  revalidatePath("/dashboard");
  return { ok: true, message: "انتقال ثبت شد" };
}

export async function deleteTransferAction(id: string): Promise<ActionResult> {
  await requirePermission(Permission.MANAGE_EXPENSES);
  await prisma.transfer.delete({ where: { id } });
  revalidatePath("/dashboard/expenses");
  revalidatePath("/dashboard/work");
  return { ok: true, message: "انتقال حذف شد" };
}
