import Link from "next/link";
import { Permission } from "@prisma/client";
import { requireSession, hasPermission } from "@/lib/permissions";
import { getCurrentJalaliMonth, formatJalaliMonthLabel } from "@/lib/jalali";
import { getMonthlyStatement } from "@/lib/statement-service";
import { formatRial } from "@/lib/money";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await requireSession();
  const { year, month } = getCurrentJalaliMonth();
  const statement = await getMonthlyStatement(session.user.id, year, month);
  const canViewWork = hasPermission(
    session.user.permissions,
    Permission.VIEW_OWN_WORK,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          سلام، {session.user.name}
        </h1>
        <p className="text-muted-foreground">
          خلاصه کارکرد {formatJalaliMonthLabel(year, month)}
        </p>
      </div>

      {canViewWork ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>سهم رانندگی</CardDescription>
              <CardTitle className="text-xl">
                {formatRial(statement.driverTotal)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>سهم مالکیت</CardDescription>
              <CardTitle className="text-xl">
                {formatRial(statement.ownershipTotal)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>خالص انتقال‌ها</CardDescription>
              <CardTitle className="text-xl">
                {formatRial(statement.transfersIn - statement.transfersOut)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card className="border-emerald-200 bg-emerald-50/50">
            <CardHeader className="pb-2">
              <CardDescription>جمع کارکرد ماه</CardDescription>
              <CardTitle className="text-xl text-emerald-800">
                {formatRial(statement.netTotal)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Link
                href="/dashboard/work"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                جزئیات کارکرد
              </Link>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>دسترسی کارکرد ندارید</CardTitle>
            <CardDescription>
              برای مشاهده کارکرد، دسترسی مربوطه را از مدیر بگیرید.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}
