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
