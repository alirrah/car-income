"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { formatJalaliMonthLabel, listRecentMonths, monthKey } from "@/lib/jalali";

export function MonthPicker({
  year,
  month,
}: {
  year: number;
  month: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const months = listRecentMonths(36);

  return (
    <select
      className="flex h-9 rounded-md border border-input bg-background px-3 text-sm"
      value={monthKey(year, month)}
      onChange={(e) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("month", e.target.value);
        router.push(`${pathname}?${params.toString()}`);
      }}
    >
      {months.map((m) => (
        <option key={monthKey(m.year, m.month)} value={monthKey(m.year, m.month)}>
          {formatJalaliMonthLabel(m.year, m.month)}
        </option>
      ))}
    </select>
  );
}
