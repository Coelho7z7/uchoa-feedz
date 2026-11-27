"use client";

import { BellRing } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { remindAnnouncementReaders } from "@/app/feed/actions";
import { Button } from "@/components/ui/button";

type RemindReadersButtonProps = {
  postId: string;
  pendingCount: number;
};

export function RemindReadersButton({ postId, pendingCount }: RemindReadersButtonProps) {
  const [isReminding, startReminding] = useTransition();

  function handleRemind() {
    startReminding(async () => {
      const result = await remindAnnouncementReaders(postId);
      if ("errorMessage" in result) {
        toast.error(result.errorMessage);
        return;
      }
      toast.success(
        result.remindedCount === 1 ? "Lembrete enviado para 1 pessoa" : `Lembrete enviado para ${result.remindedCount} pessoas`,
      );
    });
  }

  return (
    <Button variant="outline" onClick={handleRemind} disabled={isReminding || pendingCount === 0} className="h-9">
      <BellRing />
      {isReminding ? "Enviando..." : "Lembrar quem falta"}
    </Button>
  );
}
