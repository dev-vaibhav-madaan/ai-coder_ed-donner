import { expect, test } from "@playwright/test";

test("loads the seeded board with five stages", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Product roadmap" })).toBeVisible();
  await expect(page.getByRole("region", { name: /column/ })).toHaveCount(5);
  await expect(page.getByRole("heading", { name: "Map the customer journey" })).toBeVisible();
});

test("adds and deletes a card", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add a card" }).first().click();
  await page.getByRole("textbox", { name: "Card title" }).fill("Prepare launch notes");
  await page.getByRole("textbox", { name: "Card details" }).fill("Share the final checklist.");
  await page.getByRole("button", { name: "Add card" }).click();
  await expect(page.getByRole("heading", { name: "Prepare launch notes" })).toBeVisible();
  await page.getByRole("button", { name: "Delete Prepare launch notes", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Prepare launch notes" })).toHaveCount(0);
});

test("renames a column", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Rename Backlog", exact: true }).click();
  const renameField = page.getByRole("textbox", { name: "Rename Backlog" });
  await renameField.fill("Ideas");
  await renameField.press("Enter");
  await expect(page.getByRole("button", { name: "Rename Ideas", exact: true })).toBeVisible();
});

test("moves a card to another stage by drag and drop", async ({ page }) => {
  await page.goto("/");
  const card = page.locator("article").filter({ has: page.getByRole("heading", { name: "Map the customer journey" }) }).first();
  const target = page.locator("article").filter({ has: page.getByRole("heading", { name: "Build the new dashboard" }) });
  const sourceBox = await card.boundingBox();
  const targetBox = await target.boundingBox();
  if (!sourceBox || !targetBox) throw new Error("Could not locate drag source and target");
  await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByRole("region", { name: "In progress column" }).getByRole("heading", { name: "Map the customer journey" })).toBeVisible();
});

