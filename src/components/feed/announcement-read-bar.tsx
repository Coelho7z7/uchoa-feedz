"use client";

import { CheckCheck, CircleCheck } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { confirmAnnouncementRead } from "@/app/feed/actions";
import { Button } from "@/components/ui/button";
import type { FeedReadConfirmation } from "@/lib/feed";

type AnnouncementReadBarProps = {
  postId: string;
  readConfirmation: FeedReadConfirmation;
  isAuthor: boolean;
  viewerIsAdmin: boolean;
};

export function AnnouncementReadBar({ postId, readConfirmation, isAuthor, viewerIsAdmin }: AnnouncementReadBarProps) {
  const [isConfirming, startConfirming] = useTransition();
  const { isConfirmedByMe, confirmedCount } = readConfirmation;

  function handleConfirm() {
    startConfirming(async () => {
      const result = await confirmAnnouncementRead(postId);
      if (result) {
        toast.error(result.errorMessage);
        return;
      }
      toast.success("Leitura confirmada");
    });
  }

  if (isAuthor && !viewerIsAdmin) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary/6 px-3.5 py-3 text-sm">
      {isAuthor ? (
        <p className="text-muted-foreground">Comunicado seu</p>
      ) : isConfirmedByMe ? (
        <p className="flex items-center gap-1.5 font-medium text-primary">
          <CircleCheck className="size-4" />
          Você confirmou a leitura
        </p>
      ) : (
        <Button onClick={handleConfirm} disabled={isConfirming} className="h-9 px-3.5">
          <CheckCheck />
          {isConfirming ? "Confirmando..." : "Li e estou ciente"}
        </Button>
      )}
      {viewerIsAdmin && (
        <Link
          href={`/posts/${postId}#leituras`}
          prefetch={false}
          className="relative pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5 text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
        >
          {confirmedCount === 1 ? "1 confirmou" : `${confirmedCount} confirmaram`} · ver quem falta
        </Link>
      )}
    </div>
  );
}
