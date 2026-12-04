import { Permission } from "@prisma/client";
import { requirePermission, hasPermission, PERMISSION_LABELS } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { getCurrentJalaliMonth } from "@/lib/jalali";
import { resolveOwnershipsForMonth } from "@/lib/calc/statement";
import { UserFormDialog } from "@/components/forms/user-form-dialog";
import { Badge } from "@/components/ui/badge";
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

export default async function UsersPage() {
  const session = await requirePermission(Permission.VIEW_USERS);
  const canManage = hasPermission(
    session.user.permissions,
    Permission.MANAGE_USERS,
  );
  const current = getCurrentJalaliMonth();

  const [users, vehicles, ownershipRows] = await Promise.all([
    prisma.user.findMany({ orderBy: { name: "asc" } }),
    prisma.vehicle.findMany({ where: { isActive: true } }),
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

  const vehicleMap = Object.fromEntries(
    vehicles.map((v) => [v.id, `${v.name} (${v.plateNumber})`]),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">کاربران</h1>
          <p className="text-muted-foreground">
            درصد راننده، سهام مالکیت و دسترسی‌ها
          </p>
        </div>
        {canManage && <UserFormDialog mode="create" />}
      </div>

      <div className="hidden md:block">
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>نام</TableHead>
                  <TableHead>نام کاربری</TableHead>
                  <TableHead>درصد راننده</TableHead>
                  <TableHead>سهام مالکیت</TableHead>
                  <TableHead>دسترسی‌ها</TableHead>
                  <TableHead>وضعیت</TableHead>
                  {canManage && <TableHead>عملیات</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                  const shares = ownerships.filter((o) => o.userId === user.id);
                  return (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell dir="ltr">{user.username}</TableCell>
                      <TableCell>{Number(user.driverPercent)}٪</TableCell>
                      <TableCell>
                        {shares.length === 0
                          ? "—"
                          : shares
                              .map(
                                (s) =>
                                  `${vehicleMap[s.vehicleId] ?? s.vehicleId}: ${s.sharePercent}٪`,
                              )
                              .join(" | ")}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {user.permissions.map((p) => (
                            <Badge key={p} variant="secondary">
                              {PERMISSION_LABELS[p]}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        {user.isActive ? "فعال" : "غیرفعال"}
                      </TableCell>
                      {canManage && (
                        <TableCell>
                          <UserFormDialog
                            mode="edit"
                            user={{
                              id: user.id,
                              name: user.name,
                              username: user.username,
                              driverPercent: Number(user.driverPercent),
                              isActive: user.isActive,
                              permissions: user.permissions,
                            }}
                          />
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3 md:hidden">
        {users.map((user) => {
          const shares = ownerships.filter((o) => o.userId === user.id);
          return (
            <Card key={user.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{user.name}</CardTitle>
                <p className="text-sm text-muted-foreground" dir="ltr">
                  {user.username}
                </p>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>درصد راننده: {Number(user.driverPercent)}٪</p>
                <p>
                  سهام:{" "}
                  {shares.length === 0
                    ? "—"
                    : shares
                        .map(
                          (s) =>
                            `${vehicleMap[s.vehicleId] ?? s.vehicleId}: ${s.sharePercent}٪`,
                        )
                        .join(" | ")}
                </p>
                <div className="flex flex-wrap gap-1">
                  {user.permissions.map((p) => (
                    <Badge key={p} variant="secondary">
                      {PERMISSION_LABELS[p]}
                    </Badge>
                  ))}
                </div>
                {canManage && (
                  <UserFormDialog
                    mode="edit"
                    user={{
                      id: user.id,
                      name: user.name,
                      username: user.username,
                      driverPercent: Number(user.driverPercent),
                      isActive: user.isActive,
                      permissions: user.permissions,
                    }}
                  />
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
