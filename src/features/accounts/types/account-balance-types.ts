import type { Account } from "~/features/accounts/types/account-types";

export type AccountBalance = {
	account: Account;
	balanceCents: number;
};
