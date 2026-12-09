import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica", color: "#333" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 40,
  },
  title: { fontSize: 24, fontWeight: "bold", color: "#000" },
  subtitle: { fontSize: 12, color: "#666", marginTop: 4 },
  infoSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 40,
  },
  infoBlock: { width: "45%" },
  infoLabel: {
    fontSize: 9,
    color: "#666",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  infoText: { fontSize: 11, marginBottom: 2 },
  table: { width: "100%", marginBottom: 30 },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingBottom: 8,
    marginBottom: 8,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingVertical: 8,
  },
  colDescription: { width: "50%" },
  colQty: { width: "15%", textAlign: "center" },
  colPrice: { width: "15%", textAlign: "right" },
  colTotal: { width: "20%", textAlign: "right" },
  textBold: { fontWeight: "bold" },
  totalsSection: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 20,
  },
  totalsBox: { width: "40%" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    marginTop: 4,
  },
  grandTotalText: { fontSize: 14, fontWeight: "bold" },
  footer: {
    position: "absolute",
    bottom: 40,
    left: 40,
    right: 40,
    textAlign: "center",
    fontSize: 8,
    color: "#999",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 10,
  },
  internalSection: {
    marginTop: 40,
    padding: 15,
    backgroundColor: "#f9f9f9",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 4,
  },
  internalTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#d32f2f",
    marginBottom: 10,
  },
  internalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  internalTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 10,
    marginTop: 5,
    borderTopWidth: 2,
    borderTopColor: "#ccc",
    fontWeight: "bold",
  },
});

type PdfDocumentProps = {
  type: "DEVIS" | "FACTURE" | "BON DE COMMANDE" | "BON DE LIVRAISON"; // <-- Ajout
  number: string;
  date: string;
  dueDate?: string;
  status: string;
  client: {
    name: string;
    companyName?: string | null;
    email: string;
    phone?: string | null;
    address?: string | null;
  };
  items: Array<{ description: string; quantity: number; unitPrice?: number }>; // <-- unitPrice devient optionnel
  total?: number;
  taxRate?: number;
  taxAmount?: number;
  totalTTC?: number;
  issuer: {
    companyName: string | null;
    companyAddress: string | null;
    companySiret: string | null;
    companyVat: string | null;
    phone: string | null;
    email: string;
  };
  variant?: "client" | "internal";
  expenses?: Array<{
    description: string;
    montant: number;
    date: string;
    categorie: string;
  }>;
};

export function PdfDocument({
  type,
  number,
  date,
  dueDate,
  status,
  client,
  items,
  total = 0,
  taxRate = 0,
  taxAmount = 0,
  totalTTC = 0,
  issuer,
  variant = "client",
  expenses = [],
}: PdfDocumentProps) {
  const totalExpenses = expenses.reduce((acc, exp) => acc + exp.montant, 0);
  const netProfit = totalTTC - totalExpenses;

  // Si c'est un BL, on cache les prix
  const isDeliveryNote = type === "BON DE LIVRAISON";

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{type}</Text>
            <Text style={styles.subtitle}>#{number}</Text>
          </View>
          <View style={{ textAlign: "right" }}>
            <Text style={styles.infoText}>Date : {date}</Text>
            {dueDate && (
              <Text style={styles.infoText}>Échéance : {dueDate}</Text>
            )}
            <Text
              style={[
                styles.infoText,
                {
                  marginTop: 4,
                  textTransform: "uppercase",
                  fontWeight: "bold",
                },
              ]}
            >
              Statut : {status}
            </Text>
          </View>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Émis par</Text>
            <Text style={[styles.infoText, styles.textBold]}>
              {issuer.companyName || "Votre Entreprise"}
            </Text>
            {issuer.companyAddress && (
              <Text style={styles.infoText}>{issuer.companyAddress}</Text>
            )}
            {issuer.companySiret && (
              <Text style={styles.infoText}>SIRET : {issuer.companySiret}</Text>
            )}
            {issuer.companyVat && (
              <Text style={styles.infoText}>TVA : {issuer.companyVat}</Text>
            )}
            {issuer.phone && (
              <Text style={styles.infoText}>{issuer.phone}</Text>
            )}
            <Text style={styles.infoText}>{issuer.email}</Text>
          </View>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Destinataire</Text>
            {client.companyName && (
              <Text style={[styles.infoText, styles.textBold]}>
                {client.companyName}
              </Text>
            )}
            <Text style={styles.infoText}>{client.name}</Text>
            <Text style={styles.infoText}>{client.email}</Text>
            {client.phone && (
              <Text style={styles.infoText}>{client.phone}</Text>
            )}
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text
              style={[
                isDeliveryNote ? { width: "85%" } : styles.colDescription,
                styles.textBold,
              ]}
            >
              Description
            </Text>
            <Text style={[styles.colQty, styles.textBold]}>Qté</Text>
            {!isDeliveryNote && (
              <>
                <Text style={[styles.colPrice, styles.textBold]}>
                  Prix Unitaire
                </Text>
                <Text style={[styles.colTotal, styles.textBold]}>Total HT</Text>
              </>
            )}
          </View>

          {items.map((item, index) => (
            <View key={index} style={styles.tableRow}>
              <Text
                style={
                  isDeliveryNote ? { width: "85%" } : styles.colDescription
                }
              >
                {item.description}
              </Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              {!isDeliveryNote && (
                <>
                  <Text style={styles.colPrice}>
                    {(item.unitPrice || 0).toFixed(2)} €
                  </Text>
                  <Text style={styles.colTotal}>
                    {(item.quantity * (item.unitPrice || 0)).toFixed(2)} €
                  </Text>
                </>
              )}
            </View>
          ))}
        </View>

        {/* On n'affiche les totaux QUE si ce n'est pas un BL */}
        {!isDeliveryNote && (
          <View style={styles.totalsSection}>
            <View style={styles.totalsBox}>
              <View style={styles.totalRow}>
                <Text>Total HT</Text>
                <Text>{total.toFixed(2)} €</Text>
              </View>
              <View style={styles.totalRow}>
                <Text>TVA ({taxRate}%)</Text>
                <Text>{taxAmount.toFixed(2)} €</Text>
              </View>
              <View style={styles.grandTotalRow}>
                <Text style={styles.grandTotalText}>Total TTC</Text>
                <Text style={styles.grandTotalText}>
                  {totalTTC.toFixed(2)} €
                </Text>
              </View>
            </View>
          </View>
        )}

        {variant === "internal" && expenses.length > 0 && (
          <View style={styles.internalSection} wrap={false}>
            <Text style={styles.internalTitle}>
              🔒 RÉCAPITULATIF INTERNE (CONFIDENTIEL)
            </Text>
            {expenses.map((exp, index) => (
              <View key={index} style={styles.internalRow}>
                <Text>
                  {exp.description}{" "}
                  <Text style={{ color: "#666", fontSize: 8 }}>
                    ({exp.categorie})
                  </Text>
                </Text>
                <Text>-{exp.montant.toFixed(2)} €</Text>
              </View>
            ))}
            <View style={styles.internalTotal}>
              <Text>Total des dépenses</Text>
              <Text>-{totalExpenses.toFixed(2)} €</Text>
            </View>
            <View style={styles.internalTotal}>
              <Text>Bénéfice Net (Total TTC - Dépenses)</Text>
              <Text style={{ color: netProfit > 0 ? "green" : "red" }}>
                {netProfit.toFixed(2)} €
              </Text>
            </View>
          </View>
        )}

        <Text style={styles.footer}>
          {issuer.companyName || "DevFact Flow"} - Merci de votre confiance.
        </Text>
      </Page>
    </Document>
  );
}
