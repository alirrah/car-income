/**
 * Pure monthly statement calculation (no DB).
 *
 * Load formulas (confirmed):
 *   gross = weight * rate + tip
 *   driverShare = gross * (driverPercent / 100)
 *   loadNet = gross - driverShare - waybillCost
 *
 * Vehicle pool for month:
 *   pool = sum(loadNet) - sum(vehicleExpenses)
 *
 * Owner share for a vehicle:
 *   ownerShare = pool * (sharePercent / 100) + expensesPaidByOwner
 *   (expensesPaidByOwner is reimbursed in full; other owners effectively
 *    repay their share via the pool reduction)
 *
 * Person total:
 *   driverShares + ownerShares + incomingTransfers - outgoingTransfers
 */

export type CalcLoad = {
  id: string;
  vehicleId: string;
  driverId: string;
  weight: number;
  rate: number; // rial
  tip: number;
  waybillCost: number;
  driverPercent: number;
};

export type CalcExpense = {
  id: string;
  vehicleId: string;
  paidById: string | null;
  amount: number;
};

export type CalcOwnership = {
  vehicleId: string;
  userId: string;
  sharePercent: number;
};

export type CalcTransfer = {
  id: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
};

export type LoadBreakdown = {
  loadId: string;
  vehicleId: string;
  gross: number;
  driverShare: number;
  loadNet: number;
};

export type VehicleOwnerBreakdown = {
  vehicleId: string;
  pool: number;
  sharePercent: number;
  ownershipShare: number;
  expensesPaid: number;
  total: number;
};

export type PersonStatement = {
  userId: string;
  driverLoads: LoadBreakdown[];
  driverTotal: number;
  ownership: VehicleOwnerBreakdown[];
  ownershipTotal: number;
  transfersIn: number;
  transfersOut: number;
  netTotal: number;
};

export function calcLoad(load: CalcLoad): LoadBreakdown {
  const gross = load.weight * load.rate + load.tip;
  const driverShare = (gross * load.driverPercent) / 100;
  const loadNet = gross - driverShare - load.waybillCost;
  return {
    loadId: load.id,
    vehicleId: load.vehicleId,
    gross,
    driverShare,
    loadNet,
  };
}

export function calcVehiclePool(
  loads: CalcLoad[],
  expenses: CalcExpense[],
  vehicleId: string,
): { pool: number; loadNets: LoadBreakdown[]; expenseTotal: number } {
  const vehicleLoads = loads.filter((l) => l.vehicleId === vehicleId);
  const loadNets = vehicleLoads.map(calcLoad);
  const expenseTotal = expenses
    .filter((e) => e.vehicleId === vehicleId)
    .reduce((sum, e) => sum + e.amount, 0);
  const pool = loadNets.reduce((sum, l) => sum + l.loadNet, 0) - expenseTotal;
  return { pool, loadNets, expenseTotal };
}

export function getOwnershipForMonth(
  ownerships: CalcOwnership[],
  vehicleId: string,
): CalcOwnership[] {
  return ownerships.filter((o) => o.vehicleId === vehicleId);
}

export function buildPersonStatement(params: {
  userId: string;
  loads: CalcLoad[];
  expenses: CalcExpense[];
  ownerships: CalcOwnership[];
  transfers: CalcTransfer[];
  vehicleIds: string[];
}): PersonStatement {
  const { userId, loads, expenses, ownerships, transfers, vehicleIds } = params;

  const driverLoads = loads.filter((l) => l.driverId === userId).map(calcLoad);
  const driverTotal = driverLoads.reduce((s, l) => s + l.driverShare, 0);

  const ownership: VehicleOwnerBreakdown[] = [];
  for (const vehicleId of vehicleIds) {
    const share = ownerships.find(
      (o) => o.vehicleId === vehicleId && o.userId === userId,
    );
    if (!share || share.sharePercent <= 0) continue;

    const { pool } = calcVehiclePool(loads, expenses, vehicleId);
    const expensesPaid = expenses
      .filter((e) => e.vehicleId === vehicleId && e.paidById === userId)
      .reduce((s, e) => s + e.amount, 0);
    const ownershipShare = (pool * share.sharePercent) / 100;
    ownership.push({
      vehicleId,
      pool,
      sharePercent: share.sharePercent,
      ownershipShare,
      expensesPaid,
      total: ownershipShare + expensesPaid,
    });
  }
  const ownershipTotal = ownership.reduce((s, o) => s + o.total, 0);

  const transfersIn = transfers
    .filter((t) => t.toUserId === userId)
    .reduce((s, t) => s + t.amount, 0);
  const transfersOut = transfers
    .filter((t) => t.fromUserId === userId)
    .reduce((s, t) => s + t.amount, 0);

  return {
    userId,
    driverLoads,
    driverTotal,
    ownership,
    ownershipTotal,
    transfersIn,
    transfersOut,
    netTotal: driverTotal + ownershipTotal + transfersIn - transfersOut,
  };
}

/** Resolve ownership rows effective for a given Jalali year/month. */
export type OwnershipHistoryRow = {
  vehicleId: string;
  userId: string;
  sharePercent: number;
  effectiveFromYear: number;
  effectiveFromMonth: number;
};

export function resolveOwnershipsForMonth(
  rows: OwnershipHistoryRow[],
  year: number,
  month: number,
): CalcOwnership[] {
  const target = year * 100 + month;
  const byVehicleUser = new Map<string, OwnershipHistoryRow>();

  for (const row of rows) {
    const from = row.effectiveFromYear * 100 + row.effectiveFromMonth;
    if (from > target) continue;
    const key = `${row.vehicleId}:${row.userId}`;
    const existing = byVehicleUser.get(key);
    if (!existing) {
      byVehicleUser.set(key, row);
      continue;
    }
    const existingFrom =
      existing.effectiveFromYear * 100 + existing.effectiveFromMonth;
    if (from >= existingFrom) {
      byVehicleUser.set(key, row);
    }
  }

  // Also need: for each vehicle, only users with the latest ownership "snapshot"
  // The plan says: for each month, the latest record that is before or in that month is used.
  // Multiple users can have ownerships with different effective dates. We take per (vehicle, user)
  // the latest effective row <= month. Zero-share rows can remove a user.
  return [...byVehicleUser.values()]
    .filter((r) => r.sharePercent > 0)
    .map((r) => ({
      vehicleId: r.vehicleId,
      userId: r.userId,
      sharePercent: Number(r.sharePercent),
    }));
}
