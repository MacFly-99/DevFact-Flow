import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  // On s'assure que le chemin pointe bien vers la racine du projet
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DIRECT_URL"),
  },
});
