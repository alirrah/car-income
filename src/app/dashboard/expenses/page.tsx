import { Suspense } from "react";
import { Permission } from "@prisma/client";
import { requirePermission } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import {
  getCurrentJalaliMonth,
  parseMonthKey,
  formatJalaliDate,
} from "@/lib/jalali";
import { formatRial } from "@/lib/money";
import { MonthPicker } from "@/components/month-picker";
import { VehicleExpenseFormDialog } from "@/components/forms/vehicle-expense-form-dialog";
import { TransferFormDialog } from "@/components/forms/transfer-form-dialog";
import { DeleteExpenseButton } from "@/components/forms/delete-expense-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  await requirePermission(Permission.MANAGE_EXPENSES);
  const params = await searchParams;
  const current = getCurrentJalaliMonth();
  const selected = params.month ? parseMonthKey(params.month) : current;

  const [expenses, transfers, vehicles, users] = await Promise.all([
    prisma.vehicleExpense.findMany({
      where: { jYear: selected.year, jMonth: selected.month },
      include: {
        vehicle: true,
        paidBy: { select: { id: true, name: true } },
      },
      orderBy: { date: "desc" },
    }),
    prisma.transfer.findMany({
      where: { jYear: selected.year, jMonth: selected.month },
      include: {
        fromUser: { select: { id: true, name: true } },
        toUser: { select: { id: true, name: true } },
      },
      orderBy: { date: "desc" },
    }),
    prisma.vehicle.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    }),
    prisma.user.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const vehicleOptions = vehicles.map((v) => ({
    id: v.id,
    label: `${v.name} (${v.plateNumber})`,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">هزینه‌ها</h1>
          <p className="text-muted-foreground">
            هزینه خودرو و انتقال بین افراد
          </p>
        </div>
        <Suspense fallback={null}>
          <MonthPicker year={selected.year} month={selected.month} />
        </Suspense>
      </div>

      <Tabs defaultValue="vehicle">
        <TabsList>
          <TabsTrigger value="vehicle">هزینه خودرو</TabsTrigger>
          <TabsTrigger value="transfer">انتقال</TabsTrigger>
        </TabsList>

        <TabsContent value="vehicle" className="space-y-4">
          <div className="flex justify-end">
            <VehicleExpenseFormDialog
              vehicles={vehicleOptions}
              users={users}
            />
          </div>
          <div className="space-y-3">
            {expenses.length === 0 && (
              <p className="text-sm text-muted-foreground">
                هزینه‌ای در این ماه ثبت نشده است.
              </p>
            )}
            {expenses.map((e) => (
              <Card key={e.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-2">
                  <div>
                    <CardTitle className="text-base">
                      {e.vehicle.name} ({e.vehicle.plateNumber})
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {formatJalaliDate(e.date)}
                    </p>
                  </div>
                  <DeleteExpenseButton type="vehicle" id={e.id} />
                </CardHeader>
                <CardContent className="space-y-1 text-sm">
                  <p>مبلغ: {formatRial(e.amount)}</p>
                  <p>
                    پرداخت‌کننده: {e.paidBy?.name ?? "— (تقسیم بین مالکین)"}
                  </p>
                  {e.description && <p>{e.description}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="transfer" className="space-y-4">
          <div className="flex justify-end">
            <TransferFormDialog users={users} />
          </div>
          <div className="space-y-3">
            {transfers.length === 0 && (
              <p className="text-sm text-muted-foreground">
                انتقالی در این ماه ثبت نشده است.
              </p>
            )}
            {transfers.map((t) => (
              <Card key={t.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-2">
                  <div>
                    <CardTitle className="text-base">
                      {t.fromUser.name} ← {t.toUser.name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {formatJalaliDate(t.date)}
                    </p>
                  </div>
                  <DeleteExpenseButton type="transfer" id={t.id} />
                </CardHeader>
                <CardContent className="space-y-1 text-sm">
                  <p>مبلغ: {formatRial(t.amount)}</p>
                  {t.description && <p>{t.description}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
