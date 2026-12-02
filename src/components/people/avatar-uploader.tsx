"use client";

import { Camera, LoaderCircle } from "lucide-react";
import { useRef, useState, useTransition, type ChangeEvent } from "react";
import { toast } from "sonner";
import { updateAvatar } from "@/app/people/actions";
import { removeUnusedAvatar, resizeAvatarImage, uploadAvatar } from "@/components/people/avatar-upload";
import { FormError } from "@/components/form-error";
import { UserAvatar } from "@/components/user-avatar";

type AvatarUploaderProps = {
  userId: string;
  fullName: string;
  avatarUrl: string | null;
};

export function AvatarUploader({ userId, fullName, avatarUrl }: AvatarUploaderProps) {
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isUploading, startUploading] = useTransition();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (!image) {
      return;
    }

    startUploading(async () => {
      let avatarPath: string;
      try {
        avatarPath = await uploadAvatar(userId, await resizeAvatarImage(image));
      } catch (error) {
        console.error(error);
        setErrorMessage("Não foi possível usar essa imagem. Tente uma foto em JPG ou PNG.");
        return;
      }

      const result = await updateAvatar(avatarPath);
      if (result) {
        await removeUnusedAvatar(avatarPath);
        setErrorMessage(result.errorMessage);
        return;
      }
      setErrorMessage(undefined);
      toast.success("Foto atualizada");
    });
  }

  return (
    <div className="space-y-3">
      <div className="relative w-fit">
        <UserAvatar fullName={fullName} avatarUrl={avatarUrl} className="size-24 [&_[data-slot=avatar-fallback]]:text-3xl" />
        <button
          type="button"
          onClick={() => avatarInputRef.current?.click()}
          disabled={isUploading}
          aria-label={isUploading ? "Enviando foto" : "Trocar foto"}
          className="absolute -right-1 -bottom-1 flex size-9 items-center pointer-coarse:size-11 justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-background transition-colors duration-150 outline-none hover:bg-primary/85 focus-visible:ring-ring/50 disabled:opacity-80"
        >
          {isUploading ? <LoaderCircle className="size-4 animate-spin" /> : <Camera className="size-4" />}
        </button>
      </div>
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
      />
      <FormError message={errorMessage} />
    </div>
  );
}
