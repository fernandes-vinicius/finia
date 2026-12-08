@AGENTS.md

# Finia

App financeiro pessoal no estilo Mobills (sem cartão de crédito) + **Limites de gasto** semanais/mensais.
Plano completo: `~/.claude/plans/construa-um-web-app-sparkling-storm-of-f7e3fbb9-47c9-4a82-bcf1-1038f3448632.md`.

## Regras
- `src/app` só tem rotas: compõe componentes, busca dados (SSR) e define metadata. Nada de lógica solta.
- Features por domínio em `src/features/<dominio>/{components,services,schemas,utils,types,data}` + `index.ts` (barrel client-safe; services `server-only` são importados pelo caminho direto).
- Reutilizáveis em `src/shared/{components,lib,hooks,types}`; shadcn em `src/shared/components/ui` (não editar visual).
- Imports sempre `~/…`; arquivos kebab-case com `-` (`transaction-types.ts`).
- Ícones só via `~/shared/components/icons`.
- DS "bento" (referência de dashboard enviada pelo usuário) nos tokens shadcn (`src/app/globals.css`, estilo `base-nova`): cards de 28px, números grandes em Outfit fina + Inter, violeta = ação, ciano = receita, salmão = despesa, degradê `from-chart-2 to-chart-1` só em cards de destaque, status sempre ícone + palavra. Temas escuro (padrão) e claro via next-themes + `ThemeToggle`; quando a cor muda entre temas, use `dark:` com tokens.
- Sem cores/estilos arbitrários: só tokens. Dinheiro sempre com `<Amount />` (centavos inteiros).
- Filtros/abas/mês na URL com nuqs (parsers em `features/<dominio>/search-params.ts`, usados no loader do servidor e no cliente).
- Toasts com sonner. TanStack Query só se precisar.
- `new Date()` no servidor: use `getRequestToday()` (Cache Components).
- Mobile first (390px): grids `grid-cols-1`/`grid-cols-2` antes dos breakpoints.
- TDD na lógica pura (`*.test.ts` ao lado).

## Banco e login
- Postgres local: `bun run db:up` (docker, porta 5435). Variáveis em `.env.local` (modelo em `.env.example`).
- Prisma 7: schema em `prisma/schema.prisma`, conexão em `prisma.config.ts`, client gerado em `src/generated/prisma` (`bun run db:migrate`, `bun run db:generate`). Use `~/shared/lib/prisma`.
- Better Auth (`src/features/auth/lib/auth.ts`, e-mail e senha). Duas camadas: `src/proxy.ts` (só cookie) + `getCurrentUser()` (DAL) dentro de `<Suspense>`.
- E-mail ainda sem provedor: em dev o link de troca de senha aparece no terminal do `next dev`.
- Conta de teste: credenciais em `.env.local` (`DEMO_USER_*`); existe no Supabase (produção).
- Dados financeiros são reais por usuário (sem mocks): serviços recebem `userId` (use `getUserScope()` nas páginas) e as mutações são Server Actions em `features/<dominio>/actions/` que conferem o dono de cada id. Conta nova ganha categorias padrão + "Carteira" (`ensureUserDefaults`).
- Supabase: `DATABASE_URL` (pooler 6543, app) e `DIRECT_URL` (5432, migrações). Migração nova: gere no Docker local (`DATABASE_URL=… DIRECT_URL=… bunx prisma migrate dev`) e aplique no Supabase com `bunx prisma migrate deploy`.
- Deploy: Vercel (projeto `finia`, produção https://getfinia.vercel.app), ligado ao GitHub.

## Pronto =
`bun run lint && bun run typecheck && bun run test`
