import Link from "next/link";
import { UserAvatar } from "@/components/user-avatar";
import type { FeedAuthor } from "@/lib/feed";

type DepartmentMembersProps = {
  members: FeedAuthor[];
  viewerId: string;
};

export function DepartmentMembers({ members, viewerId }: DepartmentMembersProps) {
  return (
    <section
      aria-labelledby="department-members-title"
      className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5 sm:p-5"
    >
      <h2 id="department-members-title" className="font-semibold">
        Quem faz parte
      </h2>
      {members.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Ninguém neste setor ainda. O RH define o setor de cada pessoa no Painel do RH.
        </p>
      ) : (
        <ul className="mt-3 space-y-1">
          {members.map((member) => (
            <li key={member.id}>
              <Link
                href={`/people/${member.id}`}
                className="flex items-center gap-3 rounded-xl p-2 transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <UserAvatar fullName={member.full_name} avatarUrl={member.avatar_url} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{member.full_name}</p>
                  <p className="truncate text-xs text-muted-foreground">{member.job_title ?? "Cargo não informado"}</p>
                </div>
                {member.id === viewerId && (
                  <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    Você
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
