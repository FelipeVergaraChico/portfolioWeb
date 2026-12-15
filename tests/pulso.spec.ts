import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) {
  test("Pulso treino, áudio e planos " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() =>
      localStorage.setItem("portfolio-language", "pt"),
    );
    await page.goto("/");
    await page.getByRole("link", { name: "Abrir Pulso" }).click();
    await expect(page).toHaveURL(/\/pulso$/);
    await page.reload();
    await expect(page).toHaveTitle("Pulso | Felipe Vergara");
    const audio = page.locator("audio");
    await expect(audio).toHaveJSProperty("paused", true);
    await page.getByRole("button", { name: "Tocar trilha" }).click();
    await expect
      .poll(() => audio.evaluate((el) => el.currentTime))
      .toBeGreaterThan(0);
    await page.getByRole("button", { name: "Pausar trilha" }).click();
    await expect(audio).toHaveJSProperty("paused", true);
    if (width < 800) await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("link", { name: "O treino", exact: true }).click();
    await expect(page.locator(".pu-stage")).toBeInViewport({ ratio: 0.95 });
    for (const [label, title] of [
      ["Musculação", "Encontre sua força."],
      ["Mobilidade", "Tempo de respirar."],
      ["Aquecimento", "O primeiro passo."],
    ]) {
      await page.getByRole("button", { name: label }).click();
      await expect(page.locator(".pu-caption h2")).toHaveText(title);
      await expect
        .poll(() =>
          page
            .locator(".pu-orbit figure[aria-hidden=false]")
            .evaluate((el) => getComputedStyle(el).opacity),
        )
        .toBe("1");
    }
    await page.locator(".pu-chapters a").click();
    await page.locator(".pu-option").filter({ hasText: "Completo" }).click();
    await expect(page.getByRole("combobox")).toHaveValue("2");
    await page.getByRole("button", { name: "Noite" }).click();
    const url = new URL(
      (await page
        .getByRole("link", { name: "Continuar no WhatsApp" })
        .getAttribute("href"))!,
    );
    expect(url.hostname).toBe("wa.me");
    expect(url.searchParams.get("text")).toContain("plano Completo");
    expect(url.searchParams.get("text")).toContain("período da noite");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
test("Pulso navegação com movimento reduzido e aula grátis", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/pulso");
  await page.getByRole("link", { name: "Experimentar grátis" }).click();
  await expect(page.getByRole("combobox")).toHaveValue("0");
  await expect(page.locator("#contato")).toBeInViewport();
  await page.getByRole("link", { name: "Voltar ao portfólio" }).click();
  await expect(page).toHaveURL(/\/$/);
});
