import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import prisma from "@/lib/prisma";

export const auth = betterAuth({
  baseURL: {
    allowedHosts: ["localhost:3000", "*.vercel.app"],
    protocol: process.env.NODE_ENV === "development" ? "http" : "https",
  },
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "USER",
        input: false,
      },
      companyName: { type: "string", required: false },
      phone: { type: "string", required: false },
      companyAddress: { type: "string", required: false },
      companySiret: { type: "string", required: false },
      companyVat: { type: "string", required: false },
    },
  },
  rateLimit: {
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/api/auth/sign-in/email": { window: 600, max: 5 },
      "/api/auth/sign-up/email": { window: 600, max: 5 },
    },
  },
  plugins: [nextCookies()],
});
