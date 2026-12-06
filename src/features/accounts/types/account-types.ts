export type AccountType = "wallet" | "checking" | "savings" | "investment";

export type Account = {
	id: string;
	name: string;
	type: AccountType;
	initialBalanceCents: number;
};
