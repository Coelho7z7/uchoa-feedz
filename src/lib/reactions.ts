export const REACTIONS = [
  { kind: "like", label: "Curtir" },
  { kind: "clap", label: "Aplaudir" },
  { kind: "love", label: "Amei" },
  { kind: "celebrate", label: "Comemorar" },
] as const;

export type ReactionKind = (typeof REACTIONS)[number]["kind"];

export type ReactionSummary = Record<
  ReactionKind,
  { count: number; reactedByMe: boolean; otherReactorNames: string[] }
>;

const MAXIMUM_LISTED_REACTORS = 3;

function toShortName(fullName: string) {
  const nameParts = fullName.trim().split(/\s+/);
  return nameParts.length > 1 ? `${nameParts[0]} ${nameParts[nameParts.length - 1]}` : nameParts[0];
}

export function describeReactors(reactedByMe: boolean, otherReactorNames: string[]): string | null {
  const names = [...(reactedByMe ? ["Você"] : []), ...otherReactorNames.map(toShortName)];
  if (names.length === 0) {
    return null;
  }

  const listedNames = names.slice(0, MAXIMUM_LISTED_REACTORS);
  const hiddenCount = names.length - listedNames.length;
  if (hiddenCount > 0) {
    return `${listedNames.join(", ")} e mais ${hiddenCount}`;
  }

  return listedNames.length === 1
    ? listedNames[0]
    : `${listedNames.slice(0, -1).join(", ")} e ${listedNames[listedNames.length - 1]}`;
}

export function isReactionKind(value: string): value is ReactionKind {
  return REACTIONS.some((reaction) => reaction.kind === value);
}
