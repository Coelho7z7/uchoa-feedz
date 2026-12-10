import Link from "next/link";
import { RelativeTime } from "@/components/relative-time";
import { describeHrAction, type HrAuditEntry } from "@/lib/hr-audit-log";

const ACTIONS_WITH_A_LIVE_POST = new Set(["post_pinned", "post_unpinned", "comment_deleted", "announcement_reminded"]);

type HrAuditLogSectionProps = {
  entries: HrAuditEntry[];
};

export function HrAuditLogSection({ entries }: HrAuditLogSectionProps) {
  return (
    <section aria-labelledby="audit-log-title" className="space-y-4">
      <div>
        <h2 id="audit-log-title" className="text-lg font-semibold tracking-tight">
          Registro de ações do RH
        </h2>
        <p className="text-sm text-muted-foreground">
          Quem mudou papéis, acessos e perfis ou apagou algo de um colega. Ninguém consegue editar nem apagar este registro.
        </p>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-2xl bg-background p-6 text-center text-sm text-muted-foreground ring-1 ring-border">
          Nenhuma ação registrada ainda.
        </p>
      ) : (
        <ol className="divide-y rounded-2xl bg-background shadow-xs ring-1 ring-border">
          {entries.map((entry) => (
            <li key={entry.id} className="space-y-1 p-4 text-sm break-words">
              <p>
                <span className="font-medium">{entry.actor?.full_name ?? "Uma conta que já foi apagada"}</span>{" "}
                {describeHrAction(entry)}
              </p>
              {entry.details.excerpt && (
                <blockquote className="line-clamp-2 border-l-2 pl-3 text-muted-foreground">{entry.details.excerpt}</blockquote>
              )}
              <p className="text-xs text-muted-foreground">
                <RelativeTime isoDate={entry.created_at} />
                {entry.post_id && ACTIONS_WITH_A_LIVE_POST.has(entry.action) && (
                  <>
                    {" · "}
                    <Link href={`/posts/${entry.post_id}`} className="underline-offset-4 hover:underline">
                      Ver publicação
                    </Link>
                  </>
                )}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
