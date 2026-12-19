import { expect, test } from "@playwright/test";

test("a new person reaches three Dinner or date looks", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Laya" })).toBeVisible();
  await page.getByRole("button", { name: "Start layering" }).click();
  await expect(
    page.getByRole("heading", { name: "Start layering" }),
  ).toBeVisible();

  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByRole("button", { name: "Send code" }).click();
  await expect(page).toHaveURL(/\/auth\/code$/);
  await expect(page.getByText(/ada@example.com/)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Enter your code" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Enter your code" }),
  ).toBeVisible();
  await page.getByLabel("Digit 1 of 6").fill("123456");
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText("Dress style")).toBeVisible();

  await page.getByLabel("Women's Wear").check();
  await page.getByLabel("Wool").check();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Upload" })).toBeVisible();
  await expect(page.getByText("0 of 5")).toBeVisible();

  await page.getByRole("button", { name: "Use sample photos" }).click();
  await expect(page.getByText("5 photos")).toBeVisible();
  await expect(page.getByText("Type:").first()).toBeVisible();
  await expect(page.getByText("shirt", { exact: true })).toBeVisible();
  await expect(page.getByText("tie", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Generate looks" }).click();

  await expect(
    page.getByRole("heading", { name: "What are you dressing for?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Dinner or date" }).click();
  const card = page.getByRole("article");
  await expect(page.getByRole("heading", { name: "Layer idea" })).toBeVisible();
  await expect(card.getByText("Dinner or date")).toBeVisible();
  await expect(card.getByText("sage shirt", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Next look" }).click();
  await expect(card.getByText("cream t-shirt")).toBeVisible();
  await page.getByRole("button", { name: "Next look" }).click();
  await expect(card.getByText("sage shirt", { exact: true })).toBeVisible();
  await expect(card.getByText("beige coat", { exact: true })).toBeVisible();
  await expect(card.getByText(/wool/i)).toHaveCount(0);
});
