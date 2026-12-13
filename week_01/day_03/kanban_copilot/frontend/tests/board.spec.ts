import { expect, test } from "@playwright/test";

test("renders and manages the MVP board", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Product roadmap" })).toBeVisible();
  await expect(page.locator("section[aria-label$='column']")).toHaveCount(5);

  const backlog = page.getByRole("region", { name: "Backlog column" });
  await backlog.getByRole("button", { name: "Backlog", exact: true }).click();
  const renameInput = backlog.getByRole("textbox", { name: "Rename Backlog" });
  await renameInput.fill("Ideas");
  await renameInput.press("Enter");
  const ideas = page.getByRole("region", { name: "Ideas column" });
  await expect(ideas.getByRole("button", { name: "Ideas", exact: true })).toBeVisible();

  await ideas.getByRole("button", { name: "Add card" }).click();
  await ideas.getByRole("textbox", { name: "Card title" }).fill("Launch checklist");
  await ideas.getByRole("textbox", { name: "Card details" }).fill("Prepare final launch tasks.");
  await ideas.getByRole("button", { name: "Add card" }).click();
  await expect(ideas.getByText("Launch checklist")).toBeVisible();

  await ideas
    .getByRole("button", { name: "Delete Launch checklist", exact: true })
    .click();
  await expect(ideas.getByText("Launch checklist")).toHaveCount(0);
});

test("moves a card between columns", async ({ page }) => {
  await page.goto("/");

  const backlog = page.getByRole("region", { name: "Backlog column" });
  const done = page.getByRole("region", { name: "Done column" });
  const card = backlog.locator("article").filter({ hasText: "Plan product launch" });
  const cardBox = await card.boundingBox();
  const doneBox = await done.boundingBox();
  if (!cardBox || !doneBox) throw new Error("Unable to find drag targets");

  await page.mouse.move(
    cardBox.x + cardBox.width / 2,
    cardBox.y + cardBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    doneBox.x + doneBox.width / 2,
    doneBox.y + 200,
    { steps: 12 },
  );
  await page.mouse.up();

  await expect(done.getByText("Plan product launch")).toBeVisible();
  await expect(backlog.getByText("Plan product launch")).toHaveCount(0);
});
