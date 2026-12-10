"use client";

import { LockKeyhole, LockKeyholeOpen } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setTeamMemberAccess } from "@/app/admin/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { TeamMember } from "@/lib/team";

type TeamMemberAccessButtonProps = {
  teamMember: TeamMember;
  disabled: boolean;
};

export function TeamMemberAccessButton({ teamMember, disabled }: TeamMemberAccessButtonProps) {
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [isChanging, startChanging] = useTransition();
  const hasAccess = !teamMember.deactivated_at;
  const firstName = teamMember.full_name.split(" ")[0];

  function changeAccess(shouldHaveAccess: boolean) {
    setIsConfirmDialogOpen(false);
    startChanging(async () => {
      const result = await setTeamMemberAccess(teamMember.id, shouldHaveAccess);
      if (result) {
        toast.error(result.errorMessage);
        return;
      }
      toast.success(shouldHaveAccess ? `Acesso de ${firstName} liberado` : `Acesso de ${firstName} bloqueado`);
    });
  }

  if (!hasAccess) {
    return (
      <Button type="button" variant="outline" onClick={() => changeAccess(true)} disabled={disabled || isChanging}>
        <LockKeyholeOpen />
        {isChanging ? "Liberando..." : "Liberar acesso"}
      </Button>
    );
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        onClick={() => setIsConfirmDialogOpen(true)}
        disabled={disabled || isChanging}
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <LockKeyhole />
        {isChanging ? "Bloqueando..." : "Bloquear acesso"}
      </Button>
      <AlertDialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bloquear o acesso de {teamMember.full_name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Use quando a pessoa sai da empresa. Ela não consegue mais entrar e some das listas de colegas, mas as
              publicações e os elogios continuam no mural. Você pode liberar o acesso de novo depois.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => changeAccess(false)}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Bloquear acesso
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
