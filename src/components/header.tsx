"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Menu,
  LogOut,
  User,
  Shield,
  Building2,
  ChevronDown,
  FileText,
  ShoppingCart,
} from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Header() {
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();

  const userRole = (session?.user as { role?: string } | undefined)?.role;
  const isAdmin = userRole === "ADMIN";

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <header className="w-full border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        {/* Logo + Texte */}
        <Link
          href={session ? "/dashboard" : "/"}
          className="flex items-center gap-2.5 hover:opacity-80 transition-opacity group"
        >
          <Image
            src="/logo.svg"
            alt="DevFact Flow Logo"
            width={36}
            height={36}
            className="h-8 w-8 md:h-9 md:w-9 group-hover:scale-105 transition-transform"
          />
          <span className="text-xl font-bold tracking-tight">
            DevFact <span className="text-brand-accent">Flow</span>
          </span>
        </Link>

        {/* NAVIGATION DESKTOP */}
        {session && (
          <div className="hidden md:flex items-center gap-6">
            <nav className="flex items-center gap-6 text-sm font-medium">
              <Link
                href="/clients"
                className="text-text-muted hover:text-brand-accent transition-colors"
              >
                Clients
              </Link>

              {/* DROPDOWN VENTES */}
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button className="flex items-center gap-1 text-text-muted hover:text-brand-accent transition-colors focus:outline-none cursor-pointer">
                      Ventes <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  }
                />
                <DropdownMenuContent
                  align="start"
                  className="w-48 bg-[#151c2e] border-white/10 text-text-main"
                >
                  <DropdownMenuItem
                    render={<Link href="/quotes" />}
                    className="cursor-pointer focus:bg-white/10 py-2.5"
                  >
                    <FileText className="mr-2 h-4 w-4 text-blue-400" />
                    <span>Devis</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={<Link href="/invoices" />}
                    className="cursor-pointer focus:bg-white/10 py-2.5"
                  >
                    <FileText className="mr-2 h-4 w-4 text-orange-400" />
                    <span>Factures</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* DROPDOWN LOGISTIQUE */}
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button className="flex items-center gap-1 text-text-muted hover:text-brand-accent transition-colors focus:outline-none cursor-pointer">
                      Logistique <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  }
                />
                <DropdownMenuContent
                  align="start"
                  className="w-56 bg-[#151c2e] border-white/10 text-text-main"
                >
                  <DropdownMenuItem
                    render={<Link href="/purchase-orders" />}
                    className="cursor-pointer focus:bg-white/10 py-2.5"
                  >
                    <ShoppingCart className="mr-2 h-4 w-4 text-purple-400" />
                    <span>Bons de Commande</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={<Link href="/delivery-notes" />}
                    className="cursor-pointer focus:bg-white/10 py-2.5"
                  >
                    <ShoppingCart className="mr-2 h-4 w-4 text-emerald-400" />
                    <span>Bons de Livraison</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Link
                href="/expenses"
                className="text-text-muted hover:text-brand-accent transition-colors"
              >
                Dépenses
              </Link>

              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 text-amber-400 hover:text-amber-300 transition-colors bg-amber-500/10 px-3 py-1.5 rounded-md border border-amber-500/20"
                >
                  <Shield className="h-4 w-4" />
                  Admin
                </Link>
              )}
            </nav>

            <div className="w-px h-6 bg-white/10"></div>

            {/* PROFIL UTILISATEUR */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    aria-label="Menu utilisateur"
                    className="flex items-center gap-3 focus:outline-none cursor-pointer hover:opacity-80 transition-opacity"
                  />
                }
              >
                <div className="text-right hidden md:block max-w-37.5">
                  <p className="text-sm font-bold text-white leading-none truncate">
                    {session.user.name}
                  </p>
                  <p className="text-xs text-text-muted mt-1 truncate">
                    {session.user.email}
                  </p>
                </div>
                <Avatar className="h-9 w-9 border border-white/20">
                  <AvatarImage
                    src={session.user.image || ""}
                    alt={session.user.name || "User"}
                  />
                  <AvatarFallback className="bg-brand-accent/20 text-brand-accent font-bold">
                    {getInitials(session.user.name)}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-56 bg-[#151c2e] border-white/10 text-text-main"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none truncate">
                        {session.user.name}
                      </p>
                      <p className="text-xs leading-none text-text-muted truncate">
                        {session.user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>

                  <DropdownMenuItem
                    render={<Link href="/profile" />}
                    className="cursor-pointer focus:bg-white/10 mt-1"
                  >
                    <User className="mr-2 h-4 w-4" />
                    <span>Mon profil</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    render={<Link href="/settings" />}
                    className="cursor-pointer focus:bg-white/10"
                  >
                    <Building2 className="mr-2 h-4 w-4" />
                    <span>Paramètres</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="bg-white/10" />

                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="cursor-pointer text-red-400 focus:bg-red-500/10 focus:text-red-300"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Déconnexion</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        {/* MENU MOBILE */}
        <div className="md:hidden flex items-center gap-4">
          {session && (
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                render={
                  <button
                    aria-label="Ouvrir le menu"
                    className="p-2 text-text-muted hover:text-white transition-colors cursor-pointer"
                  />
                }
              >
                <Menu className="h-6 w-6" />
              </SheetTrigger>
              <SheetContent
                side="right"
                className="bg-brand-night border-white/10 text-text-main w-70 overflow-y-auto"
              >
                <div className="flex items-center gap-3 mt-8 mb-6 pb-6 border-b border-white/10">
                  <Avatar className="h-10 w-10 border border-white/20">
                    <AvatarImage
                      src={session.user.image || ""}
                      alt={session.user.name || "User"}
                    />
                    <AvatarFallback className="bg-brand-accent/20 text-brand-accent font-bold">
                      {getInitials(session.user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="max-w-37.5">
                    <p className="font-bold text-white truncate">
                      {session.user.name}
                    </p>
                    <p className="text-xs text-text-muted truncate">
                      {session.user.email}
                    </p>
                  </div>
                </div>

                {/* MENU MOBILE STRUCTURÉ */}
                <nav className="flex flex-col gap-6">
                  {/* Groupe Principal */}
                  <div className="flex flex-col gap-1">
                    <p className="text-xs font-bold text-text-muted uppercase tracking-wider px-2 mb-1">
                      Général
                    </p>
                    <Link
                      href="/clients"
                      onClick={() => setOpen(false)}
                      className="text-base font-medium text-text-muted hover:text-brand-accent transition-colors px-2 py-2"
                    >
                      Clients
                    </Link>
                    <Link
                      href="/expenses"
                      onClick={() => setOpen(false)}
                      className="text-base font-medium text-text-muted hover:text-brand-accent transition-colors px-2 py-2"
                    >
                      Dépenses
                    </Link>
                  </div>

                  {/* Groupe Ventes */}
                  <div className="flex flex-col gap-1">
                    <p className="text-xs font-bold text-text-muted uppercase tracking-wider px-2 mb-1">
                      Ventes
                    </p>
                    <Link
                      href="/quotes"
                      onClick={() => setOpen(false)}
                      className="text-base font-medium text-text-muted hover:text-brand-accent transition-colors px-2 py-2 flex items-center gap-2"
                    >
                      <FileText className="h-4 w-4 text-blue-400" /> Devis
                    </Link>
                    <Link
                      href="/invoices"
                      onClick={() => setOpen(false)}
                      className="text-base font-medium text-text-muted hover:text-brand-accent transition-colors px-2 py-2 flex items-center gap-2"
                    >
                      <FileText className="h-4 w-4 text-orange-400" /> Factures
                    </Link>
                  </div>

                  {/* Groupe Logistique */}
                  <div className="flex flex-col gap-1">
                    <p className="text-xs font-bold text-text-muted uppercase tracking-wider px-2 mb-1">
                      Logistique
                    </p>
                    <Link
                      href="/purchase-orders"
                      onClick={() => setOpen(false)}
                      className="text-base font-medium text-text-muted hover:text-brand-accent transition-colors px-2 py-2 flex items-center gap-2"
                    >
                      <ShoppingCart className="h-4 w-4 text-purple-400" /> Bons
                      de Commande
                    </Link>
                    <Link
                      href="/delivery-notes"
                      onClick={() => setOpen(false)}
                      className="text-base font-medium text-text-muted hover:text-brand-accent transition-colors px-2 py-2 flex items-center gap-2"
                    >
                      <ShoppingCart className="h-4 w-4 text-emerald-400" /> Bons
                      de Livraison
                    </Link>
                  </div>

                  {/* Admin */}
                  {isAdmin && (
                    <div className="flex flex-col gap-1">
                      <p className="text-xs font-bold text-text-muted uppercase tracking-wider px-2 mb-1">
                        Administration
                      </p>
                      <Link
                        href="/admin"
                        onClick={() => setOpen(false)}
                        className="text-base font-medium text-amber-400 hover:text-amber-300 transition-colors px-2 py-2 flex items-center gap-2"
                      >
                        <Shield className="h-4 w-4" /> Panneau Admin
                      </Link>
                    </div>
                  )}

                  <div className="h-px w-full bg-white/10 my-2"></div>

                  {/* Profil & Paramètres */}
                  <div className="flex flex-col gap-1">
                    <Link
                      href="/profile"
                      onClick={() => setOpen(false)}
                      className="text-base font-medium text-text-muted hover:text-brand-accent transition-colors px-2 py-2 flex items-center gap-3"
                    >
                      <User className="h-5 w-5" /> Mon profil
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setOpen(false)}
                      className="text-base font-medium text-text-muted hover:text-brand-accent transition-colors px-2 py-2 flex items-center gap-3"
                    >
                      <Building2 className="h-5 w-5" /> Paramètres
                    </Link>
                  </div>

                  <div className="h-px w-full bg-white/10 my-2"></div>

                  <button
                    onClick={() => {
                      setOpen(false);
                      handleSignOut();
                    }}
                    className="flex items-center gap-3 text-red-400 hover:text-red-300 transition-all duration-200 p-2 rounded-md text-base font-medium w-full text-left cursor-pointer"
                  >
                    <LogOut className="h-5 w-5" />
                    Déconnexion
                  </button>
                </nav>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>
    </header>
  );
}
