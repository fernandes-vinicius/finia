import { listAccounts } from "~/features/accounts/services/account-service";
import { getCurrentUser } from "~/features/auth/services/session-service";
import { listCategories } from "~/features/categories/services/category-service";
import { TransactionFormDialog } from "~/features/transactions/components/transaction-form-dialog";

/** Server Component: busca as opções dos selects e monta o diálogo. */
export async function TransactionFormLoader() {
	const user = await getCurrentUser();
	const [categories, accounts] = await Promise.all([
		listCategories(user.id),
		listAccounts(user.id),
	]);
	return <TransactionFormDialog options={{ categories, accounts }} />;
}
