import { test, expect } from "@playwright/test";

test.describe("Parcours Métier Complet", () => {
  test.beforeEach(async ({ page }) => {
    const email = process.env.TEST_ADMIN_EMAIL;
    const password = process.env.TEST_ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error(
        "❌ Les identifiants de test sont manquants dans .env.test",
      );
    }

    await page.goto("/");
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', password);

    await Promise.all([
      page.waitForURL("**/dashboard", { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);

    await page.waitForLoadState("networkidle");
  });

  test("doit créer un client, un devis, l'accepter et le convertir en facture", async ({
    page,
  }) => {
    test.setTimeout(120000);
    const uniqueId = Date.now();
    const clientName = `Client E2E ${uniqueId}`;

    // ==========================================
    // 1. CRÉATION DU CLIENT
    // ==========================================
    await page.goto("/clients");

    // On clique sur le lien (et non plus un bouton de modale)
    await page.getByRole("link", { name: "+ Nouveau Client" }).click();
    await page.waitForURL("**/clients/new");

    await page.locator('input[name="name"]').fill(clientName);
    await page.locator('input[name="email"]').fill(`e2e-${uniqueId}@test.com`);
    await page.getByRole("button", { name: "Enregistrer le client" }).click();

    // On attend le retour sur la liste
    await page.waitForURL("**/clients");
    await expect(page.getByText(clientName).first()).toBeVisible({
      timeout: 10000,
    });

    // ==========================================
    // 2. CRÉATION DU DEVIS
    // ==========================================
    await page.goto("/quotes/new");

    await page.getByRole("combobox").first().click();
    await page.getByRole("option", { name: clientName }).click();

    await page
      .locator('input[placeholder="Ex: Création de site web"]')
      .first()
      .fill("Prestation E2E");
    await page.locator('input[placeholder="0.00"]').first().fill("1000");
    await page.getByRole("button", { name: "Enregistrer le devis" }).click();

    await page.waitForURL("**/quotes", { timeout: 15000 });

    // ==========================================
    // 3. ACCEPTATION DU DEVIS
    // ==========================================
    // On change le statut directement sur la carte AVANT d'ouvrir la modale
    const statusBtn = page
      .locator('button:has-text("Brouillon"), button:has-text("Envoyé")')
      .first();
    await expect(statusBtn).toBeVisible({ timeout: 10000 });
    await statusBtn.click();

    // On sélectionne "Accepté"
    await page.getByRole("menuitem", { name: "Accepté" }).click();

    // Maintenant on ouvre la modale en cliquant sur le texte du client
    await page.getByText(clientName).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible({ timeout: 10000 });

    // ==========================================
    // 4. CONVERSION EN FACTURE
    // ==========================================
    // On attend que le bouton de conversion apparaisse DANS la modale
    const convertBtn = dialog.getByRole("button", {
      name: "Convertir en Facture",
    });
    await expect(convertBtn).toBeVisible({ timeout: 15000 });
    await convertBtn.click();

    // On attend d'être redirigé vers la LISTE des factures
    await page.waitForURL("**/invoices", { timeout: 15000 });

    // ==========================================
    // 5. VÉRIFICATION DE LA FACTURE
    // ==========================================
    // On clique sur la carte de la facture pour l'ouvrir
    await page.getByText(clientName).first().click();
    await expect(dialog).toBeVisible({ timeout: 10000 });

    // On vérifie le Total TTC dans la modale (1000 + 20% = 1200)
    const totalTTCSection = dialog
      .locator("div")
      .filter({ hasText: /^Total TTC/ })
      .last();
    await expect(totalTTCSection).toBeVisible({ timeout: 10000 });

    const totalText = (await totalTTCSection.innerText()).replace(/\s/g, "");
    expect(totalText).toMatch(/1200[.,]00/);
  });
});
