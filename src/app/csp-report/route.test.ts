import type { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/csp-report/route";

const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

function sendReport(body: string) {
  return POST(new Request("http://localhost:3000/csp-report", { method: "POST", body }) as NextRequest);
}

beforeEach(() => {
  warn.mockClear();
});

describe("POST /csp-report", () => {
  it("logs a report in the format Firefox sends", async () => {
    const report = {
      "csp-report": {
        "document-uri": "https://feedz.uchoa.com/",
        "effective-directive": "script-src-elem",
        "blocked-uri": "https://evil.example/x.js",
      },
    };

    expect((await sendReport(JSON.stringify(report))).status).toBe(204);
    expect(warn).toHaveBeenCalledWith(
      "Content-Security-Policy blocked",
      "https://evil.example/x.js",
      "on",
      "https://feedz.uchoa.com/",
      "by",
      "script-src-elem",
    );
  });

  it("logs only the Content-Security-Policy entries of a Reporting API list", async () => {
    const reports = [
      { type: "deprecation", body: { id: "unload" } },
      {
        type: "csp-violation",
        body: { documentURL: "https://feedz.uchoa.com/", effectiveDirective: "img-src", blockedURL: "https://x.example/a.png" },
      },
    ];

    expect((await sendReport(JSON.stringify(reports))).status).toBe(204);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "Content-Security-Policy blocked",
      "https://x.example/a.png",
      "on",
      "https://feedz.uchoa.com/",
      "by",
      "img-src",
    );
  });

  it.each(["{}", "null", "[]"])("accepts %s without logging anything", async (body) => {
    expect((await sendReport(body)).status).toBe(204);
    expect(warn).not.toHaveBeenCalled();
  });

  it("refuses a body that is not JSON", async () => {
    expect((await sendReport("not json")).status).toBe(400);
  });

  it("refuses a body bigger than any real report without reading it", async () => {
    expect((await sendReport(" ".repeat(16 * 1024 + 1))).status).toBe(413);
    expect(warn).not.toHaveBeenCalled();
  });
});
