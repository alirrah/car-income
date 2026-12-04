import { Suspense } from "react";
import { Permission } from "@prisma/client";
import {
  requirePermission,
  hasPermission,
} from "@/lib/permissions";
import {
  getCurrentJalaliMonth,
  formatJalaliMonthLabel,
  parseMonthKey,
  monthKey,
} from "@/lib/jalali";
import { prisma } from "@/lib/db";
import { getMonthlyStatement } from "@/lib/statement-service";
import { StatementView } from "@/components/work/statement-view";
import { PrintButton } from "@/components/work/print-button";
import { UserMonthFilters } from "@/components/work/user-month-filters";

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; userId?: string }>;
}) {
  const session = await requirePermission(Permission.VIEW_OWN_WORK);
  const params = await searchParams;
  const current = getCurrentJalaliMonth();
  const selected = params.month ? parseMonthKey(params.month) : current;

  const canViewAll = hasPermission(
    session.user.permissions,
    Permission.VIEW_ALL_WORK,
  );

  const targetUserId =
    canViewAll && params.userId ? params.userId : session.user.id;

  const [users, targetUser] = await Promise.all([
    canViewAll
      ? prisma.user.findMany({
          where: { isActive: true },
          orderBy: { name: "asc" },
          select: { id: true, name: true },
        })
      : Promise.resolve([]),
    prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, name: true },
    }),
  ]);

  if (!targetUser) {
    return <p>کاربر یافت نشد.</p>;
  }

  const statement = await getMonthlyStatement(
    targetUserId,
    selected.year,
    selected.month,
  );
  const monthLabel = formatJalaliMonthLabel(selected.year, selected.month);
  const printHref = `/print/work/${targetUserId}/${monthKey(selected.year, selected.month)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">کارکرد ماهانه</h1>
          <p className="text-muted-foreground">جزئیات سهم راننده و مالک</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Suspense fallback={null}>
            <UserMonthFilters
              year={selected.year}
              month={selected.month}
              users={users}
              selectedUserId={targetUserId}
              showUserSelect={canViewAll}
            />
          </Suspense>
          <PrintButton href={printHref} />
        </div>
      </div>

      <StatementView
        statement={statement}
        userName={targetUser.name}
        monthLabel={monthLabel}
      />
    </div>
  );
}
