import { expect, test } from "@playwright/test";

test.describe("BookShelf primary flow", () => {
  test("walks hero -> streaming AI chat tool result -> mid-stream error recovery -> key screens", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    // 1. Capstone hub with custom GLSL hero -> AI Chat
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: /bookshelf — discover, read & build with ai/i,
      })
    ).toBeVisible();

    await page.getByRole("link", { name: /open ai chat/i }).click();
    await expect(page).toHaveURL(/\/chat$/);

    // 2. Happy path: streaming tool call renders structured reading plan + chart
    await page
      .getByRole("button", { name: /build me a 4-week frontend & ai reading plan/i })
      .click();

    await expect(page.getByText(/4-week roadmap/i)).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      page.getByRole("img", { name: /reading hours per week/i })
    ).toBeVisible();

    // No console errors during happy path
    expect(consoleErrors).toEqual([]);

    // 3. Handled mid-stream failure renders recovery card + Retry button
    await page.getByRole("button", { name: /new chat/i }).click();
    await page
      .getByRole("button", { name: /simulate mid-stream error/i })
      .click();

    await expect(
      page.getByRole("alert").filter({ hasText: /stream interrupted/i })
    ).toBeVisible({ timeout: 15_000 });
    await expect(
      page.getByRole("button", { name: /retry last message/i })
    ).toBeVisible();

    // 4. Secondary capstone screens load cleanly
    await page.goto("/books");
    await expect(
      page.getByRole("heading", { name: /discover books/i })
    ).toBeVisible();

    await page.goto("/books/clean-code");
    await expect(
      page.getByRole("heading", { name: /clean code/i })
    ).toBeVisible();

    await page.goto("/settings");
    await expect(
      page.getByRole("heading", { name: /^settings$/i })
    ).toBeVisible();

    await page.goto("/playground");
    await expect(
      page.getByRole("heading", { name: /w3c apg accessibility playground/i })
    ).toBeVisible();

    await page.goto("/buttons");
    await expect(
      page.getByRole("heading", { name: /buttons with a brain/i })
    ).toBeVisible();

    await page.goto("/3d");
    await expect(
      page.getByRole("heading", { name: /interactive 3d book configurator/i })
    ).toBeVisible();
  });
});
