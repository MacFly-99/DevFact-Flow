import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  addExpenseAction,
  updateExpenseAction,
  deleteExpenseAction,
} from "@/app/expenses/actions";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { limiters } from "@/lib/rate-limit";
import { Expense } from "@/lib/generated/prisma/client";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({
  headers: vi.fn(() => Promise.resolve(new Headers())),
}));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession: vi.fn() } } }));
vi.mock("@/lib/prisma", () => ({
  default: {
    expense: {
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));
vi.mock("@/lib/rate-limit", () => ({
  limiters: { actions: { limit: vi.fn() } },
}));

type MockSession = Awaited<ReturnType<typeof auth.api.getSession>>;

describe("Integration: Expenses Server Actions", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user_123" },
    } as unknown as MockSession);
    vi.mocked(limiters.actions.limit).mockResolvedValue({
      success: true,
      reset: Date.now() + 60000,
      limit: 10,
      remaining: 9,
      pending: Promise.resolve(),
    });
  });

  describe("addExpenseAction", () => {
    it("doit ajouter une dépense valide", async () => {
      const data = {
        description: "Abonnement Vercel",
        montant: 20,
        categorie: "Infra",
        date: "2026-12-09",
      };

      const result = await addExpenseAction(data);

      expect(result.success).toBe(true);
      expect(prisma.expense.create).toHaveBeenCalled();
    });
  });

  describe("updateExpenseAction (Sécurité Anti-IDOR)", () => {
    it("doit REJETER si l'utilisateur essaie de modifier une dépense qui ne lui appartient pas", async () => {
      vi.mocked(prisma.expense.findFirst).mockResolvedValue(null);

      const result = await updateExpenseAction(
        "123e4567-e89b-12d3-a456-426614174000",
        {
          description: "Hack",
          montant: 10,
          categorie: "Test",
          date: "2026-12-09",
        },
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain("introuvable ou non autorisée");
      expect(prisma.expense.update).not.toHaveBeenCalled();
    });

    it("doit AUTORISER si la dépense appartient à l'utilisateur", async () => {
      vi.mocked(prisma.expense.findFirst).mockResolvedValue({
        id: "exp_123",
      } as unknown as Expense);

      const result = await updateExpenseAction(
        "123e4567-e89b-12d3-a456-426614174000",
        {
          description: "Mise à jour",
          montant: 10,
          categorie: "Test",
          date: "2026-12-09",
        },
      );

      expect(result.success).toBe(true);
      expect(prisma.expense.update).toHaveBeenCalled();
    });
  });

  describe("deleteExpenseAction (Sécurité Anti-IDOR)", () => {
    it("doit REJETER si l'utilisateur essaie de supprimer une dépense qui ne lui appartient pas", async () => {
      vi.mocked(prisma.expense.findFirst).mockResolvedValue(null);

      const result = await deleteExpenseAction(
        "123e4567-e89b-12d3-a456-426614174000",
      );

      expect(result.success).toBe(false);
      expect(prisma.expense.delete).not.toHaveBeenCalled();
    });
  });
});
