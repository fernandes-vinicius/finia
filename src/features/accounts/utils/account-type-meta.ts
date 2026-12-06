import type { AccountType } from "~/features/accounts/types/account-types";
import {
	LandmarkIcon,
	type LucideIcon,
	PiggyBankIcon,
	TrendingUpIcon,
	WalletIcon,
} from "~/shared/components/icons";

export const accountTypeMeta: Record<
	AccountType,
	{ label: string; icon: LucideIcon }
> = {
	wallet: { label: "Carteira", icon: WalletIcon },
	checking: { label: "Conta corrente", icon: LandmarkIcon },
	savings: { label: "Poupança / reserva", icon: PiggyBankIcon },
	investment: { label: "Investimentos", icon: TrendingUpIcon },
};
