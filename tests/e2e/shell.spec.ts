import { expect, test } from "@playwright/test";

test("the app shell responds", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Layering" })).toBeVisible();
});
