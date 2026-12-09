import type { NextRequest } from "next/server";

// A real report is well under this; anything bigger is not a browser report and isn't worth logging.
const MAXIMUM_REPORT_SIZE_IN_BYTES = 16 * 1024;

type LegacyViolationReport = {
  "csp-report"?: { "document-uri"?: string; "effective-directive"?: string; "blocked-uri"?: string };
};

type ReportingApiReport = {
  type?: string;
  body?: { documentURL?: string; effectiveDirective?: string; blockedURL?: string };
};

type Violation = { page?: string; directive?: string; blocked?: string };

// Firefox still sends the old report-uri format; Chrome and Safari send a list in the Reporting API format.
function readViolations(report: unknown): Violation[] {
  if (Array.isArray(report)) {
    return (report as ReportingApiReport[])
      .filter((entry) => entry.type === "csp-violation")
      .map(({ body }) => ({ page: body?.documentURL, directive: body?.effectiveDirective, blocked: body?.blockedURL }));
  }

  const legacyReport = (report as LegacyViolationReport | null)?.["csp-report"];
  if (!legacyReport) {
    return [];
  }

  return [
    {
      page: legacyReport["document-uri"],
      directive: legacyReport["effective-directive"],
      blocked: legacyReport["blocked-uri"],
    },
  ];
}

// Browsers post here when the Content-Security-Policy blocks something, so a blocked attack or a policy that breaks
// a page shows up in the Worker logs instead of going unnoticed.
export async function POST(request: NextRequest) {
  const reportText = await request.text();
  if (reportText.length > MAXIMUM_REPORT_SIZE_IN_BYTES) {
    return new Response(null, { status: 413 });
  }

  let report: unknown;
  try {
    report = JSON.parse(reportText);
  } catch (error) {
    console.warn("Ignored a Content-Security-Policy report that is not JSON", error);
    return new Response(null, { status: 400 });
  }

  for (const violation of readViolations(report)) {
    console.warn("Content-Security-Policy blocked", violation.blocked, "on", violation.page, "by", violation.directive);
  }

  return new Response(null, { status: 204 });
}
