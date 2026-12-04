import { prisma } from "@/lib/db";
import {
  buildPersonStatement,
  resolveOwnershipsForMonth,
  type CalcExpense,
  type CalcLoad,
  type CalcTransfer,
  type PersonStatement,
} from "@/lib/calc/statement";

function toNum(value: { toString(): string } | number | bigint): number {
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "number") return value;
  return Number(value.toString());
}

export async function getMonthlyStatement(
  userId: string,
  jYear: number,
  jMonth: number,
): Promise<PersonStatement & { vehicleNames: Record<string, string> }> {
  const [loads, expenses, ownershipRows, transfers, vehicles] =
    await Promise.all([
      prisma.load.findMany({ where: { jYear, jMonth } }),
      prisma.vehicleExpense.findMany({ where: { jYear, jMonth } }),
      prisma.vehicleOwnership.findMany(),
      prisma.transfer.findMany({ where: { jYear, jMonth } }),
      prisma.vehicle.findMany({ where: { isActive: true } }),
    ]);

  const calcLoads: CalcLoad[] = loads.map((l) => ({
    id: l.id,
    vehicleId: l.vehicleId,
    driverId: l.driverId,
    weight: toNum(l.weight),
    rate: toNum(l.rate),
    tip: toNum(l.tip),
    waybillCost: toNum(l.waybillCost),
    driverPercent: toNum(l.driverPercent),
  }));

  const calcExpenses: CalcExpense[] = expenses.map((e) => ({
    id: e.id,
    vehicleId: e.vehicleId,
    paidById: e.paidById,
    amount: toNum(e.amount),
  }));

  const ownerships = resolveOwnershipsForMonth(
    ownershipRows.map((o) => ({
      vehicleId: o.vehicleId,
      userId: o.userId,
      sharePercent: toNum(o.sharePercent),
      effectiveFromYear: o.effectiveFromYear,
      effectiveFromMonth: o.effectiveFromMonth,
    })),
    jYear,
    jMonth,
  );

  const calcTransfers: CalcTransfer[] = transfers.map((t) => ({
    id: t.id,
    fromUserId: t.fromUserId,
    toUserId: t.toUserId,
    amount: toNum(t.amount),
  }));

  const vehicleIds = [...new Set(vehicles.map((v) => v.id))];
  const statement = buildPersonStatement({
    userId,
    loads: calcLoads,
    expenses: calcExpenses,
    ownerships,
    transfers: calcTransfers,
    vehicleIds,
  });

  const vehicleNames = Object.fromEntries(
    vehicles.map((v) => [v.id, `${v.name} (${v.plateNumber})`]),
  );

  return { ...statement, vehicleNames };
}
