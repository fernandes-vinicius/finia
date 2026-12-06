import { accountsMock } from "~/features/accounts/data/accounts-mock";
import { categoriesMock } from "~/features/categories/data/categories-mock";
import type { Transaction } from "~/features/transactions/types/transaction-types";
import {
	addDays,
	type DateKey,
	monthRange,
	shiftMonth,
	toMonthKey,
} from "~/shared/lib/dates";

/**
 * Dados do protótipo, gerados em volta do mês atual para a tela sempre ter
 * conteúdo. Some quando o service passar a ler do Prisma.
 */

type Seed = {
	day: number;
	description: string;
	type: Transaction["type"];
	amountCents: number;
	categoryId?: string;
	accountId?: string;
	toAccountId?: string;
	fixed?: boolean;
	installment?: Transaction["installment"];
	note?: string;
	ignored?: boolean;
};

const seeds: Seed[] = [
	{
		day: 1,
		description: "Academia",
		type: "expense",
		amountCents: 12000,
		categoryId: "cat-health",
		fixed: true,
	},
	{
		day: 4,
		description: "Salário",
		type: "income",
		amountCents: 650000,
		categoryId: "cat-salary",
		accountId: "acc-nubank",
		fixed: true,
	},
	{
		day: 5,
		description: "Reserva do mês",
		type: "transfer",
		amountCents: 80000,
		accountId: "acc-nubank",
		toAccountId: "acc-savings",
	},
	{
		day: 9,
		description: "Seguro de vida",
		type: "expense",
		amountCents: 3387,
		categoryId: "cat-health",
		accountId: "acc-nubank",
		fixed: true,
	},
	{
		day: 10,
		description: "Aluguel",
		type: "expense",
		amountCents: 70000,
		categoryId: "cat-home",
		accountId: "acc-nubank",
		fixed: true,
	},
	{
		day: 10,
		description: "Restaurante e delivery",
		type: "expense",
		amountCents: 4590,
		categoryId: "cat-food",
	},
	{
		day: 10,
		description: "Combustível",
		type: "expense",
		amountCents: 20000,
		categoryId: "cat-transport",
		accountId: "acc-nubank",
	},
	{
		day: 11,
		description: "Energia",
		type: "expense",
		amountCents: 21260,
		categoryId: "cat-home",
		accountId: "acc-nubank",
	},
	{
		day: 12,
		description: "Farmácia",
		type: "expense",
		amountCents: 8990,
		categoryId: "cat-health",
	},
	{
		day: 13,
		description: "Presente de aniversário",
		type: "expense",
		amountCents: 10000,
		categoryId: "cat-shopping",
		note: "Aniversário da mãe",
	},
	{
		day: 15,
		description: "Supermercado",
		type: "expense",
		amountCents: 107398,
		categoryId: "cat-market",
		accountId: "acc-nubank",
	},
	{
		day: 15,
		description: "Internet",
		type: "expense",
		amountCents: 13000,
		categoryId: "cat-subscriptions",
		accountId: "acc-nubank",
		fixed: true,
	},
	{
		day: 18,
		description: "Pizza sexta",
		type: "expense",
		amountCents: 7800,
		categoryId: "cat-food",
	},
	{
		day: 20,
		description: "Água",
		type: "expense",
		amountCents: 24000,
		categoryId: "cat-home",
		accountId: "acc-nubank",
	},
	{
		day: 22,
		description: "Simples Nacional",
		type: "expense",
		amountCents: 18000,
		categoryId: "cat-taxes",
		accountId: "acc-nubank",
	},
	{
		day: 22,
		description: "Financiamento do carro",
		type: "expense",
		amountCents: 148808,
		categoryId: "cat-loan",
		accountId: "acc-nubank",
		installment: { current: 14, total: 48 },
	},
	{
		day: 25,
		description: "Freela landing page",
		type: "income",
		amountCents: 350000,
		categoryId: "cat-extra",
		accountId: "acc-nubank",
	},
	{
		day: 25,
		description: "Recarga celular",
		type: "expense",
		amountCents: 3000,
		categoryId: "cat-subscriptions",
	},
	{
		day: 27,
		description: "Assinatura de IA",
		type: "expense",
		amountCents: 55500,
		categoryId: "cat-subscriptions",
		accountId: "acc-nubank",
	},
	{
		day: 28,
		description: "Rendimento da reserva",
		type: "income",
		amountCents: 4210,
		categoryId: "cat-invest",
		accountId: "acc-savings",
	},
	{
		day: 28,
		description: "Reembolso entre amigos",
		type: "income",
		amountCents: 6000,
		categoryId: "cat-extra",
		ignored: true,
	},
];

function byId<T extends { id: string }>(items: T[], id: string | undefined) {
	return items.find((item) => item.id === id) ?? null;
}

function buildMonth(month: string, today: DateKey): Transaction[] {
	const { end } = monthRange(month);
	const lastDay = Number(end.slice(-2));
	return seeds.map((seed, index) => {
		const date = `${month}-${String(Math.min(seed.day, lastDay)).padStart(2, "0")}`;
		const account = byId(accountsMock, seed.accountId) ?? accountsMock[0];
		return {
			id: `${month}-${index}`,
			type: seed.type,
			amountCents: seed.amountCents,
			date,
			description: seed.description,
			paid: date <= today,
			ignored: seed.ignored ?? false,
			fixed: seed.fixed ?? false,
			note: seed.note ?? null,
			installment: seed.installment ?? null,
			category: byId(categoriesMock, seed.categoryId),
			account,
			toAccount: byId(accountsMock, seed.toAccountId),
		};
	});
}

/** Gastos dos últimos dias, para o gráfico da semana e os limites terem vida. */
const recentSeeds: (Omit<Seed, "day"> & { daysAgo: number })[] = [
	{
		daysAgo: 0,
		description: "Mercado do bairro",
		type: "expense",
		amountCents: 8640,
		categoryId: "cat-market",
	},
	{
		daysAgo: 0,
		description: "Pizza de domingo",
		type: "expense",
		amountCents: 6400,
		categoryId: "cat-food",
	},
	{
		daysAgo: 1,
		description: "Lanche da tarde",
		type: "expense",
		amountCents: 2200,
		categoryId: "cat-food",
	},
	{
		daysAgo: 2,
		description: "Delivery japonês",
		type: "expense",
		amountCents: 3000,
		categoryId: "cat-food",
		accountId: "acc-nubank",
	},
	{
		daysAgo: 2,
		description: "Uber",
		type: "expense",
		amountCents: 2790,
		categoryId: "cat-transport",
		accountId: "acc-nubank",
	},
	{
		daysAgo: 3,
		description: "Hortifruti",
		type: "expense",
		amountCents: 12400,
		categoryId: "cat-market",
	},
	{
		daysAgo: 3,
		description: "Venda no marketplace",
		type: "income",
		amountCents: 18000,
		categoryId: "cat-extra",
		accountId: "acc-nubank",
	},
	{
		daysAgo: 4,
		description: "Cinema",
		type: "expense",
		amountCents: 6000,
		categoryId: "cat-shopping",
	},
	{
		daysAgo: 5,
		description: "Guardar para a viagem",
		type: "transfer",
		amountCents: 24000,
		accountId: "acc-nubank",
		toAccountId: "acc-savings",
	},
];

function buildRecent(today: DateKey): Transaction[] {
	return recentSeeds.map((seed, index) => ({
		id: `recent-${index}`,
		type: seed.type,
		amountCents: seed.amountCents,
		date: addDays(today, -seed.daysAgo),
		description: seed.description,
		paid: true,
		ignored: false,
		fixed: false,
		note: null,
		installment: null,
		category: byId(categoriesMock, seed.categoryId),
		account: byId(accountsMock, seed.accountId) ?? accountsMock[0],
		toAccount: byId(accountsMock, seed.toAccountId),
	}));
}

/** Seis meses antes e um depois do mês de `today`, mais os gastos recentes. */
export function buildTransactionsMock(today: DateKey): Transaction[] {
	const current = toMonthKey(today);
	return [
		...[-6, -5, -4, -3, -2, -1, 0, 1].flatMap((delta) =>
			buildMonth(shiftMonth(current, delta), today),
		),
		...buildRecent(today),
	];
}
