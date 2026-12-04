import {
  format as formatJalali,
  getYear,
  getMonth,
  getDate,
  startOfMonth,
  endOfMonth,
} from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";

export type JalaliMonth = {
  year: number;
  month: number; // 1-12
};

const MONTH_NAMES = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export function getJalaliParts(date: Date = new Date()): {
  year: number;
  month: number;
  day: number;
} {
  return {
    year: getYear(date),
    month: getMonth(date) + 1,
    day: getDate(date),
  };
}

export function getCurrentJalaliMonth(): JalaliMonth {
  const { year, month } = getJalaliParts();
  return { year, month };
}

export function formatJalaliDate(date: Date, pattern = "yyyy/MM/dd"): string {
  return formatJalali(date, pattern, { locale: faIR });
}

export function formatJalaliMonthLabel(year: number, month: number): string {
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

export function monthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function parseMonthKey(key: string): JalaliMonth {
  const [year, month] = key.split("-").map(Number);
  return { year: year!, month: month! };
}

export function getMonthBounds(year: number, month: number): {
  start: Date;
  end: Date;
} {
  // Create a date roughly in the middle of the Jalali month by formatting
  // Use a Gregorian approx then adjust via startOfMonth/endOfMonth from date-fns-jalali
  const approx = jalaliToApproxDate(year, month, 15);
  return {
    start: startOfMonth(approx),
    end: endOfMonth(approx),
  };
}

/** Approximate Gregorian Date for a Jalali Y/M/D (good enough for date-fns-jalali helpers). */
export function jalaliToApproxDate(year: number, month: number, day: number): Date {
  // Use known conversion via constructing from formatted string isn't available.
  // date-fns-jalali works on Date objects interpreting them as Jalali when using its getters/formatters.
  // A practical approach: start from a known epoch and iterate, but that's heavy.
  // Instead use the formula approximation (Persian calendar algorithm).
  const jdn = jalaliToJdn(year, month, day);
  return jdnToDate(jdn);
}

function jalaliToJdn(jy: number, jm: number, jd: number): number {
  const epbase = jy - (jy >= 0 ? 474 : 473);
  const epyear = 474 + (epbase % 2820);
  return (
    jd +
    (jm <= 7 ? (jm - 1) * 31 : (jm - 1) * 30 + 6) +
    Math.floor((epyear * 682 - 110) / 2816) +
    (epyear - 1) * 365 +
    Math.floor(epbase / 2820) * 1029983 +
    1948320
  );
}

function jdnToDate(jdn: number): Date {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}

export function listRecentMonths(count = 24): JalaliMonth[] {
  const current = getCurrentJalaliMonth();
  const result: JalaliMonth[] = [];
  let y = current.year;
  let m = current.month;
  for (let i = 0; i < count; i++) {
    result.push({ year: y, month: m });
    m -= 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
  }
  return result;
}

export { MONTH_NAMES };
