import { listAccounts } from "~/features/accounts/services/account-service";
import { listCategories } from "~/features/categories/services/category-service";
import { TransactionFormDialog } from "~/features/transactions/components/transaction-form-dialog";

/** Server Component: busca as opções dos selects e monta o diálogo. */
export async function TransactionFormLoader() {
	const [categories, accounts] = await Promise.all([
		listCategories(),
		listAccounts(),
	]);
	return <TransactionFormDialog options={{ categories, accounts }} />;
}
