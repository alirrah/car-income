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
import { LoadFormDialog } from "@/components/forms/load-form-dialog";
import { DeleteLoadButton } from "@/components/forms/delete-load-button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function LoadsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  await requirePermission(Permission.MANAGE_LOADS);
  const params = await searchParams;
  const current = getCurrentJalaliMonth();
  const selected = params.month ? parseMonthKey(params.month) : current;

  const [loads, vehicles, drivers] = await Promise.all([
    prisma.load.findMany({
      where: { jYear: selected.year, jMonth: selected.month },
      include: {
        vehicle: true,
        driver: { select: { id: true, name: true } },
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
          <h1 className="text-2xl font-bold">بارها</h1>
          <p className="text-muted-foreground">ثبت و مدیریت درآمد بار</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Suspense fallback={null}>
            <MonthPicker year={selected.year} month={selected.month} />
          </Suspense>
          <LoadFormDialog
            mode="create"
            vehicles={vehicleOptions}
            drivers={drivers}
          />
        </div>
      </div>

      <div className="hidden md:block">
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>تاریخ</TableHead>
                  <TableHead>خودرو</TableHead>
                  <TableHead>راننده</TableHead>
                  <TableHead>وزن</TableHead>
                  <TableHead>نرخ</TableHead>
                  <TableHead>انعام</TableHead>
                  <TableHead>بارنامه</TableHead>
                  <TableHead>٪ راننده</TableHead>
                  <TableHead>عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loads.map((load) => (
                  <TableRow key={load.id}>
                    <TableCell>{formatJalaliDate(load.date)}</TableCell>
                    <TableCell>
                      {load.vehicle.name} ({load.vehicle.plateNumber})
                    </TableCell>
                    <TableCell>{load.driver.name}</TableCell>
                    <TableCell>{Number(load.weight)}</TableCell>
                    <TableCell>{formatRial(load.rate)}</TableCell>
                    <TableCell>{formatRial(load.tip)}</TableCell>
                    <TableCell>{formatRial(load.waybillCost)}</TableCell>
                    <TableCell>{Number(load.driverPercent)}٪</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <LoadFormDialog
                          mode="edit"
                          vehicles={vehicleOptions}
                          drivers={drivers}
                          load={{
                            id: load.id,
                            vehicleId: load.vehicleId,
                            driverId: load.driverId,
                            date: load.date.toISOString(),
                            weight: Number(load.weight),
                            rate: Number(load.rate),
                            tip: Number(load.tip),
                            waybillCost: Number(load.waybillCost),
                            description: load.description ?? "",
                          }}
                        />
                        <DeleteLoadButton id={load.id} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {loads.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">
                باری در این ماه ثبت نشده است.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3 md:hidden">
        {loads.map((load) => (
          <Card key={load.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                {load.vehicle.name} — {load.driver.name}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {formatJalaliDate(load.date)}
              </p>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>وزن: {Number(load.weight)}</p>
              <p>نرخ: {formatRial(load.rate)}</p>
              <p>انعام: {formatRial(load.tip)}</p>
              <p>بارنامه: {formatRial(load.waybillCost)}</p>
              <div className="flex gap-2">
                <LoadFormDialog
                  mode="edit"
                  vehicles={vehicleOptions}
                  drivers={drivers}
                  load={{
                    id: load.id,
                    vehicleId: load.vehicleId,
                    driverId: load.driverId,
                    date: load.date.toISOString(),
                    weight: Number(load.weight),
                    rate: Number(load.rate),
                    tip: Number(load.tip),
                    waybillCost: Number(load.waybillCost),
                    description: load.description ?? "",
                  }}
                />
                <DeleteLoadButton id={load.id} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
