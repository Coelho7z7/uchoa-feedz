"use client";

import { LoaderCircle } from "lucide-react";
import Link, { useLinkStatus } from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LoadMorePostsLinkProps = {
  href: string;
};

export function LoadMorePostsLink({ href }: LoadMorePostsLinkProps) {
  return (
    <Link
      href={href}
      scroll={false}
      prefetch={false}
      className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full px-5")}
    >
      <LoadMorePostsLabel />
    </Link>
  );
}

function LoadMorePostsLabel() {
  const { pending } = useLinkStatus();

  if (!pending) {
    return "Carregar mais publicações";
  }

  return (
    <>
      <LoaderCircle className="motion-safe:animate-spin" />
      Carregando
    </>
  );
}
