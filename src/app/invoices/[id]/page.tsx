import prisma from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { PdfDownloadButton } from "@/components/pdf-download-button";
import { SendDocumentButton } from "@/components/send-document-button";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { InvoiceStatusDropdown } from "./status-dropdown";
import { DeleteInvoiceButton } from "./delete-button";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Détails de la facture",
  robots: { index: false, follow: false },
};

export default async function InvoiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) redirect("/");

  const invoice = await prisma.invoice.findFirst({
    where: { id: id, userId: session.user.id },
    include: { client: true, items: true, quote: true },
  });

  if (!invoice) notFound();

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <Link
          href="/invoices"
          className="text-brand-accent hover:underline flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Retour aux factures
        </Link>

        <div className="flex flex-wrap gap-3 w-full md:w-auto items-center">
          {invoice.status !== "PAID" && (
            <DeleteInvoiceButton invoiceId={invoice.id} />
          )}

          <PdfDownloadButton id={invoice.id} type="invoice" />
          <SendDocumentButton id={invoice.id} type="invoice" />
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl p-6 md:p-10 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-8 mb-8 gap-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Facture{" "}
              <span className="text-brand-accent">#{invoice.number}</span>
            </h1>
            <p className="text-text-muted text-sm">
              Émise le {new Date(invoice.createdAt).toLocaleDateString("fr-FR")}
            </p>
          </div>
          <div className="text-left md:text-right">
            <InvoiceStatusDropdown
              invoiceId={invoice.id}
              currentStatus={invoice.status}
            />
          </div>
        </div>

        <div className="mb-10">
          <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">
            Facturé à
          </p>
          <div className="text-text-main">
            {invoice.client.companyName && (
              <p className="font-bold text-lg">{invoice.client.companyName}</p>
            )}
            <p
              className={
                invoice.client.companyName
                  ? "text-text-muted"
                  : "font-bold text-lg"
              }
            >
              {invoice.client.name}
            </p>
            <p className="text-sm text-text-muted mt-1">
              {invoice.client.email}
            </p>
            {invoice.client.phone && (
              <p className="text-sm text-text-muted">{invoice.client.phone}</p>
            )}
          </div>
        </div>

        <div className="w-full mb-8">
          <div className="hidden md:grid grid-cols-12 gap-4 border-b border-white/10 pb-3 mb-3 text-xs font-semibold text-text-muted uppercase tracking-wider">
            <div className="col-span-6">Description</div>
            <div className="col-span-2 text-center">Qté</div>
            <div className="col-span-2 text-right">Prix Unitaire</div>
            <div className="col-span-2 text-right">Total</div>
          </div>

          <div className="space-y-4">
            {invoice.items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 border-b border-white/5 pb-4 md:pb-3 items-center"
              >
                <div className="col-span-1 md:col-span-6 font-medium text-white">
                  {item.description}
                </div>
                <div className="col-span-1 md:col-span-2 text-left md:text-center text-sm text-text-muted">
                  <span className="md:hidden font-semibold">Qté : </span>
                  {item.quantity}
                </div>
                <div className="col-span-1 md:col-span-2 text-left md:text-right text-sm text-text-muted">
                  <span className="md:hidden font-semibold">P.U. : </span>
                  {item.unitPrice.toFixed(2)} €
                </div>
                <div className="col-span-1 md:col-span-2 text-left md:text-right font-mono font-bold text-white mt-1 md:mt-0">
                  {(item.quantity * item.unitPrice).toFixed(2)} €
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end border-t border-white/10 pt-6">
          <div className="w-full md:w-1/2 flex flex-col gap-2">
            <div className="flex justify-between text-sm text-text-muted">
              <span>Total HT</span>
              <span>{invoice.total.toFixed(2)} €</span>
            </div>
            <div className="flex justify-between text-sm text-text-muted">
              <span>TVA ({invoice.taxRate}%)</span>
              <span>{invoice.taxAmount.toFixed(2)} €</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-white pt-2 border-t border-white/10 mt-2">
              <span>Total TTC</span>
              <span className="text-brand-accent">
                {invoice.totalTTC.toFixed(2)} €
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
