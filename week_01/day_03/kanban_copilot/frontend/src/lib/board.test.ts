import { describe, expect, it } from "vitest";
import { initialColumns, moveCard } from "./board";

describe("moveCard", () => {
  it("moves a card to another column", () => {
    const result = moveCard(initialColumns, "card-1", "done");

    expect(result.find((column) => column.id === "backlog")?.cards).not.toContainEqual(
      expect.objectContaining({ id: "card-1" }),
    );
    expect(result.find((column) => column.id === "done")?.cards.at(-1)?.id).toBe(
      "card-1",
    );
  });

  it("reorders a card within the same column", () => {
    const result = moveCard(initialColumns, "card-1", "backlog", 1);

    expect(
      result.find((column) => column.id === "backlog")?.cards.map((card) => card.id),
    ).toEqual(["card-2", "card-1"]);
  });
});
