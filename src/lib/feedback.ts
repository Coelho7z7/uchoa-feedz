export const MAXIMUM_FEEDBACK_LENGTH = 2000;
export const MAXIMUM_FEEDBACK_REPLY_LENGTH = 1000;

export const FEEDBACK_KINDS = [
  { value: "recognition", label: "Reconhecimento" },
  { value: "suggestion", label: "Sugestão" },
] as const;

export type FeedbackKind = (typeof FEEDBACK_KINDS)[number]["value"];

export function isFeedbackKind(value: string): value is FeedbackKind {
  return FEEDBACK_KINDS.some((feedbackKind) => feedbackKind.value === value);
}

export function getFeedbackKindLabel(kind: FeedbackKind) {
  return FEEDBACK_KINDS.find(({ value }) => value === kind)?.label ?? kind;
}
