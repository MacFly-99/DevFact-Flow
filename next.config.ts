import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // On ne révèle pas la techno utilisée
  poweredByHeader: false,
  // Optimisation des imports lourds
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "@base-ui/react"],
  },
  // Optimisation du compilateur : on retire les console.log en production
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
  // Optimisation des images (format AVIF et WebP)
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          // allow-popups : évite de casser d'éventuelles connexions OAuth en popup
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          // ⚠️ La Content-Security-Policy n'est PLUS ici :
          // elle est générée avec un nonce par requête dans proxy.ts
        ],
      },
    ];
  },
};

export default nextConfig;
