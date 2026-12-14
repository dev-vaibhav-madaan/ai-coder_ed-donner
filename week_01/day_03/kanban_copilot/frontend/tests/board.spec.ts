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

test("supports warm light and soft-charcoal dark themes", async ({ page }) => {
  for (const [colorScheme, expectedBackground, expectedForeground] of [
    ["light", "rgb(246, 244, 238)", "rgb(26, 36, 51)"],
    ["dark", "rgb(28, 31, 36)", "rgb(216, 222, 233)"],
  ] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");

    const themeColors = await page.locator("main").evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        background: style.backgroundColor,
        color: style.color,
      };
    });
    expect(themeColors).toEqual({
      background: expectedBackground,
      color: expectedForeground,
    });

    const detailTypography = await page
      .locator(".card-detail")
      .first()
      .evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          fontWeight: style.fontWeight,
          lineHeightRatio: parseFloat(style.lineHeight) / parseFloat(style.fontSize),
          letterSpacingRatio:
            parseFloat(style.letterSpacing) / parseFloat(style.fontSize),
        };
      });
    expect(detailTypography.fontWeight).toBe("500");
    expect(detailTypography.lineHeightRatio).toBeCloseTo(1.55);
    expect(detailTypography.letterSpacingRatio).toBeCloseTo(0.015);
  }
});

test("follows reduced-motion preference and provides an override switch", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await page.getByRole("button", { name: "Display" }).click();
  const toggle = page.getByRole("switch", { name: "Reduce motion" });
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("main")).toHaveClass(/reduce-motion/);

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await expect(page.locator("main")).not.toHaveClass(/reduce-motion/);
  await expect(page.locator("html")).toHaveAttribute(
    "data-motion-override",
    "full",
  );

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("main")).toHaveClass(/reduce-motion/);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await page.getByRole("button", { name: "Display" }).click();
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("main")).toHaveClass(/reduce-motion/);
});

test("provides the Display settings controls", async ({ page }) => {
  await page.goto("/");

  const trigger = page.getByRole("button", { name: "Display" });
  await trigger.click();
  const popover = page.getByRole("dialog", { name: "Display settings" });
  await expect(popover).toBeVisible();
  await expect(popover.getByRole("radio")).toHaveCount(4);
  await expect(
    popover.getByRole("radio", { name: "Astigmatism" }),
  ).toBeChecked();

  await popover.getByRole("radio", { name: "High contrast" }).check();
  await expect(
    popover.getByRole("radio", { name: "High contrast" }),
  ).toBeChecked();

  await popover.getByLabel("Colour-blind safe").check();
  await expect(popover.getByLabel("Text size")).toHaveValue("100");
  await popover.getByLabel("Text size").press("End");
  await expect(popover.getByLabel("Text size")).toHaveValue("150");
  await expect(popover.locator("output")).toHaveText("150%");
  await expect(page.locator("html")).toHaveCSS("font-size", "24px");

  await popover.getByLabel("Larger text and layout").check();
  await expect(popover.locator("output")).toHaveText("180%");
  await expect(page.locator("html")).toHaveCSS("font-size", "28.8px");

  await page.keyboard.press("Escape");
  await expect(popover).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("reflows columns and keeps card actions readable at large text sizes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Display" }).click();
  await page.getByLabel("Text size").press("End");
  await expect(page.locator("html")).toHaveCSS("font-size", "24px");

  const columnPositions = await page
    .locator("section[aria-label$='column']")
    .evaluateAll((columns) =>
      columns.map((column) => {
        const { left, top } = column.getBoundingClientRect();
        return { left, top };
      }),
    );
  expect(new Set(columnPositions.map(({ left }) => left)).size).toBe(1);
  expect(
    await page.locator("html").evaluate((element) => element.scrollWidth),
  ).toBeLessThanOrEqual(375);

  const deleteButton = page.getByRole("button", {
    name: "Delete Plan product launch",
    exact: true,
  });
  await expect(deleteButton).toBeVisible();
  const deleteBounds = await deleteButton.boundingBox();
  expect(deleteBounds?.height).toBeGreaterThanOrEqual(44);
  expect(await deleteButton.innerText()).toContain("Delete");

  const addButton = page
    .getByRole("region", { name: "Backlog column" })
    .getByRole("button", { name: "Add card" });
  const addBounds = await addButton.boundingBox();
  expect(addBounds?.height).toBeGreaterThanOrEqual(44);
});

test("Default restores the original design and clears visual adjustments", async ({
  page,
}) => {
  await page.emulateMedia({
    colorScheme: "dark",
    reducedMotion: "no-preference",
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Display" }).click();

  const popover = page.getByRole("dialog", { name: "Display settings" });
  await popover.getByLabel("Text size").press("End");
  await popover.getByLabel("Larger text and layout").check();
  await popover.getByLabel("Colour-blind safe").check();
  await popover.getByRole("switch", { name: "Reduce motion" }).click();

  await popover.getByRole("radio", { name: "Default" }).check();

  await expect(page.locator("main")).toHaveClass(/theme-default/);
  await expect(page.locator("main")).toHaveCSS(
    "background-color",
    "rgb(253, 253, 253)",
  );
  await expect(page.locator("main")).toHaveCSS("color", "rgb(3, 33, 71)");
  await expect(page.locator("html")).toHaveCSS("font-size", "16px");
  await expect(popover.getByLabel("Text size")).toHaveValue("100");
  await expect(popover.getByLabel("Larger text and layout")).not.toBeChecked();
  await expect(popover.getByLabel("Colour-blind safe")).not.toBeChecked();
  await expect(
    popover.getByRole("switch", { name: "Reduce motion" }),
  ).toHaveAttribute("aria-checked", "false");
});

test("High contrast uses 7:1 text contrast, 2px borders, and a thick focus ring", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Display" }).click();
  const popover = page.getByRole("dialog", { name: "Display settings" });
  await popover.getByRole("radio", { name: "High contrast" }).check();
  await expect(page.locator("main")).toHaveCSS(
    "background-color",
    "rgb(253, 253, 253)",
  );
  await expect(page.locator(".card-surface").first()).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await expect(page.locator(".column-surface").first()).toHaveCSS(
    "background-color",
    "rgb(247, 248, 250)",
  );

  const minimumContrast = await page.locator("main").evaluate((main) => {
    const styles = getComputedStyle(main);
    const readColor = (token: string) => {
      const hex = styles.getPropertyValue(token).trim().slice(1);
      return hex.length === 3
        ? hex
            .split("")
            .map((channel) => channel + channel)
            .join("")
        : hex;
    };
    const luminance = (hex: string) => {
      const channels = [0, 2, 4].map((offset) => {
        const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
        return value <= 0.04045
          ? value / 12.92
          : ((value + 0.055) / 1.055) ** 2.4;
      });
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    };
    const ratio = (foreground: string, background: string) => {
      const values = [luminance(foreground), luminance(background)].sort(
        (a, b) => b - a,
      );
      return (values[0] + 0.05) / (values[1] + 0.05);
    };
    const textColors = [
      "--foreground",
      "--muted",
      "--detail",
      "--accent-blue",
      "--accent-purple",
    ].map(readColor);
    const surfaces = [
      "--background",
      "--surface",
      "--surface-raised",
      "--surface-muted",
    ].map(readColor);
    const ratios = textColors.flatMap((text) =>
      surfaces.map((surface) => ratio(text, surface)),
    );
    ratios.push(
      ratio(readColor("--accent-button-text"), readColor("--accent-purple")),
    );
    return Math.min(...ratios);
  });
  expect(minimumContrast).toBeGreaterThanOrEqual(7);

  const borderStyles = await page.locator("main").evaluate((main) =>
    [
      ".app-header",
      ".column-surface",
      ".card-surface",
      ".display-popover",
      ".display-option",
      "button",
    ].map((selector) => {
      const element = main.querySelector(selector);
      if (!element) throw new Error(`Missing high contrast element: ${selector}`);
      const style = getComputedStyle(element);
      return [style.borderTopWidth, style.borderTopStyle];
    }),
  );
  expect(borderStyles).toEqual(
    Array.from({ length: 6 }, () => ["2px", "solid"]),
  );

  await page.keyboard.press("Escape");
  const trigger = page.getByRole("button", { name: "Display" });
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveCSS("outline-width", "4px");

  await page
    .getByRole("region", { name: "Backlog column" })
    .getByRole("button", { name: "Add card" })
    .click();
  await expect(page.getByLabel("Card title")).toHaveCSS("border-top-width", "2px");
  await expect(page.getByLabel("Card title")).toHaveCSS("border-top-style", "solid");
});

test("Light sensitive uses dim dark surfaces and muted off-white text", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Display" }).click();
  await page
    .getByRole("dialog", { name: "Display settings" })
    .getByRole("radio", { name: "Light sensitive (dim)" })
    .check();

  const theme = await page.locator("main").evaluate((main) => {
    const style = getComputedStyle(main);
    return {
      className: main.className,
      background: style.backgroundColor,
      foreground: style.color,
      colorScheme: style.colorScheme,
      surface: style.getPropertyValue("--surface").trim(),
      raisedSurface: style.getPropertyValue("--surface-raised").trim(),
      accentBlue: style.getPropertyValue("--accent-blue").trim(),
      accentPurple: style.getPropertyValue("--accent-purple").trim(),
    };
  });

  expect(theme.className).toContain("theme-light-sensitive");
  expect(theme.background).toBe("rgb(37, 40, 44)");
  expect(theme.foreground).toBe("rgb(227, 222, 213)");
  expect(theme.colorScheme).toBe("dark");
  expect(theme.surface).not.toBe("#000000");
  expect(theme.raisedSurface).not.toBe("#ffffff");
  expect(theme.accentBlue).toBe("#a0bdc9");
  expect(theme.accentPurple).toBe("#c4b1ca");
});

test("Colour-blind safe uses Okabe-Ito dots and visible column shapes and names", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Display" }).click();
  await page.getByLabel("Colour-blind safe").check();

  const expectedMarkers = [
    ["backlog", "Backlog", "rgb(230, 159, 0)"],
    ["todo", "To do", "rgb(86, 180, 233)"],
    ["progress", "In progress", "rgb(0, 158, 115)"],
    ["review", "Review", "rgb(213, 94, 0)"],
    ["done", "Done", "rgb(0, 114, 178)"],
  ] as const;

  for (const [id, title, color] of expectedMarkers) {
    const column = page.getByRole("region", { name: `${title} column` });
    await expect(column.getByRole("button", { name: title, exact: true })).toBeVisible();
    await expect(page.getByTestId(`column-dot-${id}`)).toHaveCSS(
      "background-color",
      color,
    );
    await expect(page.getByTestId(`column-icon-${id}`)).toBeVisible();
  }

  await page.getByLabel("Colour-blind safe").uncheck();
  await expect(page.getByTestId("column-dot-backlog")).toHaveCSS(
    "background-color",
    "rgb(236, 173, 10)",
  );
});
