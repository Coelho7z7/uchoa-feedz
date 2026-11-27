export const MOODS = [
  { value: 1, emoji: "😣", label: "Muito mal" },
  { value: 2, emoji: "😕", label: "Mal" },
  { value: 3, emoji: "😐", label: "Normal" },
  { value: 4, emoji: "🙂", label: "Bem" },
  { value: 5, emoji: "😄", label: "Muito bem" },
] as const;

export type Mood = (typeof MOODS)[number];
export type MoodValue = Mood["value"];

export function isMoodValue(value: number): value is MoodValue {
  return MOODS.some((mood) => mood.value === value);
}

export function getMood(value: MoodValue): Mood {
  return MOODS.find((mood) => mood.value === value) ?? MOODS[2];
}
