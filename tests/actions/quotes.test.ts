import { describe, it, expect, vi, beforeEach } from "vitest";
import { createQuote } from "@/src/app/quotes/actions";
import { auth } from "@/lib/lib/auth";
import prisma from "@/lib/lib/prisma";
import { limiters } from "@/lib/lib/rate-limit";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(() => Promise.resolve(new Headers())),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));

vi.mock("@/lib/prisma", () => ({
  default: {
    quote: { count: vi.fn(), create: vi.fn() },
  },
}));

vi.mock("@/lib/rate-limit", () => ({
  limiters: {
    actions: {
      limit: vi.fn(),
    },
  },
}));

describe("Server Action: createQuote", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(limiters.actions.limit).mockResolvedValue({
      success: true,
      reset: Date.now() + 60000,
      limit: 100,
      remaining: 99,
      pending: Promise.resolve(),
    });

    vi.mocked(auth.api.getSession).mockResolvedValue({
      session: {
        id: "session_123",
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: "user_123",
        expiresAt: new Date(Date.now() + 60000),
        token: "test-token",
        ipAddress: null,
        userAgent: null,
      },
      user: {
        id: "user_123",
        createdAt: new Date(),
        updatedAt: new Date(),
        email: "test@example.com",
        emailVerified: true,
        name: "Test User",
        image: null,
        role: null,
      },
    });
    vi.mocked(prisma.quote.count).mockResolvedValue(0);
  });

  it("doit rejeter si les articles sont vides (Zod)", async () => {
    const formData = new FormData();
    formData.append("clientId", "123e4567-e89b-12d3-a456-426614174000");
    formData.append("taxRate", "20");
    formData.append("items", JSON.stringify([]));

    await expect(createQuote(formData)).rejects.toThrow();
    expect(prisma.quote.create).not.toHaveBeenCalled();
  });

  it("doit calculer la TVA et créer le devis correctement", async () => {
    const formData = new FormData();
    formData.append("clientId", "123e4567-e89b-12d3-a456-426614174000");
    formData.append("taxRate", "20");
    formData.append(
      "items",
      JSON.stringify([
        { description: "Site web", quantity: 1, unitPrice: 1000 },
      ]),
    );

    await createQuote(formData);

    const currentYear = new Date().getFullYear();
    const expectedNumber = `DEV-${currentYear}-001-USER`;

    expect(prisma.quote.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        total: 1000,
        taxAmount: 200,
        totalTTC: 1200,
        number: expectedNumber,
      }),
    });
  });
});
