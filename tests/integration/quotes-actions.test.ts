import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createQuote,
  updateQuoteStatus,
  convertToInvoice,
  deleteQuote,
} from "@/app/quotes/actions";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { limiters } from "@/lib/rate-limit";
import { Quote, Invoice } from "@/lib/generated/prisma/client";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));
vi.mock("next/headers", () => ({
  headers: vi.fn(() => Promise.resolve(new Headers())),
}));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession: vi.fn() } } }));
vi.mock("@/lib/prisma", () => ({
  default: {
    quote: {
      count: vi.fn(),
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    invoice: { findUnique: vi.fn(), count: vi.fn(), create: vi.fn() },
  },
}));
vi.mock("@/lib/rate-limit", () => ({
  limiters: { actions: { limit: vi.fn() } },
}));

type MockSession = Awaited<ReturnType<typeof auth.api.getSession>>;
const VALID_UUID = "123e4567-e89b-12d3-a456-426614174000";

describe("Integration: Quotes Server Actions", () => {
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

  describe("createQuote", () => {
    it("doit créer le devis avec les bons calculs", async () => {
      vi.mocked(prisma.quote.count).mockResolvedValue(0);
      const formData = new FormData();
      formData.append("clientId", VALID_UUID);
      formData.append("taxRate", "20");
      formData.append(
        "items",
        JSON.stringify([
          { description: "Site web", quantity: 2, unitPrice: 500 },
        ]),
      );

      await createQuote(formData);

      expect(prisma.quote.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          total: 1000,
          taxAmount: 200,
          totalTTC: 1200,
        }),
      });
    });
  });

  describe("updateQuoteStatus", () => {
    it("doit rejeter si le devis est introuvable", async () => {
      vi.mocked(prisma.quote.findFirst).mockResolvedValue(null);
      await expect(updateQuoteStatus(VALID_UUID, "ACCEPTED")).rejects.toThrow(
        "Devis introuvable",
      );
    });

    it("doit mettre à jour le statut si valide", async () => {
      vi.mocked(prisma.quote.findFirst).mockResolvedValue({
        status: "DRAFT",
      } as unknown as Quote);
      await updateQuoteStatus(VALID_UUID, "SENT");
      expect(prisma.quote.update).toHaveBeenCalled();
    });
  });

  describe("convertToInvoice", () => {
    it("doit rejeter si le devis n'est pas accepté", async () => {
      vi.mocked(prisma.invoice.findUnique).mockResolvedValue(null);
      vi.mocked(prisma.quote.findFirst).mockResolvedValue({
        status: "DRAFT",
      } as unknown as Quote);
      await expect(convertToInvoice(VALID_UUID)).rejects.toThrow(
        "Seuls les devis acceptés peuvent être facturés.",
      );
    });

    it("doit créer une facture si le devis est accepté", async () => {
      vi.mocked(prisma.invoice.findUnique).mockResolvedValue(null);
      vi.mocked(prisma.invoice.count).mockResolvedValue(0);
      vi.mocked(prisma.quote.findFirst).mockResolvedValue({
        id: "quote_123",
        status: "ACCEPTED",
        clientId: "client_123",
        total: 1000,
        taxRate: 20,
        taxAmount: 200,
        totalTTC: 1200,
        items: [],
      } as unknown as Quote);
      vi.mocked(prisma.invoice.create).mockResolvedValue({
        id: "invoice_123",
      } as unknown as Invoice);

      const result = await convertToInvoice(VALID_UUID);

      expect(prisma.invoice.create).toHaveBeenCalled();
      expect(result.success).toBe(true);
    });
  });

  describe("deleteQuote", () => {
    it("doit rejeter si le devis est accepté", async () => {
      vi.mocked(prisma.quote.findFirst).mockResolvedValue({
        status: "ACCEPTED",
      } as unknown as Quote);
      await expect(deleteQuote(VALID_UUID)).rejects.toThrow(
        "Un devis accepté ne peut pas être supprimé.",
      );
    });
  });
});
