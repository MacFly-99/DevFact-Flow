import { test, expect } from "@playwright/test";

test.describe("Authentification & Sécurité", () => {
  test("doit rediriger vers l'accueil si on essaie d'accéder au dashboard sans être connecté", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL("/"); // Doit nous renvoyer au login
  });

  test("doit se connecter avec succès et accéder au dashboard", async ({
    page,
  }) => {
    const email = process.env.TEST_ADMIN_EMAIL;
    const password = process.env.TEST_ADMIN_PASSWORD;
    if (!email || !password)
      throw new Error("Identifiants de test manquants dans .env.test");

    await page.goto("/");

    // Remplissage du formulaire
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', password);

    // Clic et attente de la redirection
    await Promise.all([
      page.waitForURL("**/dashboard", { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);

    // Vérification qu'on est bien arrivé
    await expect(page.locator("h1")).toContainText("Bonjour");
  });
});
