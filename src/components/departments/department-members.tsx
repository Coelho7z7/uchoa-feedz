import Link from "next/link";
import { UserAvatar } from "@/components/user-avatar";
import type { FeedAuthor } from "@/lib/feed";

type DepartmentMembersProps = {
  members: FeedAuthor[];
  viewerId: string;
};

export function DepartmentMembers({ members, viewerId }: DepartmentMembersProps) {
  return (
    <section aria-labelledby="department-members-title">
      <h2 id="department-members-title" className="border-b px-4 py-3 text-lg font-bold tracking-tight">
        Quem faz parte
      </h2>
      {members.length === 0 ? (
        <p className="border-b px-4 py-6 text-sm text-muted-foreground">
          Ninguém neste setor ainda. O RH define o setor de cada pessoa no Painel do RH.
        </p>
      ) : (
        <ul>
          {members.map((member) => (
            <li key={member.id}>
              <Link
                href={`/people/${member.id}`}
                prefetch={false}
                className="flex items-center gap-3 border-b px-4 py-3 transition-colors duration-150 outline-none hover:bg-foreground/3 focus-visible:bg-foreground/5"
              >
                <UserAvatar fullName={member.full_name} avatarUrl={member.avatar_url} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{member.full_name}</p>
                  <p className="truncate text-sm text-muted-foreground">{member.job_title ?? "Cargo não informado"}</p>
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
