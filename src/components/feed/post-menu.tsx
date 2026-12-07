"use client";

import { Ellipsis, Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { deletePost, setPostPinned } from "@/app/feed/actions";
import { usePostEditing } from "@/components/feed/post-editing";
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

function playPostExitAnimation(postElement: Element) {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const exitKeyframes = prefersReducedMotion
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0, transform: "scale(0.97)" },
      ];

  return postElement.animate(exitKeyframes, {
    duration: 200,
    easing: "cubic-bezier(0.23, 1, 0.32, 1)",
    fill: "forwards",
  });
}

type PostMenuProps = {
  postId: string;
  isPinned: boolean;
  canPin: boolean;
  canEdit: boolean;
  canDelete: boolean;
};

export function PostMenu({ postId, isPinned, canPin, canEdit, canDelete }: PostMenuProps) {
  const { setIsEditing } = usePostEditing();
  const [isUpdating, startUpdating] = useTransition();
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  function handleTogglePinned() {
    startUpdating(async () => {
      const result = await setPostPinned(postId, !isPinned);
      if (result) {
        toast.error(result.errorMessage);
        return;
      }
      toast.success(isPinned ? "Publicação desafixada" : "Publicação fixada no topo");
    });
  }

  function handleDelete() {
    setIsDeleteDialogOpen(false);
    const postElement = menuTriggerRef.current?.closest("article");
    const exitAnimation = postElement ? playPostExitAnimation(postElement) : undefined;
    exitAnimation?.addEventListener("finish", () => postElement?.setAttribute("hidden", ""));

    startUpdating(async () => {
      const result = await deletePost(postId);
      if (result) {
        exitAnimation?.cancel();
        postElement?.removeAttribute("hidden");
        toast.error(result.errorMessage);
        return;
      }
      toast.success("Publicação excluída");
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={menuTriggerRef}
          aria-label="Opções da publicação"
          className="flex size-8 items-center pointer-coarse:size-11 justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted"
        >
          <Ellipsis className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {canEdit && (
            <DropdownMenuItem disabled={isUpdating} onClick={() => setIsEditing(true)}>
              <Pencil />
              Editar publicação
            </DropdownMenuItem>
          )}
          {canPin && (
            <DropdownMenuItem disabled={isUpdating} onClick={handleTogglePinned}>
              {isPinned ? <PinOff /> : <Pin />}
              {isPinned ? "Desafixar do topo" : "Fixar no topo"}
            </DropdownMenuItem>
          )}
          {canDelete && (
            <DropdownMenuItem
              variant="destructive"
              disabled={isUpdating}
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 />
              Excluir publicação
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir esta publicação?</AlertDialogTitle>
            <AlertDialogDescription>
              Ela sai do mural junto com as reações e os comentários. Essa ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
