import { describe, it, expect, vi, beforeEach } from "vitest";
import { createClient, deleteClient } from "@/app/clients/actions";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { limiters } from "@/lib/rate-limit";
import { Client } from "@/lib/generated/prisma/client";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));
vi.mock("next/headers", () => ({
  headers: vi.fn(() => Promise.resolve(new Headers())),
}));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession: vi.fn() } } }));
vi.mock("@/lib/prisma", () => ({
  default: { client: { create: vi.fn(), findFirst: vi.fn(), delete: vi.fn() } },
}));
vi.mock("@/lib/rate-limit", () => ({
  limiters: { actions: { limit: vi.fn() } },
}));

type MockSession = Awaited<ReturnType<typeof auth.api.getSession>>;

describe("Integration: Clients Server Actions", () => {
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

  describe("createClient", () => {
    it("doit créer un client avec succès", async () => {
      const formData = new FormData();
      formData.append("name", "Jean Dupont");
      formData.append("email", "jean@test.com");

      await createClient(formData);
      expect(prisma.client.create).toHaveBeenCalled();
    });

    it("doit gérer l'erreur si l'email existe déjà (P2002)", async () => {
      vi.mocked(prisma.client.create).mockRejectedValue({ code: "P2002" });
      const formData = new FormData();
      formData.append("name", "Jean");
      formData.append("email", "jean@test.com");

      await expect(createClient(formData)).rejects.toThrow(
        "Cet email est déjà utilisé par un autre client.",
      );
    });
  });

  describe("deleteClient", () => {
    it("doit bloquer la suppression si le client a un devis accepté", async () => {
      vi.mocked(prisma.client.findFirst).mockResolvedValue({
        quotes: [{ status: "ACCEPTED" }],
        invoices: [],
      } as unknown as Client);

      await expect(
        deleteClient("123e4567-e89b-12d3-a456-426614174000"),
      ).rejects.toThrow(/Impossible de supprimer ce client/);
    });

    it("doit supprimer le client si tout est propre", async () => {
      vi.mocked(prisma.client.findFirst).mockResolvedValue({
        quotes: [{ status: "DRAFT" }],
        invoices: [],
      } as unknown as Client);

      await deleteClient("123e4567-e89b-12d3-a456-426614174000");
      expect(prisma.client.delete).toHaveBeenCalledWith({
        where: { id: "123e4567-e89b-12d3-a456-426614174000" },
      });
    });
  });
});
