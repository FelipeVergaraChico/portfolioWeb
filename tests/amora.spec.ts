import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) {
  test("Amora vitrine e sacola " + width, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 844 });
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.addInitScript(() =>
      localStorage.setItem("portfolio-language", "pt"),
    );
    await page.goto("/");
    await page.getByRole("link", { name: "Abrir Amora" }).click();
    await expect(page).toHaveURL(/\/amora$/);
    await page.reload();
    await expect(page).toHaveTitle("Amora | Felipe Vergara");
    await page.getByLabel("Próximo doce").click();
    await page.getByRole("link", { name: "Torta de chocolate" }).click();
    await page.getByLabel("Adicionar Torta de chocolate").click();
    const modal = page.getByRole("dialog");
    await modal.getByLabel(/Adicionar uma/).click();
    await expect(modal).toContainText("Total R$ 52,00");
    await modal.getByText("Copiar pedido").click();
    await expect(modal).toContainText("Pedido copiado!");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "2 × Torta de chocolate",
    );
    await modal.getByLabel(/Remover uma/).click();
    await expect(modal).toContainText("Total R$ 26,00");
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
