import { notFound } from "next/navigation";
import { Permission } from "@prisma/client";
import {
  requireSession,
  hasPermission,
} from "@/lib/permissions";
import {
  formatJalaliMonthLabel,
  parseMonthKey,
} from "@/lib/jalali";
import { prisma } from "@/lib/db";
import { getMonthlyStatement } from "@/lib/statement-service";
import { StatementView } from "@/components/work/statement-view";
import { AutoPrint } from "@/components/work/auto-print";

export default async function PrintWorkPage({
  params,
}: {
  params: Promise<{ userId: string; month: string }>;
}) {
  const session = await requireSession();
  const { userId, month } = await params;
  const selected = parseMonthKey(month);

  const canViewOwn = hasPermission(
    session.user.permissions,
    Permission.VIEW_OWN_WORK,
  );
  const canViewAll = hasPermission(
    session.user.permissions,
    Permission.VIEW_ALL_WORK,
  );

  if (!canViewOwn) notFound();
  if (userId !== session.user.id && !canViewAll) notFound();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true },
  });
  if (!user) notFound();

  const statement = await getMonthlyStatement(
    userId,
    selected.year,
    selected.month,
  );

  return (
    <div className="mx-auto max-w-4xl bg-white p-6 print:p-0">
      <AutoPrint />
      <StatementView
        statement={statement}
        userName={user.name}
        monthLabel={formatJalaliMonthLabel(selected.year, selected.month)}
        printMode
      />
      <style>{`
        @media print {
          body { background: white !important; }
          aside, header, button { display: none !important; }
        }
      `}</style>
    </div>
  );
}
