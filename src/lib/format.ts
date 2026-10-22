// Display formatters. Fixed time zone so server and client render the same text.

const TIME_ZONE = "Africa/Addis_Ababa";

const quintals = new Intl.NumberFormat("en-ET", { maximumFractionDigits: 2 });
const birr = new Intl.NumberFormat("en-ET", { maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});
const dateTime = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TIME_ZONE,
});

/** 1250 → "1,250 q" */
export function formatQ(value: number) {
  return `${quintals.format(value)} q`;
}

/** 240000 → "ETB 240,000" */
export function formatETB(value: number) {
  return `ETB ${birr.format(value)}`;
}

/** 4820000 → "4.82M" */
export function formatCompactETB(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return birr.format(value);
}

export function formatNumber(value: number) {
  return quintals.format(value);
}

/** ISO string → "10 Oct 2026" */
export function formatDate(iso: string) {
  return date.format(new Date(iso));
}

/** ISO string → "10 Oct, 14:05" */
export function formatDateTime(iso: string) {
  return dateTime.format(new Date(iso));
}
