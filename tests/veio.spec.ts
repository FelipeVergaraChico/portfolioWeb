import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) {
  test("Veio, navegação, montagem e orçamento " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() =>
      localStorage.setItem("portfolio-language", "pt"),
    );
    await page.goto("/");
    await page.getByRole("link", { name: "Abrir Veio" }).click();
    await expect(page).toHaveURL(/\/veio$/);
    await page.reload();
    await expect(page).toHaveTitle("Veio | Felipe Vergara");
    await page.getByLabel("Próximo ambiente").click();
    await expect(page.locator(".v-pictures .active")).toHaveAttribute(
      "alt",
      "Cozinha Jardim",
    );
    await page.getByRole("link", { name: "Role para explorar" }).click();
    await expect(page.locator(".v-stage")).toBeInViewport({ ratio: 0.95 });
    await expect(page.locator("canvas")).toHaveJSProperty("hidden", false);
    await expect
      .poll(() => page.locator("canvas").evaluate((c) => c.width))
      .toBeGreaterThan(300);
    for (const [progress, name] of [
      [0.48, "O encaixe."],
      [0.83, "O gesto."],
      [0, "O traço."],
    ] as const) {
      await page
        .locator("#processo")
        .evaluate(
          (el, t) =>
            window.scrollTo({
              top:
                el.getBoundingClientRect().top +
                scrollY +
                (el.clientHeight - innerHeight) * t,
              behavior: "instant",
            }),
          progress,
        );
      await expect(page.locator(".v-chapter h2")).toHaveText(name);
    }
    await page.locator(".v-timeline a").click();
    await page.getByRole("button", { name: /Suíte Horizonte/ }).click();
    await page.getByText("Quero um projeto assim").click();
    await expect(page.getByRole("combobox")).toHaveValue("Quarto");
    await page.getByRole("textbox").fill("Armário 2 m & portas");
    const link = new URL(
      (await page
        .getByRole("link", { name: "Falar no WhatsApp" })
        .getAttribute("href"))!,
    );
    expect(link.hostname).toBe("wa.me");
    expect(link.searchParams.get("text")).toContain(
      "Quarto. Armário 2 m & portas",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
test("Veio sem WebGL e com movimento reduzido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string, ...args: unknown[]) {
        return type === "webgl2"
          ? null
          : Reflect.apply(original, this, [type, ...args]);
      },
    });
  });
  await page.goto("/veio");
  await page.locator(".v-bottom a").click();
  const image = page.locator(".v-model img");
  await expect(image).toBeVisible();
  await expect
    .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(300);
  await page.locator(".v-timeline button").last().click();
  await expect(image).toHaveAttribute("src", /etapa2.webp$/);
});
