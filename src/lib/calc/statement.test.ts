import { describe, expect, it } from "vitest";
import {
  buildPersonStatement,
  calcLoad,
  calcVehiclePool,
  resolveOwnershipsForMonth,
} from "./statement";

describe("calcLoad", () => {
  it("matches confirmed example: weight*rate=100, tip=10, waybill=5, 16%", () => {
    // weight=1, rate=100 => weight*rate=100; tip=10; waybill=5
    const result = calcLoad({
      id: "l1",
      vehicleId: "v1",
      driverId: "d1",
      weight: 1,
      rate: 100,
      tip: 10,
      waybillCost: 5,
      driverPercent: 16,
    });

    expect(result.gross).toBe(110);
    expect(result.driverShare).toBeCloseTo(17.6, 6);
    expect(result.loadNet).toBeCloseTo(87.4, 6);
  });
});

describe("owner share formula f1", () => {
  it("pool = sum loadNet - expenses; owner gets pool*share + expenses paid", () => {
    const loads = [
      {
        id: "l1",
        vehicleId: "v1",
        driverId: "d1",
        weight: 1,
        rate: 100,
        tip: 10,
        waybillCost: 5,
        driverPercent: 16,
      },
    ];
    const expenses = [
      { id: "e1", vehicleId: "v1", paidById: "o1", amount: 10 },
    ];

    const { pool } = calcVehiclePool(loads, expenses, "v1");
    // 87.4 - 10 = 77.4
    expect(pool).toBeCloseTo(77.4, 6);

    const statement = buildPersonStatement({
      userId: "o1",
      loads,
      expenses,
      ownerships: [{ vehicleId: "v1", userId: "o1", sharePercent: 50 }],
      transfers: [],
      vehicleIds: ["v1"],
    });

    // ownershipShare = 77.4 * 0.5 = 38.7; + expensesPaid 10 = 48.7
    expect(statement.ownershipTotal).toBeCloseTo(48.7, 6);
    expect(statement.netTotal).toBeCloseTo(48.7, 6);
  });

  it("driver who is also owner gets both shares", () => {
    const loads = [
      {
        id: "l1",
        vehicleId: "v1",
        driverId: "u1",
        weight: 1,
        rate: 100,
        tip: 10,
        waybillCost: 5,
        driverPercent: 16,
      },
    ];

    const statement = buildPersonStatement({
      userId: "u1",
      loads,
      expenses: [],
      ownerships: [{ vehicleId: "v1", userId: "u1", sharePercent: 100 }],
      transfers: [],
      vehicleIds: ["v1"],
    });

    expect(statement.driverTotal).toBeCloseTo(17.6, 6);
    expect(statement.ownershipTotal).toBeCloseTo(87.4, 6);
    expect(statement.netTotal).toBeCloseTo(105, 6);
  });

  it("transfers adjust net total", () => {
    const statement = buildPersonStatement({
      userId: "u1",
      loads: [],
      expenses: [],
      ownerships: [],
      transfers: [
        { id: "t1", fromUserId: "u1", toUserId: "u2", amount: 20 },
        { id: "t2", fromUserId: "u3", toUserId: "u1", amount: 5 },
      ],
      vehicleIds: [],
    });

    expect(statement.transfersOut).toBe(20);
    expect(statement.transfersIn).toBe(5);
    expect(statement.netTotal).toBe(-15);
  });
});

describe("resolveOwnershipsForMonth", () => {
  it("uses latest effective ownership on or before month", () => {
    const rows = [
      {
        vehicleId: "v1",
        userId: "a",
        sharePercent: 60,
        effectiveFromYear: 1403,
        effectiveFromMonth: 1,
      },
      {
        vehicleId: "v1",
        userId: "b",
        sharePercent: 40,
        effectiveFromYear: 1403,
        effectiveFromMonth: 1,
      },
      {
        vehicleId: "v1",
        userId: "a",
        sharePercent: 50,
        effectiveFromYear: 1404,
        effectiveFromMonth: 1,
      },
      {
        vehicleId: "v1",
        userId: "b",
        sharePercent: 50,
        effectiveFromYear: 1404,
        effectiveFromMonth: 1,
      },
    ];

    const before = resolveOwnershipsForMonth(rows, 1403, 6);
    expect(before.find((o) => o.userId === "a")?.sharePercent).toBe(60);

    const after = resolveOwnershipsForMonth(rows, 1404, 2);
    expect(after.find((o) => o.userId === "a")?.sharePercent).toBe(50);
  });
});
