const relativeTimeFormatter = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });

const fullDateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeStyle: "short" });

const TIME_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 60 * 60 * 24 * 365],
  ["month", 60 * 60 * 24 * 30],
  ["week", 60 * 60 * 24 * 7],
  ["day", 60 * 60 * 24],
  ["hour", 60 * 60],
  ["minute", 60],
];

export function formatRelativeTime(isoDate: string) {
  const secondsAgo = Math.round((Date.now() - new Date(isoDate).getTime()) / 1000);
  const matchingUnit = TIME_UNITS.find(([, unitSeconds]) => secondsAgo >= unitSeconds);

  if (!matchingUnit) {
    return "agora";
  }

  const [unit, unitSeconds] = matchingUnit;
  return relativeTimeFormatter.format(-Math.floor(secondsAgo / unitSeconds), unit);
}

export function formatFullDate(isoDate: string) {
  return fullDateFormatter.format(new Date(isoDate));
}
