"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ExternalLink, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type PostPhotoProps = {
  imageUrl: string;
  authorName: string;
};

const VIEWER_BUTTON_CLASSES =
  "inline-flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors outline-none hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-white/50";

export function PostPhoto({ imageUrl, authorName }: PostPhotoProps) {
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const description = `Foto publicada por ${authorName}`;

  return (
    <Dialog.Root open={isViewerOpen} onOpenChange={setIsViewerOpen}>
      <Dialog.Trigger
        aria-label={`Ampliar a foto publicada por ${authorName}`}
        className="block w-full cursor-zoom-in overflow-hidden rounded-xl bg-canvas ring-1 ring-foreground/5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Image
          src={imageUrl}
          alt={description}
          width={0}
          height={0}
          sizes="(min-width: 1024px) 640px, 100vw"
          unoptimized
          className="mx-auto h-auto max-h-[32rem] w-auto max-w-full"
        />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/85 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-sm" />
        <Dialog.Popup
          // The popup covers the whole screen, so a click around the photo has to close it like a backdrop click.
          onClick={(event) => event.target === event.currentTarget && setIsViewerOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 pt-16 outline-none transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-ending-style:scale-[0.98] motion-safe:data-starting-style:scale-[0.96] sm:p-10 sm:pt-16"
        >
          <Dialog.Title className="sr-only">{description}</Dialog.Title>
          <div className="fixed top-3 right-3 flex gap-2">
            <a
              href={imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir a foto original em uma nova aba"
              className={VIEWER_BUTTON_CLASSES}
            >
              <ExternalLink className="size-4" />
            </a>
            <Dialog.Close aria-label="Fechar" className={VIEWER_BUTTON_CLASSES}>
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <Image
            src={imageUrl}
            alt={description}
            width={0}
            height={0}
            sizes="100vw"
            unoptimized
            className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain shadow-2xl"
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
