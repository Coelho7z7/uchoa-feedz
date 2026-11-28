export const PRAISE_VALUES = [
  { value: "teamwork", label: "Trabalho em equipe" },
  { value: "commitment", label: "Compromisso" },
  { value: "quality", label: "Qualidade" },
  { value: "safety", label: "Segurança" },
  { value: "innovation", label: "Inovação" },
  { value: "attitude", label: "Atitude" },
] as const;

export type PraiseValue = (typeof PRAISE_VALUES)[number]["value"];

export function isPraiseValue(value: string): value is PraiseValue {
  return PRAISE_VALUES.some((praiseValue) => praiseValue.value === value);
}

export function getPraiseValueLabel(value: PraiseValue) {
  return PRAISE_VALUES.find((praiseValue) => praiseValue.value === value)?.label ?? value;
}
