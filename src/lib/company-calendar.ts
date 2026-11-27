const companyDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// The company works on Brasília time, so "today" and "this month" follow that calendar.
export function getCompanyToday() {
  return companyDateFormatter.format(new Date());
}

const companyHourFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Sao_Paulo",
  hour: "numeric",
  hourCycle: "h23",
});

const companyLongDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  weekday: "long",
  day: "numeric",
  month: "long",
});

export function getCompanyGreeting() {
  const hour = Number(companyHourFormatter.format(new Date()));
  if (hour < 12) {
    return "Bom dia";
  }
  return hour < 18 ? "Boa tarde" : "Boa noite";
}

export function formatCompanyToday() {
  return companyLongDateFormatter.format(new Date());
}

const companyMonthFormatter = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", month: "long" });

export function formatCompanyMonth() {
  return companyMonthFormatter.format(new Date());
}

// Brasília time has no daylight saving time, so the month always starts at midnight UTC-3.
export function getCompanyMonthStart() {
  return `${getCompanyToday().slice(0, 7)}-01T00:00:00-03:00`;
}

// Formats a "YYYY-MM-DD" day from the database as "DD/MM", without going through time zones.
export function formatDayAndMonth(isoDate: string) {
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}`;
}
