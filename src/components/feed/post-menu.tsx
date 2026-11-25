"use client";

import { Ellipsis, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { deletePost } from "@/app/feed/actions";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type PostMenuProps = {
  postId: string;
};

export function PostMenu({ postId }: PostMenuProps) {
  const [isDeleting, startDeleting] = useTransition();

  function handleDelete() {
    if (!window.confirm("Excluir esta publicação? Essa ação não pode ser desfeita.")) {
      return;
    }

    startDeleting(async () => {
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
        <DropdownMenuItem variant="destructive" disabled={isDeleting} onClick={handleDelete}>
          <Trash2 />
          {isDeleting ? "Excluindo..." : "Excluir publicação"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
