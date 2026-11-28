export const MAXIMUM_MENTIONS = 10;

const WORD_CHARACTER = /[\p{L}\p{N}]/u;

export type MentionablePerson = {
  id: string;
  full_name: string;
};

export type Mention<Person extends MentionablePerson> = {
  person: Person;
  start: number;
  end: number;
};

// A mention is "@" plus someone's full name as a whole word. Longer names are matched first,
// so "@Ana Paula Souza" never also counts as a mention of "Ana Paula".
export function findMentions<Person extends MentionablePerson>(text: string, people: Person[]): Mention<Person>[] {
  const mentions: Mention<Person>[] = [];
  const peopleByLongestName = [...people].sort((first, second) => second.full_name.length - first.full_name.length);

  for (const person of peopleByLongestName) {
    const mentionText = `@${person.full_name}`;
    for (let start = text.indexOf(mentionText); start !== -1; start = text.indexOf(mentionText, start + 1)) {
      const end = start + mentionText.length;
      const isWholeWord = !WORD_CHARACTER.test(text[start - 1] ?? "") && !WORD_CHARACTER.test(text[end] ?? "");
      const overlapsAnotherMention = mentions.some((mention) => start < mention.end && mention.start < end);
      if (isWholeWord && !overlapsAnotherMention) {
        mentions.push({ person, start, end });
      }
    }
  }

  return mentions.sort((first, second) => first.start - second.start);
}
