import { describe, expect, it } from "vitest";
import { initialColumns, moveCard } from "./board";

describe("board data", () => {
  it("starts with five columns and populated dummy cards", () => {
    expect(initialColumns).toHaveLength(5);
    expect(initialColumns.every((column) => column.cards.length > 0)).toBe(true);
  });

  it("moves a card to the end of a different column without mutating the original", () => {
    const next = moveCard(initialColumns, "card-1", "todo");
    expect(next.find((column) => column.id === "backlog")?.cards.map((card) => card.id)).not.toContain("card-1");
    expect(next.find((column) => column.id === "todo")?.cards.at(-1)?.id).toBe("card-1");
    expect(initialColumns.find((column) => column.id === "backlog")?.cards[0].id).toBe("card-1");
  });

  it("reorders a card within its column at the requested position", () => {
    const next = moveCard(initialColumns, "card-1", "backlog", 1);
    expect(next[0].cards.map((card) => card.id)).toEqual(["card-2", "card-1"]);
  });

  it("leaves the board unchanged when either id is missing", () => {
    expect(moveCard(initialColumns, "missing", "todo")).toBe(initialColumns);
    expect(moveCard(initialColumns, "card-1", "missing")).toBe(initialColumns);
  });
});
