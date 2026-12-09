import { describe, it, expect } from "vitest";
import { calculateTTC } from "@/lib/utils";

describe("Unit: calculateTTC", () => {
  it("doit calculer le TTC correctement avec 20% de TVA", () => {
    expect(calculateTTC(100, 20)).toBe(120);
  });

  it("doit retourner le prix HT si la TVA est de 0%", () => {
    expect(calculateTTC(150, 0)).toBe(150);
  });

  it("doit gérer les nombres à virgule (ex: 15.50€)", () => {
    expect(calculateTTC(15.5, 20)).toBe(18.6);
  });

  it("doit rejeter les prix négatifs", () => {
    expect(() => calculateTTC(-10, 20)).toThrow(
      "Le prix ne peut pas être négatif",
    );
  });

  it("doit rejeter les taux de TVA négatifs", () => {
    expect(() => calculateTTC(100, -5)).toThrow(
      "Le taux de TVA ne peut pas être négatif",
    );
  });
});
