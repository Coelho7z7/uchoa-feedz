import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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

export function UserAvatar({ fullName, avatarUrl, size = "default", className }: UserAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
      <AvatarFallback className="bg-primary font-medium text-primary-foreground">{getInitials(fullName)}</AvatarFallback>
    </Avatar>
  );
}
