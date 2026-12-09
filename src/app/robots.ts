import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // On bloque l'indexation de toutes les pages privées ET des routes API
      disallow: [
        "/api/",
        "/dashboard",
        "/clients",
        "/quotes",
        "/invoices",
        "/expenses",
        "/purchase-orders",
        "/delivery-notes",
        "/admin",
        "/profile",
        "/settings",
      ],
    },
    sitemap: "https://devfact-flow.vercel.app/sitemap.xml",
  };
}
