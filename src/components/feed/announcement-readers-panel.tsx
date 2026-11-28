import type { ReactNode } from "react";
import { RemindReadersButton } from "@/components/feed/remind-readers-button";
import { RelativeTime } from "@/components/relative-time";
import { UserAvatar } from "@/components/user-avatar";
import type { AnnouncementReaders } from "@/lib/announcement-reads";

type AnnouncementReadersPanelProps = {
  postId: string;
  readers: AnnouncementReaders;
};

export function AnnouncementReadersPanel({ postId, readers }: AnnouncementReadersPanelProps) {
  const { confirmed, pending } = readers;
  const expectedCount = confirmed.length + pending.length;

  return (
    <section
      id="leituras"
      aria-labelledby="readers-title"
      className="scroll-mt-24 space-y-4 rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="readers-title" className="font-semibold">
            Confirmações de leitura
          </h2>
          <p className="text-sm text-muted-foreground tabular-nums">
            {confirmed.length} de {expectedCount} pessoas confirmaram. Só o RH vê esta lista.
          </p>
        </div>
        <RemindReadersButton postId={postId} pendingCount={pending.length} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ReaderList title={`Faltam (${pending.length})`} emptyMessage="Todo mundo já confirmou.">
          {pending.map((teamMember) => (
            <ReaderItem key={teamMember.id} fullName={teamMember.full_name} avatarUrl={teamMember.avatar_url} />
          ))}
        </ReaderList>
        <ReaderList title={`Confirmaram (${confirmed.length})`} emptyMessage="Ninguém confirmou ainda.">
          {confirmed.map(({ teamMember, confirmedAt }) => (
            <ReaderItem
              key={teamMember.id}
              fullName={teamMember.full_name}
              avatarUrl={teamMember.avatar_url}
              confirmedAt={confirmedAt}
            />
          ))}
        </ReaderList>
      </div>
    </section>
  );
}

type ReaderListProps = {
  title: string;
  emptyMessage: string;
  children: ReactNode[];
};

function ReaderList({ title, emptyMessage, children }: ReaderListProps) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium text-muted-foreground">{title}</h3>
      {children.length === 0 ? (
        <p className="rounded-xl border border-dashed border-foreground/10 px-4 py-6 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      ) : (
        <ul className="max-h-80 space-y-1 overflow-y-auto">{children}</ul>
      )}
    </div>
  );
}

type ReaderItemProps = {
  fullName: string;
  avatarUrl: string | null;
  confirmedAt?: string;
};

function ReaderItem({ fullName, avatarUrl, confirmedAt }: ReaderItemProps) {
  return (
    <li className="flex items-center gap-2.5 rounded-lg px-1 py-1.5 text-sm">
      <UserAvatar fullName={fullName} avatarUrl={avatarUrl} size="sm" />
      <span className="min-w-0 flex-1 truncate">{fullName}</span>
      {confirmedAt && (
        <span className="shrink-0 text-xs text-muted-foreground">
          <RelativeTime isoDate={confirmedAt} />
        </span>
      )}
    </li>
  );
}
