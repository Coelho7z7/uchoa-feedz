export const REACTIONS = [
  { kind: "like", label: "Curtir" },
  { kind: "clap", label: "Aplaudir" },
  { kind: "love", label: "Amei" },
  { kind: "celebrate", label: "Comemorar" },
] as const;

export type ReactionKind = (typeof REACTIONS)[number]["kind"];

export type ReactionSummary = Record<ReactionKind, { count: number; reactedByMe: boolean }>;

export function isReactionKind(value: string): value is ReactionKind {
  return REACTIONS.some((reaction) => reaction.kind === value);
}
