"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DEPARTMENT_STYLES, DepartmentBadge } from "@/components/department-badge";
import { IconInput } from "@/components/icon-input";
import { UserAvatar } from "@/components/user-avatar";
import { DEPARTMENTS, getDepartmentHref, getDepartmentLabel, type Department } from "@/lib/departments";
import type { FeedAuthor } from "@/lib/feed";
import { cn } from "@/lib/utils";

function normalizeForSearch(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

type PeopleDirectoryProps = {
  people: FeedAuthor[];
  currentUserId: string;
};

export function PeopleDirectory({ people, currentUserId }: PeopleDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const normalizedQuery = normalizeForSearch(searchQuery.trim());
  const visiblePeople = people.filter(
    (person) =>
      (!selectedDepartment || person.department === selectedDepartment) &&
      (!normalizedQuery ||
        normalizeForSearch(`${person.full_name} ${person.job_title ?? ""}`).includes(normalizedQuery)),
  );
  const staffedDepartments = DEPARTMENTS.flatMap(({ value, label }) => {
    const headcount = people.filter((person) => person.department === value).length;
    return headcount > 0 ? [{ value, label, headcount }] : [];
  });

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
        <div className="flex items-center gap-3 text-sm">
          <p className="text-muted-foreground" aria-live="polite">
            {visiblePeople.length === 1 ? "1 pessoa" : `${visiblePeople.length} pessoas`}
          </p>
          {selectedDepartment && (
            <Link
              href={getDepartmentHref(selectedDepartment)}
              className="text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
            >
              Ver página de {getDepartmentLabel(selectedDepartment)}
            </Link>
          )}
        </div>
      </div>

      {staffedDepartments.length > 0 && (
        <div role="group" aria-label="Filtrar por setor" className="flex flex-wrap gap-2">
          <DepartmentFilterButton isSelected={!selectedDepartment} onClick={() => setSelectedDepartment(null)}>
            Todos os setores
          </DepartmentFilterButton>
          {staffedDepartments.map(({ value, label, headcount }) => {
            const { icon: DepartmentIcon, badgeClassName } = DEPARTMENT_STYLES[value];
            const isSelected = selectedDepartment === value;
            return (
              <DepartmentFilterButton
                key={value}
                isSelected={isSelected}
                selectedClassName={badgeClassName}
                onClick={() => setSelectedDepartment(isSelected ? null : value)}
              >
                <DepartmentIcon className="size-4" />
                {label}
                <span className="tabular-nums opacity-60">{headcount}</span>
              </DepartmentFilterButton>
            );
          })}
        </div>
      )}

      {visiblePeople.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-foreground/10 px-6 py-14 text-center">
          <p className="font-semibold">Ninguém encontrado</p>
          <p className="mt-1 text-sm text-muted-foreground">Confira a grafia, busque pelo cargo ou troque o setor.</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePeople.map((person) => (
            <li key={person.id}>
              <Link
                href={`/people/${person.id}`}
                className="flex items-center gap-3 rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5 transition-shadow duration-150 outline-none hover:ring-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50"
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

type DepartmentFilterButtonProps = {
  isSelected: boolean;
  selectedClassName?: string;
  onClick: () => void;
  children: ReactNode;
};

function DepartmentFilterButton({ isSelected, selectedClassName, onClick, children }: DepartmentFilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={cn(
        "flex h-8 items-center gap-1.5 rounded-full px-3 text-sm transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        isSelected
          ? cn("font-medium ring-1 ring-current/20", selectedClassName ?? "bg-primary text-primary-foreground")
          : "bg-background text-muted-foreground ring-1 ring-foreground/10 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
