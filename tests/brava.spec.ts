import { test, expect } from "@playwright/test";

for (const width of [390, 1440]) {
  test("Brava navegação e WhatsApp " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() =>
      localStorage.setItem("portfolio-language", "pt"),
    );
    await page.goto("/");
    await page.getByRole("link", { name: "Abrir Brava" }).click();
    await expect(page).toHaveURL(/\/brava$/);
    await page.reload();
    await expect(page).toHaveTitle("Brava | Felipe Vergara");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Corte de respeito",
    );
    if (width < 850) await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("button", { name: "A Brava" }).click();
    const active = page.locator(".br-shot[aria-hidden=false]");
    await expect(active).toContainText("A chegada");
    await expect
      .poll(() => active.evaluate((e) => e.style.getPropertyValue("--wipe")))
      .toBe("1");
    await page.getByLabel("Próxima cena").click();
    await expect(active).toContainText("O corte");
    await page.locator(".br-film").evaluate((el) =>
      window.scrollTo({
        top: el.clientHeight - innerHeight,
        behavior: "instant",
      }),
    );
    await expect(active).toContainText("O resultado");
    await page.getByRole("link", { name: "Ver serviços" }).click();
    await page
      .getByRole("link", { name: "Agendar Corte + barba", exact: true })
      .click();
    await expect(page.getByRole("combobox", { name: "Serviço" })).toHaveValue(
      "2",
    );
    await page.getByRole("button", { name: "Tarde", exact: true }).click();
    const url = new URL(
      (await page
        .getByRole("link", { name: "Abrir WhatsApp" })
        .getAttribute("href"))!,
    );
    expect(url.hostname).toBe("wa.me");
    expect(url.searchParams.get("text")).toContain(
      "corte + barba (R$ 100). Período: Tarde",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
test("Brava permite navegar sem transições e voltar ao portfólio", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/brava");
  await page.getByLabel("Cena anterior").click();
  await expect(page.locator(".br-shot[aria-hidden=false]")).toContainText(
    "O resultado",
  );
  await page.getByLabel("Próxima cena").click();
  await page.getByRole("link", { name: "Agendar horário" }).click();
  await expect(page.locator("#contato")).toBeInViewport();
  await page.getByRole("link", { name: "Voltar ao portfólio" }).click();
  await expect(page).toHaveURL(/\/$/);
});
