import { describe, expect, it } from "vitest";
import { findMentions } from "@/lib/mentions";

const anaPaula = { id: "ana-paula", full_name: "Ana Paula" };
const anaPaulaSouza = { id: "ana-paula-souza", full_name: "Ana Paula Souza" };
const joao = { id: "joao", full_name: "João" };

function mentionedIds(text: string, people = [anaPaula, anaPaulaSouza, joao]) {
  return findMentions(text, people).map((mention) => mention.person.id);
}

describe("findMentions", () => {
  it("finds a mention with its position in the text", () => {
    expect(findMentions("Valeu, @João!", [joao])).toEqual([{ person: joao, start: 7, end: 12 }]);
  });

  it("prefers the longest name when one name starts another", () => {
    expect(mentionedIds("@Ana Paula Souza e @Ana Paula")).toEqual(["ana-paula-souza", "ana-paula"]);
  });

  it("returns mentions in the order they appear", () => {
    expect(mentionedIds("@João, @Ana Paula Souza e @João de novo")).toEqual(["joao", "ana-paula-souza", "joao"]);
  });

  it("ignores names that are only part of a word", () => {
    expect(mentionedIds("@Joãozinho chegou")).toEqual([]);
    expect(mentionedIds("@Ana Paulas")).toEqual([]);
    expect(mentionedIds("contato@João")).toEqual([]);
  });

  it("ignores names without the @", () => {
    expect(mentionedIds("Ana Paula e João")).toEqual([]);
  });
});
