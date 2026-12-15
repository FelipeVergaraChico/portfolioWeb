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
test("monta e desmonta o bolo ao rolar", async ({ page }) => {
  await page.goto("/amora");
  await page.getByRole("link", { name: "O bolo", exact: true }).click();
  const track = page.locator("#camadas");
  await expect(page.locator(".am-stage")).toBeInViewport({ ratio: 0.95 });
  await expect
    .poll(() =>
      page
        .locator(".am-cake canvas")
        .evaluate((canvas: HTMLCanvasElement) => canvas.width),
    )
    .toBeGreaterThan(300);
  for (const [fraction, heading] of [
    [0.23, "Creme e geleia."],
    [0.6, "Mais uma camada."],
    [1, "O toque final."],
    [0, "Pão de ló."],
  ] as const) {
    await track.evaluate(
      (el, t) =>
        window.scrollTo({
          top:
            scrollY +
            el.getBoundingClientRect().top +
            t * (el.clientHeight - innerHeight),
          behavior: "instant",
        }),
      fraction,
    );
    await expect(track.locator("h2")).toHaveText(heading);
  }
  await track.getByRole("button", { name: "Finalização" }).click();
  await expect(track.locator("h2")).toHaveText("O toque final.");
});
test("mostra etapas estáticas sem WebGL no celular", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/cake.ts*", (route) => route.abort());
  await page.goto("/amora");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "O bolo", exact: true }).click();
  for (const name of ["Massa", "Recheio", "Camadas", "Finalização"]) {
    await page.getByRole("button", { name, exact: true }).click();
    const image = page.locator(".am-cake img");
    await expect(image).toHaveAttribute("alt", name);
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(300);
  }
});
