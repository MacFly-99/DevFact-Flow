import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Shield, Users, FileText, Briefcase, Euro } from "lucide-react";
import { Metadata } from "next";
import { UserModal } from "./[id]/user-modal";

export const metadata: Metadata = {
  title: "Panneau Super Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (
    !session?.user ||
    !("role" in session.user) ||
    session.user.role !== "ADMIN"
  ) {
    redirect("/dashboard");
  }

  const users = await prisma.user.findMany({
    include: {
      _count: { select: { clients: true, quotes: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalClients = users.reduce(
    (acc, user) => acc + user._count.clients,
    0,
  );
  const totalQuotes = users.reduce((acc, user) => acc + user._count.quotes, 0);

  const revenueData = await prisma.quote.aggregate({
    where: { status: "ACCEPTED" },
    _sum: { total: true },
  });
  const totalRevenue = revenueData._sum.total || 0;

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
      <div className="flex items-center gap-3 mb-8 border-b border-white/10 pb-6">
        <Shield className="h-8 w-8 text-amber-400" />
        <h1 className="text-3xl font-bold">Panneau Super Admin</h1>
      </div>

      {/* Cartes de statistiques globales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <div className="bg-white/5 border border-white/10 p-6 rounded-xl flex items-center gap-4">
          <Users className="h-8 w-8 text-brand-accent" />
          <div>
            <p className="text-text-muted text-sm">Utilisateurs</p>
            <p className="text-2xl font-bold">{users.length}</p>
          </div>
        </div>
        <div className="bg-white/5 border border-white/10 p-6 rounded-xl flex items-center gap-4">
          <Briefcase className="h-8 w-8 text-brand-accent" />
          <div>
            <p className="text-text-muted text-sm">Clients Globaux</p>
            <p className="text-2xl font-bold">{totalClients}</p>
          </div>
        </div>
        <div className="bg-white/5 border border-white/10 p-6 rounded-xl flex items-center gap-4">
          <FileText className="h-8 w-8 text-brand-accent" />
          <div>
            <p className="text-text-muted text-sm">Devis Globaux</p>
            <p className="text-2xl font-bold">{totalQuotes}</p>
          </div>
        </div>

        <div className="bg-linear-to-br from-green-500/20 to-green-500/5 border border-green-500/30 p-6 rounded-xl flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Euro className="h-16 w-16 text-green-400" />
          </div>
          <div className="p-3 bg-green-500/20 rounded-lg z-10">
            <Euro className="h-6 w-6 text-green-400" />
          </div>
          <div className="z-10">
            <p className="text-green-400 text-sm font-medium">
              CA Global (Accepté)
            </p>
            <p className="text-2xl font-bold text-white">
              {totalRevenue.toFixed(2)} €
            </p>
          </div>
        </div>
      </div>

      {/* Liste des utilisateurs (Cartes au lieu du tableau) */}
      <div className="mb-4">
        <h2 className="font-bold text-xl mb-4">Tous les utilisateurs</h2>
      </div>

      <div className="grid gap-4">
        {users.map((user) => (
          <UserModal
            key={user.id}
            user={user}
            isCurrentUser={session?.user?.id === user.id}
          />
        ))}
      </div>
    </div>
  );
}
