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

    // On attend la redirection vers le dashboard
    await Promise.all([
      page.waitForURL("**/dashboard", { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);

    // On laisse le dashboard finir de charger (évite de couper le stream Next.js
    // en navigant trop vite, ce qui génère les erreurs "destination stream errored")
    await page.waitForLoadState("networkidle");
  });

  test("doit créer un client, un devis, l'accepter et le convertir en facture", async ({
    page,
  }) => {
    test.setTimeout(120000); // On laisse 2 minutes (c'est un parcours long)

    const uniqueId = Date.now();
    const clientName = `Client E2E ${uniqueId}`;
    const quoteDescription = `Prestation E2E ${uniqueId}`;

    // ==========================================
    // 1. CRÉATION DU CLIENT
    // ==========================================
    await page.goto("/clients");
    await page.getByRole("button", { name: "+ Nouveau Client" }).click();

    await page.locator('input[name="name"]').fill(clientName);
    await page.locator('input[name="email"]').fill(`e2e-${uniqueId}@test.com`);
    await page.getByRole("button", { name: "Enregistrer le client" }).click();

    // On vérifie que le client apparaît bien dans la liste
    await expect(page.getByText(clientName).first()).toBeVisible({
      timeout: 10000,
    });

    // ==========================================
    // 2. CRÉATION DU DEVIS
    // ==========================================
    await page.goto("/quotes/new");

    // Sélection du client
    await page.getByRole("combobox").first().click();
    await page.getByRole("option", { name: clientName }).click();

    // Remplissage de la ligne de devis (1000€ HT)
    await page
      .locator('input[placeholder="Ex: Création de site web"]')
      .first()
      .fill(quoteDescription);
    await page.locator('input[placeholder="0.00"]').first().fill("1000");

    // Enregistrement
    await page.getByRole("button", { name: "Enregistrer le devis" }).click();

    // On attend d'être redirigé vers la liste des devis
    await page.waitForURL("**/quotes", { timeout: 15000 });

    // ==========================================
    // 3. ACCEPTATION DU DEVIS
    // ==========================================
    // On clique sur le devis qu'on vient de créer
    const quoteCard = page.locator("a").filter({ hasText: clientName }).first();
    await expect(quoteCard).toBeVisible({ timeout: 10000 });
    await quoteCard.click();

    // On attend d'être sur la page de détails du devis
    await page.waitForURL(/\/quotes\/.+/, { timeout: 15000 });

    // On clique sur le menu déroulant du statut (qui est actuellement DRAFT ou SENT)
    const statusDropdown = page
      .locator('button:has-text("DRAFT"), button:has-text("SENT")')
      .first();
    await expect(statusDropdown).toBeVisible({ timeout: 10000 });
    await statusDropdown.click();

    // On sélectionne "ACCEPTED"
    await page.getByRole("menuitem", { name: "ACCEPTED" }).click();

    // SÉCURITÉ : On attend que le bouton de conversion apparaisse (preuve que le statut est mis à jour)
    const convertBtn = page.getByRole("button", {
      name: "Convertir en Facture",
    });
    await expect(convertBtn).toBeVisible({ timeout: 15000 });

    // ==========================================
    // 4. CONVERSION EN FACTURE
    // ==========================================
    await convertBtn.click();

    // On attend d'être redirigé vers la page de la facture
    await page.waitForURL(/\/invoices\/.+/, { timeout: 15000 });

    // ==========================================
    // 5. VÉRIFICATION DE LA FACTURE
    // ==========================================
    // On vérifie le titre
    await expect(
      page.getByRole("heading", { name: /Facture/i }).first(),
    ).toBeVisible();

    // On vérifie les calculs (Total HT = 1000, TVA = 200, TTC = 1200)
    // On cible la zone des totaux en bas de la page
    const totalTTCSection = page
      .locator("div")
      .filter({ hasText: /^Total TTC/ })
      .last();

    await expect(totalTTCSection).toBeVisible({ timeout: 10000 });

    // On ignore le format d'affichage : "1200.00 €", "1 200,00 €", espaces insécables...
    const totalText = (await totalTTCSection.innerText()).replace(/\s/g, "");
    expect(totalText).toMatch(/1200[.,]00/);
  });
});
