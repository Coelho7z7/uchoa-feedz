import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const FALLBACK_TONES = [
  "from-[#3474c4] to-[#1d4f8f]",
  "from-sky-600 to-sky-800",
  "from-[#1f5fa8] to-[#0b2f63]",
  "from-teal-600 to-teal-800",
  "from-slate-500 to-slate-700",
  "from-cyan-600 to-cyan-800",
];

type UserAvatarProps = {
  fullName: string;
  avatarUrl: string | null;
  size?: "sm" | "default" | "lg";
  className?: string;
};

function getInitials(fullName: string) {
  const nameParts = fullName.trim().split(/\s+/);
  const firstInitial = nameParts[0]?.[0] ?? "";
  const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : "";
  return `${firstInitial}${lastInitial}`.toUpperCase();
}

function getFallbackTone(fullName: string) {
  const nameCodeSum = [...fullName].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return FALLBACK_TONES[nameCodeSum % FALLBACK_TONES.length];
}

export function UserAvatar({ fullName, avatarUrl, size = "default", className }: UserAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
      <AvatarFallback className={cn("bg-linear-to-br font-medium text-white", getFallbackTone(fullName))}>
        {getInitials(fullName)}
      </AvatarFallback>
    </Avatar>
  );
}
