"use client";

import { useMemo, useState } from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { Input } from "@/components/ui/input";

type Props = {
  name: string;
  defaultValue?: string; // ISO date string
  required?: boolean;
};

export function JalaliDateInput({ name, defaultValue, required }: Props) {
  const initial = useMemo(() => {
    if (!defaultValue) return new DateObject({ calendar: persian, locale: persian_fa });
    return new DateObject({
      date: new Date(defaultValue),
      calendar: persian,
      locale: persian_fa,
    });
  }, [defaultValue]);

  const [value, setValue] = useState<DateObject | null>(initial);
  const iso = value
    ? value.toDate().toISOString()
    : "";

  return (
    <div className="space-y-1">
      <DatePicker
        value={value}
        onChange={(d) => {
          if (d instanceof DateObject) setValue(d);
          else if (Array.isArray(d) && d[0]) setValue(d[0]);
          else setValue(null);
        }}
        calendar={persian}
        locale={persian_fa}
        calendarPosition="bottom-right"
        inputClass="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
        containerClassName="w-full"
        format="YYYY/MM/DD"
      />
      <input type="hidden" name={name} value={iso} required={required} />
    </div>
  );
}

/** Fallback native date if picker fails to load in some environments */
export function NativeDateInput({ name, defaultValue, required }: Props) {
  const dateOnly = defaultValue
    ? new Date(defaultValue).toISOString().slice(0, 10)
    : undefined;
  return (
    <Input type="date" name={name} defaultValue={dateOnly} required={required} />
  );
}
