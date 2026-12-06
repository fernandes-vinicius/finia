import type { Account } from "~/features/accounts/types/account-types";

export const accountsMock: Account[] = [
	{
		id: "acc-wallet",
		name: "Carteira",
		type: "wallet",
		initialBalanceCents: 600000,
	},
	{
		id: "acc-nubank",
		name: "Nubank",
		type: "checking",
		initialBalanceCents: 120000,
	},
	{
		id: "acc-savings",
		name: "Reserva",
		type: "savings",
		initialBalanceCents: 500000,
	},
];
