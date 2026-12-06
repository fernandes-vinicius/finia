import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// O Next carrega .env.local sozinho; o CLI do Prisma não.
config({ path: ".env.local" });

export default defineConfig({
	schema: "prisma/schema.prisma",
	migrations: { path: "prisma/migrations" },
	datasource: { url: env("DATABASE_URL") },
});
