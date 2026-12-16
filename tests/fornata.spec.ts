import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) {
  test("Fornata do preparo ao pedido " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() =>
      localStorage.setItem("portfolio-language", "pt"),
    );
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto("/");
    await page.getByRole("link", { name: "Abrir Fornata" }).click();
    await expect(page).toHaveURL(/\/fornata$/);
    await page.reload();
    await expect(page).toHaveTitle("Fornata | Felipe Vergara");
    await page.getByRole("link", { name: "Veja o preparo" }).click();
    await expect(page.locator(".fo-stage")).toBeInViewport({ ratio: 0.95 });
    await expect
      .poll(() =>
        page
          .locator(".fo-stage canvas")
          .evaluate((c: HTMLCanvasElement) => c.width),
      )
      .toBeGreaterThan(300);
    const track = page.locator("#preparo");
    for (const [t, name] of [
      [0.23, "Molho"],
      [0.39, "Queijo"],
      [0.532, "Manjericão"],
      [0.79, "Forno"],
      [1, "Pronta"],
      [0, "Massa"],
    ] as const) {
      await track.evaluate(
        (el, t) =>
          window.scrollTo({
            top:
              scrollY +
              el.getBoundingClientRect().top +
              (el.clientHeight - innerHeight) * t,
            behavior: "instant",
          }),
        t,
      );
      await expect(
        track.getByRole("button", { name, exact: true }),
      ).toHaveAttribute("aria-current", "step");
      if (t === 0.79)
        await expect(page.locator(".fo-oven")).toHaveCSS("opacity", "1");
    }
    await page.getByRole("link", { name: "Ir ao cardápio" }).click();
    await page.getByLabel("Adicionar Margherita", { exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Adicionar mais uma Margherita").click();
    await expect(dialog).toContainText("Total R$ 124,00");
    await dialog.getByLabel("Remover uma Margherita").click();
    await page.keyboard.press("Escape");
    await page.getByLabel("Adicionar Diavola", { exact: true }).click();
    await expect(dialog).toContainText("Total R$ 134,00");
    const link = new URL(
      (await dialog
        .getByRole("link", { name: "Continuar no WhatsApp" })
        .getAttribute("href"))!,
    );
    expect(link.hostname).toBe("wa.me");
    expect(link.searchParams.get("text")).toContain(
      "1 × Margherita\n1 × Diavola",
    );
    expect(errors).toEqual([]);
  });
}
test("Fornata sem WebGL com movimento reduzido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/pizza.ts*", (route) => route.abort());
  await page.goto("/fornata");
  await page.getByRole("link", { name: "Veja o preparo" }).click();
  for (const [index, name] of [
    "Massa",
    "Molho",
    "Queijo",
    "Manjericão",
    "Forno",
    "Pronta",
  ].entries()) {
    await page.getByRole("button", { name, exact: true }).click();
    const img = page.locator(".fo-fallback");
    await expect(img).toHaveAttribute("alt", name);
    await expect(img).toHaveAttribute(
      "src",
      "/images/fornata/passo" + index + ".webp",
    );
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(300);
  }
  await page.getByRole("link", { name: "Voltar ao portfólio" }).click();
  await expect(page).toHaveURL(/\/$/);
});
