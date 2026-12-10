import { describe, expect, it } from "vitest";
import { describeHrAction, type HrAuditEntry } from "./hr-audit-log";

function auditEntry(action: string, details: HrAuditEntry["details"] = {}, targetName: string | null = "Bruno Lima") {
  return {
    id: 1,
    action,
    created_at: "2026-12-10T12:00:00Z",
    post_id: null,
    details,
    actor: { full_name: "Ana Souza" },
    target: targetName ? { full_name: targetName } : null,
  };
}

describe("describeHrAction", () => {
  it("names who was added to or removed from HR", () => {
    expect(describeHrAction(auditEntry("profile_updated", { changes: { role: { from: "member", to: "admin" } } }))).toBe(
      "colocou Bruno Lima no RH",
    );
    expect(describeHrAction(auditEntry("profile_updated", { changes: { role: { from: "admin", to: "member" } } }))).toBe(
      "tirou Bruno Lima do RH",
    );
  });

  it("lists every profile field that changed", () => {
    const changes = {
      job_title: { from: null, to: "Engenheiro" },
      department: { from: null, to: "engineering" },
      role: { from: "member", to: "admin" },
    };
    expect(describeHrAction(auditEntry("profile_updated", { changes }))).toBe(
      "colocou Bruno Lima no RH e editou o cargo e o setor",
    );
    expect(describeHrAction(auditEntry("profile_updated", { changes: { hire_date: { from: null, to: "2020-01-01" } } }))).toBe(
      "editou a data de admissão de Bruno Lima",
    );
  });

  it("says what kind of post was deleted", () => {
    expect(describeHrAction(auditEntry("post_deleted", { kind: "praise" }))).toBe("apagou um elogio de Bruno Lima");
  });

  it("falls back to the invited e-mail, or to a deleted account, when the person is gone", () => {
    expect(describeHrAction(auditEntry("person_invited", { email: "bruno@uchoa.local" }, null))).toBe(
      "convidou bruno@uchoa.local",
    );
    expect(describeHrAction(auditEntry("access_removed", {}, null))).toBe("tirou o acesso de uma conta que já foi apagada");
  });

  it("counts the people reminded of an announcement", () => {
    expect(describeHrAction(auditEntry("announcement_reminded", { reminded_count: 1 }, null))).toBe(
      "lembrou 1 pessoa de ler um comunicado",
    );
    expect(describeHrAction(auditEntry("announcement_reminded", { reminded_count: 12 }, null))).toBe(
      "lembrou 12 pessoas de ler um comunicado",
    );
  });
});
