"use client";

import { Pencil } from "lucide-react";
import { useActionState, useState } from "react";
import { toast } from "sonner";
import { updateTeamMember } from "@/app/admin/actions";
import type { FormState } from "@/app/auth/actions";
import { TeamMemberAccessButton } from "@/components/admin/team-member-access-button";
import { DepartmentBadge } from "@/components/department-badge";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserAvatar } from "@/components/user-avatar";
import { DEPARTMENTS } from "@/lib/departments";
import { submitKeepingFields } from "@/lib/form-submit";
import type { TeamMember } from "@/lib/team";

export const SELECT_CLASS_NAME =
  "h-10 w-full rounded-lg border border-input pointer-coarse:h-11 bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

const fullDateFormatter = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" });

function formatOptionalDate(date: string | null) {
  return date ? fullDateFormatter.format(new Date(`${date}T00:00:00Z`)) : "Não informado";
}

type TeamMemberRowProps = {
  teamMember: TeamMember;
  isCurrentUser: boolean;
};

export function TeamMemberRow({ teamMember, isCurrentUser }: TeamMemberRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formState, formAction, isSaving] = useActionState(
    async (previousState: FormState, formData: FormData) => {
      const result = await updateTeamMember(teamMember.id, previousState, formData);
      if (!result) {
        setIsEditing(false);
        toast.success(`Dados de ${teamMember.full_name.split(" ")[0]} salvos`);
      }
      return result;
    },
    null,
  );
  const fieldIdPrefix = `team-member-${teamMember.id}`;

  return (
    <li className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-border sm:p-5">
      <div className="flex items-start gap-3">
        <UserAvatar fullName={teamMember.full_name} avatarUrl={teamMember.avatar_url} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="truncate font-semibold">{teamMember.full_name}</p>
            {teamMember.role === "admin" && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">RH</span>
            )}
            {teamMember.deactivated_at && (
              <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                Acesso bloqueado
              </span>
            )}
            {!teamMember.has_signed_in && !teamMember.deactivated_at && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                Convite pendente
              </span>
            )}
          </div>
          <p className="text-sm wrap-anywhere text-muted-foreground">{teamMember.email}</p>
        </div>
        {!isEditing && (
          <Button variant="outline" onClick={() => setIsEditing(true)} className="shrink-0 max-sm:size-11">
            <Pencil />
            <span className="max-sm:sr-only">Editar</span>
          </Button>
        )}
      </div>

      {isEditing ? (
        <form onSubmit={submitKeepingFields(formAction)} className="mt-4 space-y-4 border-t pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`${fieldIdPrefix}-full-name`}>Nome completo</Label>
              <Input
                id={`${fieldIdPrefix}-full-name`}
                name="fullName"
                defaultValue={teamMember.full_name}
                required
                maxLength={120}
                className="h-10 pointer-coarse:h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${fieldIdPrefix}-job-title`}>Cargo</Label>
              <Input
                id={`${fieldIdPrefix}-job-title`}
                name="jobTitle"
                defaultValue={teamMember.job_title ?? ""}
                maxLength={120}
                className="h-10 pointer-coarse:h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${fieldIdPrefix}-department`}>Setor</Label>
              <select
                id={`${fieldIdPrefix}-department`}
                name="department"
                defaultValue={teamMember.department ?? ""}
                className={SELECT_CLASS_NAME}
              >
                <option value="">Sem setor</option>
                {DEPARTMENTS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${fieldIdPrefix}-birth-date`}>Data de nascimento</Label>
              <Input
                id={`${fieldIdPrefix}-birth-date`}
                name="birthDate"
                type="date"
                defaultValue={teamMember.birth_date ?? ""}
                className="h-10 pointer-coarse:h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${fieldIdPrefix}-hire-date`}>Data de admissão</Label>
              <Input
                id={`${fieldIdPrefix}-hire-date`}
                name="hireDate"
                type="date"
                defaultValue={teamMember.hire_date ?? ""}
                className="h-10 pointer-coarse:h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${fieldIdPrefix}-role`}>Permissão</Label>
              <select
                id={`${fieldIdPrefix}-role`}
                name="role"
                defaultValue={teamMember.role}
                disabled={isCurrentUser}
                className={SELECT_CLASS_NAME}
              >
                <option value="member">Colaborador</option>
                <option value="admin">RH (publica comunicados e acessa este painel)</option>
              </select>
              {/* A disabled select is not submitted, so the current admin keeps their role explicitly. */}
              {isCurrentUser && <input type="hidden" name="role" value="admin" />}
              {isCurrentUser && (
                <p className="text-xs text-muted-foreground">Você não pode tirar a sua própria permissão de RH.</p>
              )}
            </div>
          </div>
          <FormError message={formState?.errorMessage} />
          <div className="flex flex-wrap justify-end gap-2">
            {!isCurrentUser && (
              <div className="mr-auto">
                <TeamMemberAccessButton teamMember={teamMember} disabled={isSaving} />
              </div>
            )}
            <Button type="button" variant="ghost" onClick={() => setIsEditing(false)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      ) : (
        <dl className="mt-4 grid gap-3 border-t pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs text-muted-foreground">Cargo</dt>
            <dd className="font-medium">{teamMember.job_title ?? "Não informado"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Setor</dt>
            <dd className="mt-0.5 font-medium">
              {teamMember.department ? <DepartmentBadge department={teamMember.department} withLabel /> : "Não informado"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Admissão</dt>
            <dd className="font-medium">{formatOptionalDate(teamMember.hire_date)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Nascimento</dt>
            <dd className="font-medium">{formatOptionalDate(teamMember.birth_date)}</dd>
          </div>
        </dl>
      )}
    </li>
  );
}
