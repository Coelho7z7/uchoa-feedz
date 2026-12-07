"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { SELECT_CLASS_NAME, TeamMemberRow } from "@/components/admin/team-member-row";
import { IconInput } from "@/components/icon-input";
import { Button } from "@/components/ui/button";
import { DEPARTMENTS } from "@/lib/departments";
import { normalizeForSearch } from "@/lib/search";
import type { TeamMember } from "@/lib/team";
import { cn } from "@/lib/utils";

const NO_DEPARTMENT = "none";
const TEAM_PAGE_SIZE = 5;

const STATUS_FILTERS = [
  { value: "all", label: "Todas as situações", matches: () => true },
  { value: "pending", label: "Convite pendente", matches: (teamMember: TeamMember) => !teamMember.has_signed_in },
  { value: "admin", label: "RH", matches: (teamMember: TeamMember) => teamMember.role === "admin" },
  { value: "incomplete", label: "Dados incompletos", matches: hasMissingDetails },
  { value: "blocked", label: "Acesso bloqueado", matches: (teamMember: TeamMember) => Boolean(teamMember.deactivated_at) },
] as const;

type StatusFilter = (typeof STATUS_FILTERS)[number]["value"];

// HR keeps these up to date: they feed the posts, the celebrations and the department pages.
function hasMissingDetails(teamMember: TeamMember) {
  return !teamMember.job_title || !teamMember.department || !teamMember.birth_date || !teamMember.hire_date;
}

type TeamDirectoryProps = {
  teamMembers: TeamMember[];
  currentUserId: string;
};

export function TeamDirectory({ teamMembers, currentUserId }: TeamDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [pageIndex, setPageIndex] = useState(0);
  const normalizedQuery = normalizeForSearch(searchQuery.trim());
  const matchesStatus = STATUS_FILTERS.find(({ value }) => value === statusFilter)?.matches ?? (() => true);
  const visibleTeamMembers = teamMembers.filter(
    (teamMember) =>
      matchesStatus(teamMember) &&
      (!departmentFilter || (teamMember.department ?? NO_DEPARTMENT) === departmentFilter) &&
      (!normalizedQuery ||
        normalizeForSearch(`${teamMember.full_name} ${teamMember.email} ${teamMember.job_title ?? ""}`).includes(
          normalizedQuery,
        )),
  );
  const pageCount = Math.max(1, Math.ceil(visibleTeamMembers.length / TEAM_PAGE_SIZE));
  // Saving someone can move them out of the current filters, so the page is kept within the pages that still exist.
  const currentPageIndex = Math.min(pageIndex, pageCount - 1);
  const firstShownIndex = currentPageIndex * TEAM_PAGE_SIZE;
  const pageTeamMembers = visibleTeamMembers.slice(firstShownIndex, firstShownIndex + TEAM_PAGE_SIZE);
  const hasActiveFilters = Boolean(searchQuery.trim() || departmentFilter || statusFilter !== "all");

  function clearFilters() {
    setSearchQuery("");
    setDepartmentFilter("");
    setStatusFilter("all");
    setPageIndex(0);
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_12rem_12rem]">
        <IconInput
          icon={Search}
          type="search"
          value={searchQuery}
          onChange={(event) => {
            setSearchQuery(event.target.value);
            setPageIndex(0);
          }}
          placeholder="Buscar por nome, e-mail ou cargo"
          aria-label="Buscar por nome, e-mail ou cargo"
        />
        <select
          value={departmentFilter}
          onChange={(event) => {
            setDepartmentFilter(event.target.value);
            setPageIndex(0);
          }}
          aria-label="Filtrar por setor"
          className={cn(SELECT_CLASS_NAME, "h-11 bg-background shadow-xs")}
        >
          <option value="">Todos os setores</option>
          {DEPARTMENTS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
          <option value={NO_DEPARTMENT}>Sem setor</option>
        </select>
        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value as StatusFilter);
            setPageIndex(0);
          }}
          aria-label="Filtrar por situação"
          className={cn(SELECT_CLASS_NAME, "h-11 bg-background shadow-xs")}
        >
          {STATUS_FILTERS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex min-h-8 items-center gap-3 text-sm">
        <p className="text-muted-foreground" aria-live="polite">
          {visibleTeamMembers.length === 1 ? "1 pessoa" : `${visibleTeamMembers.length} pessoas`}
          {hasActiveFilters && ` de ${teamMembers.length}`}
        </p>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-primary">
            Limpar filtros
          </Button>
        )}
      </div>

      {visibleTeamMembers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-foreground/10 px-6 py-14 text-center">
          <p className="font-semibold">Ninguém encontrado</p>
          <p className="mt-1 text-sm text-muted-foreground">Confira a grafia ou mude os filtros.</p>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {pageTeamMembers.map((teamMember) => (
              <TeamMemberRow key={teamMember.id} teamMember={teamMember} isCurrentUser={teamMember.id === currentUserId} />
            ))}
          </ul>
          {pageCount > 1 && (
            <nav aria-label="Páginas da equipe" className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <p className="text-muted-foreground tabular-nums">
                {firstShownIndex + 1}–{firstShownIndex + pageTeamMembers.length} de {visibleTeamMembers.length}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPageIndex(currentPageIndex - 1)}
                  disabled={currentPageIndex === 0}
                  className="h-9"
                >
                  <ChevronLeft />
                  Anterior
                </Button>
                <span className="px-1 text-muted-foreground tabular-nums">
                  {currentPageIndex + 1} de {pageCount}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPageIndex(currentPageIndex + 1)}
                  disabled={currentPageIndex === pageCount - 1}
                  className="h-9"
                >
                  Próxima
                  <ChevronRight />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
