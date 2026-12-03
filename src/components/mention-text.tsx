import Link from "next/link";
import type { ReactNode } from "react";
import { findMentions, type MentionablePerson } from "@/lib/mentions";

type MentionTextProps = {
  text: string;
  mentionedPeople: MentionablePerson[];
};

export function MentionText({ text, mentionedPeople }: MentionTextProps) {
  const mentions = findMentions(text, mentionedPeople);
  if (mentions.length === 0) {
    return text;
  }

  const textParts: ReactNode[] = [];
  let unmentionedTextStart = 0;
  for (const { person, start, end } of mentions) {
    textParts.push(
      text.slice(unmentionedTextStart, start),
      <Link
        key={start}
        href={`/people/${person.id}`}
        prefetch={false}
        className="font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
      >
        {text.slice(start, end)}
      </Link>,
    );
    unmentionedTextStart = end;
  }
  textParts.push(text.slice(unmentionedTextStart));

  return textParts;
}
