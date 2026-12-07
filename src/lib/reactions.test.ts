import { describe, expect, it } from "vitest";
import { describeReactors } from "@/lib/reactions";

describe("describeReactors", () => {
  it("returns nothing when nobody reacted", () => {
    expect(describeReactors(false, [])).toBeNull();
  });

  it("lists the viewer first and shortens names to first and last", () => {
    expect(describeReactors(true, ["Ana Maria Souza"])).toBe("Você e Ana Souza");
    expect(describeReactors(false, ["Ana Souza", "João", "Carla Dias"])).toBe("Ana Souza, João e Carla Dias");
  });

  it("counts the people beyond the first three", () => {
    expect(describeReactors(true, ["Ana Souza", "João Lima", "Carla Dias", "Rui Melo"])).toBe(
      "Você, Ana Souza, João Lima e mais 2",
    );
  });
});
