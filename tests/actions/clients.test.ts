import { describe, it, expect, vi, beforeEach } from "vitest";
import { createClient } from "@/lib/app/clients/actions";
import { auth } from "@/lib/lib/auth";
import prisma from "@/lib/lib/prisma";
import { limiters } from "@/lib/lib/rate-limit";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));

vi.mock("@/lib/prisma", () => ({
  default: { client: { create: vi.fn() } },
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(() => Promise.resolve(new Headers())),
}));

vi.mock("@/lib/rate-limit", () => ({
  limiters: {
    actions: {
      limit: vi.fn(),
    },
  },
}));

describe("Server Action: createClient", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(limiters.actions.limit).mockResolvedValue({
      success: true,
      reset: Date.now() + 60000,
      limit: 100,
      remaining: 99,
      pending: Promise.resolve(),
    });
  });

  it("doit refuser si l'utilisateur n'est pas connecté", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null);

    const formData = new FormData();
    formData.append("name", "Test");
    formData.append("email", "test@test.com");

    await expect(createClient(formData)).rejects.toThrow("Non autorisé");
  });

  it("doit rejeter les données invalides via Zod", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: {
        id: "user_123",
        createdAt: new Date(),
        updatedAt: new Date(),
        email: "test@test.com",
        emailVerified: true,
        name: "Test",
        role: null,
      },
      session: {
        id: "session_123",
        createdAt: new Date(),
        updatedAt: new Date(),
        expiresAt: new Date(Date.now() + 60000),
        token: "test-token",
        userId: "user_123",
      },
    });

    const formData = new FormData();
    formData.append("name", "");
    formData.append("email", "email-invalide");

    await expect(createClient(formData)).rejects.toThrow();
    expect(prisma.client.create).not.toHaveBeenCalled();
  });

  it("doit appeler Prisma si les données sont valides", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: {
        id: "user_123",
        createdAt: new Date(),
        updatedAt: new Date(),
        email: "test@test.com",
        emailVerified: true,
        name: "Test",
        role: null,
      },
      session: {
        id: "session_123",
        createdAt: new Date(),
        updatedAt: new Date(),
        expiresAt: new Date(Date.now() + 60000),
        token: "test-token",
        userId: "user_123",
      },
    });

    const formData = new FormData();
    formData.append("name", "Jean Dupont");
    formData.append("email", "jean@example.com");
    formData.append("companyName", "Acme Corp");

    await createClient(formData);

    expect(prisma.client.create).toHaveBeenCalledWith({
      data: {
        name: "Jean Dupont",
        email: "jean@example.com",
        companyName: "Acme Corp",
        phone: null,
        userId: "user_123",
      },
    });
  });
});
