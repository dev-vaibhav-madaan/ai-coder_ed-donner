import { expect, test } from "@playwright/test";

function contrastRatio(foreground: string, background: string) {
  const luminance = (color: string) => {
    const channels = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map((value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("loads the seeded board with five stages", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Product roadmap" })).toBeVisible();
  await expect(page.getByRole("region", { name: /column/ })).toHaveCount(5);
  await expect(page.getByRole("heading", { name: "Map the customer journey" })).toBeVisible();
});

test("opens the Display menu with one selected theme", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Display" });
  await trigger.click();
  const menu = page.getByRole("dialog", { name: "Display settings" });
  await expect(menu.getByRole("radio")).toHaveCount(4);
  await expect(menu.getByRole("radio", { name: "Astigmatism" })).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("respects the system reduced-motion setting", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Display" }).click();
  const toggle = page.getByRole("switch", { name: "Reduce motion" });
  const column = page.locator(".column").first();
  await expect(toggle).toBeChecked();
  await expect(toggle).toBeDisabled();
  expect(parseFloat(await column.evaluate((element) => getComputedStyle(element).transitionDuration))).toBeLessThan(0.001);
});

test("lets me toggle reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.getByRole("button", { name: "Display" }).click();
  const toggle = page.getByRole("switch", { name: "Reduce motion" });
  const board = page.locator("main");
  const column = page.locator(".column").first();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(board).toHaveClass(/reduce-motion/);
  expect(parseFloat(await column.evaluate((element) => getComputedStyle(element).transitionDuration))).toBeLessThan(0.001);

  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await expect(board).not.toHaveClass(/reduce-motion/);
  expect(parseFloat(await column.evaluate((element) => getComputedStyle(element).transitionDuration))).toBeGreaterThan(0.001);
});

test("applies each of the four display themes", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Display" }).click();
  const menu = page.getByRole("dialog", { name: "Display settings" });
  const board = page.locator("main");
  for (const [label, background, color] of [
    ["Default", "rgb(245, 246, 247)", "rgb(3, 33, 71)"],
    ["Astigmatism", "rgb(246, 244, 238)", "rgb(26, 36, 51)"],
    ["High contrast", "rgb(244, 241, 232)", "rgb(16, 24, 32)"],
    ["Light sensitive (dim)", "rgb(28, 31, 36)", "rgb(216, 222, 233)"],
  ]) {
    await menu.getByRole("radio", { name: label }).check();
    await expect(board).toHaveCSS("background-color", background);
    await expect(board).toHaveCSS("color", color);
    if (label === "Astigmatism") {
      await expect(page.locator(".topbar")).toHaveCSS("background-color", "rgb(246, 244, 238)");
      await expect(page.locator(".task-card").first()).toHaveCSS("background-color", "rgb(246, 244, 238)");
      await expect(page.locator(".column").first()).toHaveCSS("border-top-width", "2px");
      await expect(page.locator(".task-card").first()).toHaveCSS("border-top-width", "2px");
    }
    if (label === "High contrast") {
      const detail = page.locator(".task-card p").first();
      const detailColors = await detail.evaluate((element) => ({ color: getComputedStyle(element).color, background: getComputedStyle(element.parentElement!).backgroundColor }));
      expect(contrastRatio(detailColors.color, detailColors.background)).toBeGreaterThanOrEqual(7);
      await expect(page.locator(".column").first()).toHaveCSS("border-top-width", "2px");
      await page.getByRole("button", { name: "Add a card" }).first().click();
      const placeholder = page.getByRole("textbox", { name: "Card title" });
      const placeholderColors = await placeholder.evaluate((element) => ({ color: getComputedStyle(element, "::placeholder").color, background: getComputedStyle(element).backgroundColor }));
      expect(contrastRatio(placeholderColors.color, placeholderColors.background)).toBeGreaterThanOrEqual(7);
      await page.getByRole("button", { name: "Display" }).click();
      await page.keyboard.press("Tab");
      const focusedSwitch = menu.getByRole("switch", { name: "Colour-blind safe" });
      await focusedSwitch.focus();
      await expect(focusedSwitch).toBeFocused();
      await expect(focusedSwitch).toHaveCSS("outline-style", "solid");
      await expect(focusedSwitch).toHaveCSS("outline-width", "4px");
    }
  }
});

test("combines display toggles and scales the text slider", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Display" }).click();
  const menu = page.getByRole("dialog", { name: "Display settings" });
  const board = page.locator("main");
  const colorBlind = page.getByRole("switch", { name: "Colour-blind safe" });
  const largerLayout = page.getByRole("switch", { name: "Larger text and layout" });
  const compactLayout = page.getByRole("switch", { name: "Compact layout" });
  await colorBlind.check();
  await largerLayout.check();
  await compactLayout.check();
  await expect(board).toHaveClass(/color-blind-safe/);
  await expect(board).toHaveClass(/larger-text-layout/);
  await expect(page.locator(".column-gold .column-dot")).toHaveCSS("background-color", "rgb(230, 159, 0)");
  await expect(page.locator(".column-marker svg")).toHaveCount(5);
  const slider = menu.getByLabel("Text size");
  await slider.press("ArrowRight");
  await expect(menu.locator("output")).toHaveText("110%");
  await slider.press("End");
  await expect(menu.locator("output")).toHaveText("400%");
  await expect(menu.getByLabel("Text size")).toHaveAttribute("step", "10");
  await expect(page.locator("html")).toHaveCSS("font-size", "64px");
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.locator("html").evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(375);
  await colorBlind.uncheck();
  await largerLayout.uncheck();
  await compactLayout.uncheck();
  await expect(board).not.toHaveClass(/color-blind-safe/);
  await expect(board).not.toHaveClass(/larger-text-layout/);
});

test("uses the requested detail typography", async ({ page }) => {
  await page.goto("/");
  const detail = page.locator(".task-card p").first();
  await expect(detail).toHaveCSS("font-weight", "500");
  expect(await detail.evaluate((element) => getComputedStyle(element).letterSpacing)).toBe("0.165px");
  expect(await detail.evaluate((element) => getComputedStyle(element).lineHeight)).toBe("17.05px");
});

test("adds and deletes a card", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add a card" }).first().click();
  await page.getByRole("textbox", { name: "Card title" }).fill("Prepare launch notes");
  await page.getByRole("textbox", { name: "Card details" }).fill("Share the final checklist.");
  await page.getByRole("button", { name: "Add card" }).click();
  await expect(page.getByRole("heading", { name: "Prepare launch notes" })).toBeVisible();
  await page.getByRole("button", { name: "Delete card: Prepare launch notes", exact: true }).click();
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

test("moves a card with the keyboard", async ({ page }) => {
  await page.goto("/");
  const moveButton = page.getByRole("button", { name: "Move card: Map the customer journey" });
  await moveButton.focus();
  await moveButton.press("Enter");
  await page.keyboard.press("Tab");
  const destination = page.getByRole("button", { name: "Move Map the customer journey to To do" });
  await expect(destination).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "To do column" }).getByRole("heading", { name: "Map the customer journey" })).toBeVisible();
});

test("wraps the five columns without page-level horizontal scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const columns = page.locator(".column");
  await expect(columns).toHaveCount(5);
  const positions = await columns.evaluateAll((elements) => elements.map((element) => {
    const rect = element.getBoundingClientRect();
    return { left: rect.left, top: rect.top };
  }));
  expect(new Set(positions.map((position) => position.left)).size).toBe(1);
  expect(new Set(positions.map((position) => position.top)).size).toBe(5);
  expect(await page.locator("html").evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(375);
});

test("keeps primary controls large and visibly labelled", async ({ page }) => {
  await page.goto("/");
  const deleteButton = page.getByRole("button", { name: "Delete card: Map the customer journey" });
  const addButton = page.getByRole("button", { name: "Add a card" }).first();
  const moveButton = page.getByRole("button", { name: "Move card: Map the customer journey" });
  await expect(deleteButton).toContainText("Delete");
  for (const control of [deleteButton, addButton, moveButton, page.getByRole("button", { name: "Display" })]) {
    expect((await control.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
});

