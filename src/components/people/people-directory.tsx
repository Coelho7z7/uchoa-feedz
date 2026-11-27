"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DepartmentBadge } from "@/components/department-badge";
import { IconInput } from "@/components/icon-input";
import { UserAvatar } from "@/components/user-avatar";
import type { FeedAuthor } from "@/lib/feed";

function normalizeForSearch(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

type PeopleDirectoryProps = {
  people: FeedAuthor[];
  currentUserId: string;
};

export function PeopleDirectory({ people, currentUserId }: PeopleDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const normalizedQuery = normalizeForSearch(searchQuery.trim());
  const visiblePeople = normalizedQuery
    ? people.filter((person) =>
        normalizeForSearch(`${person.full_name} ${person.job_title ?? ""}`).includes(normalizedQuery),
      )
    : people;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="sm:w-80">
          <IconInput
            icon={Search}
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Buscar por nome ou cargo"
            aria-label="Buscar por nome ou cargo"
          />
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {visiblePeople.length === 1 ? "1 pessoa" : `${visiblePeople.length} pessoas`}
        </p>
      </div>

      {visiblePeople.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/10 px-6 py-14 text-center">
          <p className="font-semibold">Ninguém encontrado</p>
          <p className="mt-1 text-sm text-muted-foreground">Confira a grafia ou busque pelo cargo.</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePeople.map((person) => (
            <li key={person.id}>
              <Link
                href={`/people/${person.id}`}
                className="flex items-center gap-3 rounded-2xl bg-background p-4 shadow-xs ring-1 ring-black/5 transition-shadow duration-150 outline-none hover:ring-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <UserAvatar fullName={person.full_name} avatarUrl={person.avatar_url} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 items-center gap-1.5 font-medium">
                    <span className="truncate">{person.full_name}</span>
                    <DepartmentBadge department={person.department} />
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{person.job_title ?? "Cargo não informado"}</p>
                </div>
                {person.id === currentUserId && (
                  <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    Você
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
