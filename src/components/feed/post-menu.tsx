"use client";

import { Ellipsis, Pin, PinOff, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { deletePost, setPostPinned } from "@/app/feed/actions";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type PostMenuProps = {
  postId: string;
  isPinned: boolean;
  canPin: boolean;
  canDelete: boolean;
};

export function PostMenu({ postId, isPinned, canPin, canDelete }: PostMenuProps) {
  const [isUpdating, startUpdating] = useTransition();

  function handleTogglePinned() {
    startUpdating(async () => {
      const result = await setPostPinned(postId, !isPinned);
      if (result) {
        window.alert(result.errorMessage);
      }
    });
  }

  function handleDelete() {
    if (!window.confirm("Excluir esta publicação? Essa ação não pode ser desfeita.")) {
      return;
    }

    startUpdating(async () => {
      const result = await deletePost(postId);
      if (result) {
        window.alert(result.errorMessage);
      }
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Opções da publicação"
        className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted"
      >
        <Ellipsis className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {canPin && (
          <DropdownMenuItem disabled={isUpdating} onClick={handleTogglePinned}>
            {isPinned ? <PinOff /> : <Pin />}
            {isPinned ? "Desafixar do topo" : "Fixar no topo"}
          </DropdownMenuItem>
        )}
        {canDelete && (
          <DropdownMenuItem variant="destructive" disabled={isUpdating} onClick={handleDelete}>
            <Trash2 />
            Excluir publicação
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
