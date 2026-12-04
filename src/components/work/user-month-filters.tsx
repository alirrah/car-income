"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { formatJalaliMonthLabel, listRecentMonths, monthKey } from "@/lib/jalali";

export function UserMonthFilters({
  year,
  month,
  users,
  selectedUserId,
  showUserSelect,
}: {
  year: number;
  month: number;
  users: { id: string; name: string }[];
  selectedUserId: string;
  showUserSelect: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const months = listRecentMonths(36);

  function update(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(next).forEach(([k, v]) => params.set(k, v));
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        className="flex h-9 rounded-md border border-input bg-background px-3 text-sm"
        value={monthKey(year, month)}
        onChange={(e) => update({ month: e.target.value })}
      >
        {months.map((m) => (
          <option key={monthKey(m.year, m.month)} value={monthKey(m.year, m.month)}>
            {formatJalaliMonthLabel(m.year, m.month)}
          </option>
        ))}
      </select>
      {showUserSelect && (
        <select
          className="flex h-9 rounded-md border border-input bg-background px-3 text-sm"
          value={selectedUserId}
          onChange={(e) => update({ userId: e.target.value })}
        >
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
