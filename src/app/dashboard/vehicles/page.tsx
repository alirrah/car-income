import { Permission } from "@prisma/client";
import { requirePermission } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { getCurrentJalaliMonth } from "@/lib/jalali";
import { resolveOwnershipsForMonth } from "@/lib/calc/statement";
import { VehicleFormDialog } from "@/components/forms/vehicle-form-dialog";
import { OwnershipFormDialog } from "@/components/forms/ownership-form-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function VehiclesPage() {
  await requirePermission(Permission.MANAGE_VEHICLES);
  const current = getCurrentJalaliMonth();

  const [vehicles, users, ownershipRows] = await Promise.all([
    prisma.vehicle.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.vehicleOwnership.findMany(),
  ]);

  const ownerships = resolveOwnershipsForMonth(
    ownershipRows.map((o) => ({
      vehicleId: o.vehicleId,
      userId: o.userId,
      sharePercent: Number(o.sharePercent),
      effectiveFromYear: o.effectiveFromYear,
      effectiveFromMonth: o.effectiveFromMonth,
    })),
    current.year,
    current.month,
  );

  const userMap = Object.fromEntries(users.map((u) => [u.id, u.name]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">خودروها</h1>
          <p className="text-muted-foreground">
            مدیریت خودرو و سهام مالکین با تاریخ اعتبار
          </p>
        </div>
        <VehicleFormDialog mode="create" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {vehicles.map((vehicle) => {
          const shares = ownerships.filter((o) => o.vehicleId === vehicle.id);
          return (
            <Card key={vehicle.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
                <div>
                  <CardTitle className="text-lg">{vehicle.name}</CardTitle>
                  <p className="text-sm text-muted-foreground" dir="ltr">
                    {vehicle.plateNumber}
                  </p>
                </div>
                <Badge variant={vehicle.isActive ? "secondary" : "outline"}>
                  {vehicle.isActive ? "فعال" : "غیرفعال"}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1 text-sm">
                  <p className="font-medium">سهام جاری:</p>
                  {shares.length === 0 ? (
                    <p className="text-muted-foreground">سهامی تعریف نشده</p>
                  ) : (
                    shares.map((s) => (
                      <p key={`${s.userId}-${s.sharePercent}`}>
                        {userMap[s.userId] ?? s.userId}: {s.sharePercent}٪
                      </p>
                    ))
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <VehicleFormDialog
                    mode="edit"
                    vehicle={{
                      id: vehicle.id,
                      name: vehicle.name,
                      plateNumber: vehicle.plateNumber,
                      isActive: vehicle.isActive,
                    }}
                  />
                  <OwnershipFormDialog
                    vehicleId={vehicle.id}
                    vehicleName={vehicle.name}
                    users={users}
                    currentYear={current.year}
                    currentMonth={current.month}
                    initialShares={shares.map((s) => ({
                      userId: s.userId,
                      sharePercent: s.sharePercent,
                    }))}
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
