import { Permission } from "@prisma/client";
import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1, "نام کاربری الزامی است"),
  password: z.string().min(1, "رمز عبور الزامی است"),
});

export const userSchema = z.object({
  name: z.string().min(1, "نام الزامی است"),
  username: z.string().min(2, "نام کاربری حداقل ۲ کاراکتر"),
  password: z.string().min(6, "رمز عبور حداقل ۶ کاراکتر").optional().or(z.literal("")),
  driverPercent: z.coerce.number().min(0).max(100),
  isActive: z.boolean().default(true),
  permissions: z.array(z.nativeEnum(Permission)).default([]),
});

export const vehicleSchema = z.object({
  name: z.string().min(1, "نام خودرو الزامی است"),
  plateNumber: z.string().min(1, "شماره پلاک الزامی است"),
  isActive: z.boolean().default(true),
});

export const ownershipSchema = z.object({
  vehicleId: z.string().min(1),
  effectiveFromYear: z.coerce.number().int().min(1300).max(1600),
  effectiveFromMonth: z.coerce.number().int().min(1).max(12),
  shares: z
    .array(
      z.object({
        userId: z.string().min(1),
        sharePercent: z.coerce.number().min(0).max(100),
      }),
    )
    .min(1),
});

export const loadSchema = z.object({
  vehicleId: z.string().min(1, "خودرو الزامی است"),
  driverId: z.string().min(1, "راننده الزامی است"),
  date: z.string().min(1, "تاریخ الزامی است"),
  weight: z.coerce.number().positive("وزن باید مثبت باشد"),
  rate: z.coerce.number().nonnegative("نرخ نامعتبر"),
  tip: z.coerce.number().nonnegative().default(0),
  waybillCost: z.coerce.number().nonnegative().default(0),
  description: z.string().optional(),
});

export const vehicleExpenseSchema = z.object({
  vehicleId: z.string().min(1),
  paidById: z.string().optional().nullable(),
  amount: z.coerce.number().positive("مبلغ باید مثبت باشد"),
  date: z.string().min(1),
  description: z.string().optional(),
});

export const transferSchema = z.object({
  fromUserId: z.string().min(1),
  toUserId: z.string().min(1),
  amount: z.coerce.number().positive("مبلغ باید مثبت باشد"),
  date: z.string().min(1),
  description: z.string().optional(),
});
