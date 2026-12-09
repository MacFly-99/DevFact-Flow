import { describe, it, expect } from "vitest";
import { ClientSchema, ExpenseSchema } from "@/lib/validations";

describe("Unit: Zod Validations", () => {
  describe("ClientSchema", () => {
    it("doit valider un client correct", () => {
      const validClient = {
        name: "Jean Dupont",
        email: "jean@example.com",
        phone: "0612345678",
      };
      expect(ClientSchema.safeParse(validClient).success).toBe(true);
    });

    it("doit rejeter un email invalide", () => {
      const invalidClient = { name: "Jean", email: "pas-un-email" };
      expect(ClientSchema.safeParse(invalidClient).success).toBe(false);
    });

    it("doit rejeter un nom trop court (vide)", () => {
      const invalidClient = { name: "", email: "jean@example.com" };
      expect(ClientSchema.safeParse(invalidClient).success).toBe(false);
    });
  });

  describe("ExpenseSchema", () => {
    it("doit valider une dépense correcte", () => {
      const validExpense = {
        description: "Abonnement Vercel",
        montant: 20,
        categorie: "Infra",
        date: "2026-12-09",
      };
      expect(ExpenseSchema.safeParse(validExpense).success).toBe(true);
    });

    it("doit rejeter un montant négatif", () => {
      const invalidExpense = {
        description: "Test",
        montant: -50,
        categorie: "Test",
        date: "2026-12-09",
      };
      expect(ExpenseSchema.safeParse(invalidExpense).success).toBe(false);
    });
  });
});
