import { describe, expect, it } from "vitest";
import { hasVisibleText, toVisibleText, trimToVisibleText } from "@/lib/visible-text";

describe("toVisibleText", () => {
  it("drops invisible characters and collapses spacing", () => {
    expect(toVisibleText("RH Lo­cal‎")).toBe("RH Local");
    expect(toVisibleText("\tAna Paula  Ribeiro\n")).toBe("Ana Paula Ribeiro");
  });

  it("unifies look-alike forms", () => {
    expect(toVisibleText("Marcos Vinícius")).toBe("Marcos Vinícius");
    expect(toVisibleText("Ｓｉｍ")).toBe("Sim");
  });
});

describe("hasVisibleText", () => {
  it("is false for text made only of invisible characters and spaces", () => {
    expect(hasVisibleText("​​")).toBe(false);
    expect(hasVisibleText("ㅤ ⠀ ")).toBe(false);
  });

  it("is true for anything a reader can see", () => {
    expect(hasVisibleText("👍")).toBe(true);
    expect(hasVisibleText(" a ")).toBe(true);
  });
});

describe("trimToVisibleText", () => {
  it("turns invisible-only text into an empty string", () => {
    expect(trimToVisibleText("​ ")).toBe("");
  });

  it("only trims text that has something visible", () => {
    expect(trimToVisibleText("  Bom dia!  ")).toBe("Bom dia!");
  });
});
