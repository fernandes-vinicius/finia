import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// O Next carrega .env.local sozinho; o CLI do Prisma não.
config({ path: ".env.local" });

// Migrações usam a conexão direta/sessão (Supabase: porta 5432). Sem DIRECT_URL
// (ex.: Postgres local do docker), cai na DATABASE_URL.
if (!process.env.DIRECT_URL) process.env.DIRECT_URL = process.env.DATABASE_URL;

export default defineConfig({
	schema: "prisma/schema.prisma",
	migrations: { path: "prisma/migrations" },
	datasource: { url: env("DIRECT_URL") },
});
