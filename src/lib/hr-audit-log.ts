import { createClient } from "@/lib/supabase/server";

// The panel shows the latest actions; older ones stay in the database for whoever needs to dig.
const SHOWN_ENTRY_COUNT = 100;

type FieldChange = { from: unknown; to: unknown };

export type HrAuditEntry = {
  id: number;
  action: string;
  created_at: string;
  post_id: string | null;
  details: { email?: string; kind?: string; excerpt?: string; reminded_count?: number; changes?: Record<string, FieldChange> };
  actor: { full_name: string } | null;
  target: { full_name: string } | null;
};

const PROFILE_FIELD_LABELS: Record<string, string> = {
  full_name: "o nome",
  job_title: "o cargo",
  department: "o setor",
  birth_date: "o aniversário",
  hire_date: "a data de admissão",
};

const POST_KIND_LABELS: Record<string, string> = {
  post: "uma publicação",
  praise: "um elogio",
  announcement: "um comunicado",
  poll: "uma enquete",
};

const listFormatter = new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" });

function describeProfileUpdate(targetName: string, changes: Record<string, FieldChange>) {
  const sentences: string[] = [];

  if (changes.role) {
    sentences.push(changes.role.to === "admin" ? `colocou ${targetName} no RH` : `tirou ${targetName} do RH`);
  }

  const changedFields = Object.keys(changes).flatMap((field) => PROFILE_FIELD_LABELS[field] ?? []);
  if (changedFields.length > 0) {
    const whose = sentences.length > 0 ? "" : ` de ${targetName}`;
    sentences.push(`editou ${listFormatter.format(changedFields)}${whose}`);
  }

  return sentences.join(" e ");
}

// What the HR person did, written to follow their name: "Ana tirou o acesso de Bruno".
export function describeHrAction(entry: HrAuditEntry) {
  const targetName = entry.target?.full_name ?? entry.details.email ?? "uma conta que já foi apagada";

  switch (entry.action) {
    case "person_invited":
      return `convidou ${targetName}`;
    case "profile_updated":
      return describeProfileUpdate(targetName, entry.details.changes ?? {});
    case "access_removed":
      return `tirou o acesso de ${targetName}`;
    case "access_restored":
      return `devolveu o acesso de ${targetName}`;
    case "post_deleted":
      return `apagou ${POST_KIND_LABELS[entry.details.kind ?? ""] ?? "uma publicação"} de ${targetName}`;
    case "comment_deleted":
      return `apagou um comentário de ${targetName}`;
    case "post_pinned":
      return `fixou uma publicação de ${targetName}`;
    case "post_unpinned":
      return `desafixou uma publicação de ${targetName}`;
    case "announcement_reminded": {
      const remindedCount = entry.details.reminded_count ?? 0;
      return `lembrou ${remindedCount} ${remindedCount === 1 ? "pessoa" : "pessoas"} de ler um comunicado`;
    }
    default:
      return entry.action;
  }
}

export async function getHrAuditLog(): Promise<HrAuditEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("hr_audit_log")
    .select(
      "id, action, created_at, post_id, details, actor:profiles!hr_audit_log_actor_id_fkey(full_name), target:profiles!hr_audit_log_target_profile_id_fkey(full_name)",
    )
    .order("created_at", { ascending: false })
    .limit(SHOWN_ENTRY_COUNT);

  if (error) {
    throw new Error(`Failed to load the HR audit log: ${error.message}`);
  }

  return data as HrAuditEntry[];
}
