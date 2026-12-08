"use client";

import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import type { Account } from "~/features/accounts/types/account-types";
import { settleTransactionAction } from "~/features/transactions/actions/transaction-actions";
import { TransactionDateField } from "~/features/transactions/components/transaction-date-field";
import { transactionTypeTheme } from "~/features/transactions/components/transaction-form";
import { useTransactionForm } from "~/features/transactions/components/transaction-form-provider";
import type { SettleTransactionErrors } from "~/features/transactions/schemas/settle-transaction-schema";
import type {
	Transaction,
	TransactionType,
} from "~/features/transactions/types/transaction-types";
import { Amount } from "~/shared/components/amount";
import { FormPanel } from "~/shared/components/form-panel";
import { FormRow } from "~/shared/components/form-row";
import {
	CalculatorIcon,
	CalendarIcon,
	WalletIcon,
} from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import { Field, FieldError, FieldLabel } from "~/shared/components/ui/field";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/shared/components/ui/select";
import { useMoneyMask } from "~/shared/hooks/use-money-mask";
import { cn } from "~/shared/lib/utils";

const FORM_ID = "transaction-settle-form";

const titles: Record<TransactionType, string> = {
	expense: "Efetivar despesa?",
	income: "Efetivar receita?",
	transfer: "Efetivar transferência?",
};

const amountToInput = (cents: number) =>
	(cents / 100).toFixed(2).replace(".", ",");

/**
 * "Efetivar" como no Mobills: diferente do editar, só confirma o valor pago
 * (pode ser parcial), a data e a conta.
 */
export function TransactionSettleDialog({ accounts }: { accounts: Account[] }) {
	const { settling, closeSettle } = useTransactionForm();
	const isIncome = settling?.type === "income";
	return (
		<FormPanel
			open={Boolean(settling)}
			onOpenChange={(open) => {
				if (!open) closeSettle();
			}}
			title={titles[settling?.type ?? "expense"]}
			description="Confirme o valor pago, a data e a conta."
			footer={
				<Button type="submit" form={FORM_ID} size="xl" className="md:min-w-40">
					{isIncome ? "Receber" : "Pagar"}
				</Button>
			}
		>
			{settling ? (
				<SettleForm
					key={settling.id}
					transaction={settling}
					accounts={accounts}
					onDone={closeSettle}
				/>
			) : null}
		</FormPanel>
	);
}

function SettleForm({
	transaction,
	accounts,
	onDone,
}: {
	transaction: Transaction;
	accounts: Account[];
	onDone: () => void;
}) {
	const id = useId();
	const theme = transactionTypeTheme[transaction.type];
	const isTransfer = transaction.type === "transfer";
	const [errors, setErrors] = useState<SettleTransactionErrors>({});
	const [isPending, startTransition] = useTransition();
	const amountMask = useMoneyMask(amountToInput(transaction.amountCents));
	const accountItems = accounts.map((a) => ({ value: a.id, label: a.name }));

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (isPending) return;
		const raw = Object.fromEntries(new FormData(event.currentTarget));
		startTransition(async () => {
			const response = await settleTransactionAction(transaction.id, raw);
			if (!response.ok) {
				setErrors(response.errors);
				if (response.errors.form) toast.error(response.errors.form);
				return;
			}
			toast.success(
				transaction.type === "income" ? "Receita recebida" : "Pagamento feito",
				{ description: transaction.description },
			);
			onDone();
		});
	}

	return (
		<form
			id={FORM_ID}
			noValidate
			onSubmit={handleSubmit}
			className="flex flex-col gap-6 pt-2"
		>
			<p className="text-muted-foreground text-sm">
				{transaction.type === "income"
					? "O valor entra no saldo da conta."
					: "O valor sai do saldo da conta."}{" "}
				Pagou só uma parte? Ajuste o valor.
			</p>

			<Field data-invalid={Boolean(errors.amount) || undefined}>
				<FormRow icon={CalculatorIcon}>
					<label
						htmlFor={`${id}-amount`}
						className={cn(
							"flex flex-1 items-baseline gap-2 border-b-2 pb-1",
							theme.underline,
						)}
					>
						<span className="sr-only">Valor pago</span>
						<span
							className={cn("font-heading font-light text-2xl", theme.amount)}
						>
							R$
						</span>
						<input
							id={`${id}-amount`}
							name="amount"
							autoComplete="off"
							placeholder="0,00"
							{...amountMask}
							aria-invalid={Boolean(errors.amount) || undefined}
							className={cn(
								"w-full min-w-0 bg-transparent font-heading font-light text-4xl tabular-nums outline-none placeholder:text-muted-foreground/60",
								theme.amount,
							)}
						/>
					</label>
				</FormRow>
				<FieldError className="pl-9">{errors.amount}</FieldError>
				<p className="pl-9 text-muted-foreground text-xs">
					Previsto: <Amount cents={transaction.amountCents} size="sm" />
				</p>
			</Field>

			<FormRow icon={CalendarIcon}>
				{/* Como no Mobills: começa em "Hoje". */}
				<TransactionDateField
					error={errors.date}
					activeClassName={theme.chip}
				/>
			</FormRow>

			{isTransfer ? null : (
				<FormRow icon={WalletIcon}>
					<Field data-invalid={Boolean(errors.accountId) || undefined}>
						<FieldLabel id={`${id}-account`} className="sr-only">
							Conta
						</FieldLabel>
						<Select
							name="accountId"
							items={accountItems}
							defaultValue={transaction.account.id}
						>
							<SelectTrigger
								className="w-full"
								aria-labelledby={`${id}-account`}
								aria-invalid={Boolean(errors.accountId) || undefined}
							>
								<SelectValue placeholder="Conta" />
							</SelectTrigger>
							<SelectContent>
								{accountItems.map((item) => (
									<SelectItem key={item.value} value={item.value}>
										{item.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<FieldError>{errors.accountId}</FieldError>
					</Field>
				</FormRow>
			)}
		</form>
	);
}
