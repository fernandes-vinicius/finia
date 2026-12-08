"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { CategoryIcon } from "~/features/categories/components/category-icon";
import { TagsField } from "~/features/tags";
import { saveTransactionAction } from "~/features/transactions/actions/transaction-actions";
import { TransactionDateField } from "~/features/transactions/components/transaction-date-field";
import { TransactionEditScopeDialog } from "~/features/transactions/components/transaction-edit-scope-dialog";
import {
	formDataToObject,
	parseTransactionForm,
	type TransactionFormErrors,
} from "~/features/transactions/schemas/transaction-form-schema";
import {
	type TransactionFormMode,
	type TransactionFormOptions,
	transactionTypeLabels,
} from "~/features/transactions/types/transaction-form-types";
import type {
	Transaction,
	TransactionType,
} from "~/features/transactions/types/transaction-types";
import {
	asksEditScope,
	type EditScope,
	isFixedSeries,
} from "~/features/transactions/utils/edit-scopes";
import { fixedRuleOptions } from "~/features/transactions/utils/fixed-rule";
import { FormRow } from "~/shared/components/form-row";
import {
	ArrowLeftIcon,
	ArrowLeftRightIcon,
	BookmarkIcon,
	CalculatorIcon,
	CalendarIcon,
	ChevronRightIcon,
	CircleCheckIcon,
	FileTextIcon,
	InfoIcon,
	LandmarkIcon,
	NotebookPenIcon,
	PinIcon,
	RepeatIcon,
	TagIcon,
} from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "~/shared/components/ui/field";
import { Input } from "~/shared/components/ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from "~/shared/components/ui/input-group";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/shared/components/ui/select";
import { Switch } from "~/shared/components/ui/switch";
import { Textarea } from "~/shared/components/ui/textarea";
import { useIsMobile } from "~/shared/hooks/use-mobile";
import { useMoneyMask } from "~/shared/hooks/use-money-mask";
import { type DateKey, todayKey } from "~/shared/lib/dates";
import { cn } from "~/shared/lib/utils";

/** Cor de cada tipo (DS: despesa salmão, receita ciano, transferência violeta). */
export const transactionTypeTheme: Record<
	TransactionType,
	{ amount: string; underline: string; chip: string }
> = {
	expense: {
		amount: "text-destructive",
		underline: "border-chart-3",
		chip: "aria-pressed:border-chart-3 aria-pressed:bg-chart-3/15 aria-pressed:text-destructive",
	},
	income: {
		amount: "text-chart-4",
		underline: "border-chart-1",
		chip: "aria-pressed:border-chart-1 aria-pressed:bg-chart-1/15 aria-pressed:text-chart-4",
	},
	transfer: {
		amount: "text-foreground",
		underline: "border-chart-2",
		chip: "aria-pressed:border-chart-2 aria-pressed:bg-chart-2/15 aria-pressed:text-accent-foreground",
	},
};

type TransactionFormProps = {
	id: string;
	mode: TransactionFormMode;
	type: TransactionType;
	transaction: Transaction | null;
	options: TransactionFormOptions;
	detailsOpen: boolean;
	onDetailsOpenChange: (open: boolean) => void;
	onSaved: (keepOpen: boolean) => void;
};

const repeatUnitItems = [
	{ value: "days", label: "Dias" },
	{ value: "weeks", label: "Semanas" },
	{ value: "months", label: "Meses" },
	{ value: "years", label: "Anos" },
];

const amountToInput = (cents: number) =>
	(cents / 100).toFixed(2).replace(".", ",");

const successMessage: Record<TransactionFormMode, string> = {
	create: "adicionada",
	duplicate: "duplicada",
	edit: "atualizada",
};

/**
 * Formulário de transação no jeito do Mobills: valor em destaque, linhas com
 * ícone e "Mais detalhes" num painel lateral (ao lado no desktop, deslizando
 * por cima no celular). Os dois painéis ficam no mesmo <form>.
 */
export function TransactionForm({
	id,
	mode,
	type,
	transaction,
	options,
	detailsOpen,
	onDetailsOpenChange,
	onSaved,
}: TransactionFormProps) {
	const [errors, setErrors] = useState<TransactionFormErrors>({});
	const [isSaving, startTransition] = useTransition();
	const amountRef = useRef<HTMLInputElement>(null);
	const amountMask = useMoneyMask(
		transaction ? amountToInput(transaction.amountCents) : "",
	);
	// O painel foi aberto para digitar o valor: foca nele (como no Mobills).
	useEffect(() => {
		amountRef.current?.focus();
	}, []);
	const [repeat, setRepeat] = useState(false);
	// Editar um mês de fixa (mesmo já gravado) mostra "fixa" ligada: desligar para de repetir.
	const [fixed, setFixed] = useState(
		mode === "edit" && transaction
			? isFixedSeries(transaction)
			: Boolean(transaction?.fixed),
	);
	const [scopeRequest, setScopeRequest] = useState<{
		stopsRepeating: boolean;
		save: (scope: EditScope) => void;
	} | null>(null);
	// Opções de repetição da fixa dependem da data (ex.: "Toda última quarta-feira").
	const [date, setDate] = useState<DateKey>(
		mode === "edit" && transaction ? transaction.date : todayKey(),
	);
	const [fixedRule, setFixedRule] = useState(transaction?.fixedRule ?? "day");
	const fixedRuleItems = fixedRuleOptions(date);
	const fixedRuleValue = fixedRuleItems.some((o) => o.value === fixedRule)
		? fixedRule
		: "day";

	const theme = transactionTypeTheme[type];
	const isTransfer = type === "transfer";
	const categories = options.categories.filter(
		(category) => category.kind === (type === "income" ? "income" : "expense"),
	);
	const categoryItems = categories.map((c) => ({ value: c.id, label: c.name }));
	const accountItems = options.accounts.map((a) => ({
		value: a.id,
		label: a.name,
	}));
	const paidLabel =
		type === "income"
			? "Foi recebida"
			: isTransfer
				? "Foi realizada"
				: "Foi paga";
	// No celular os painéis se sobrepõem: o escondido fica inerte (fora do Tab).
	const isMobile = useIsMobile();

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const submitter = (event.nativeEvent as SubmitEvent)
			.submitter as HTMLButtonElement | null;
		const result = parseTransactionForm(
			formDataToObject(new FormData(event.currentTarget)),
		);
		const showErrors = (errors: TransactionFormErrors) => {
			setErrors(errors);
			// Erros só do painel de detalhes: abre o painel para a pessoa ver.
			if (
				errors.note ||
				errors.repeatTimes ||
				errors.repeatUnit ||
				errors.fixedRule
			)
				onDetailsOpenChange(true);
		};
		if (!result.success) {
			showErrors(result.errors);
			return;
		}
		setErrors({});
		const raw = formDataToObject(new FormData(event.currentTarget));
		const keepOpen = submitter?.value === "save-and-new";
		const data = result.data;
		const save = (scope: EditScope) =>
			startTransition(async () => {
				await runSave(scope);
			});
		const runSave = async (scope: EditScope) => {
			const response = await saveTransactionAction(
				raw,
				mode === "edit" ? transaction?.id : undefined,
				scope,
			);
			setScopeRequest(null);
			if (!response.ok) {
				showErrors(response.errors);
				if (response.errors.form) toast.error(response.errors.form);
				return;
			}
			const created = response.data.created;
			toast.success(
				`${transactionTypeLabels[data.type]} ${successMessage[mode]}`,
				{
					description:
						created > 1
							? `${data.description} · ${created} parcelas`
							: data.description,
				},
			);
			onSaved(keepOpen);
		};
		// Fixas e parcelas: pergunta até onde vai a mudança (como no Mobills).
		if (mode === "edit" && transaction && asksEditScope(transaction)) {
			setScopeRequest({
				stopsRepeating: isFixedSeries(transaction) && !data.fixed,
				save,
			});
			return;
		}
		save("one");
	}

	const accountSelect = (
		name: string,
		labelId: string,
		label: string,
		defaultValue?: string,
		error?: string,
	) => (
		<Field data-invalid={Boolean(error) || undefined}>
			<FieldLabel id={labelId} className="sr-only">
				{label}
			</FieldLabel>
			<Select name={name} items={accountItems} defaultValue={defaultValue}>
				<SelectTrigger
					className="w-full"
					aria-labelledby={labelId}
					aria-invalid={Boolean(error) || undefined}
				>
					<SelectValue placeholder={label} />
				</SelectTrigger>
				<SelectContent>
					{accountItems.map((item) => (
						<SelectItem key={item.value} value={item.value}>
							{item.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
			<FieldError>{error}</FieldError>
		</Field>
	);

	return (
		<>
			<form
				id={id}
				noValidate
				onSubmit={handleSubmit}
				className={cn(
					"grid items-start pt-2",
					detailsOpen && "md:grid-cols-2 md:gap-12",
				)}
			>
				<input type="hidden" name="type" value={type} />

				{/* Painel principal */}
				<div
					inert={detailsOpen && isMobile ? true : undefined}
					className={cn(
						"col-start-1 row-start-1 flex flex-col gap-6 transition-all duration-300 ease-standard",
						detailsOpen &&
							"invisible -translate-x-full opacity-0 md:visible md:translate-x-0 md:opacity-100",
					)}
				>
					<Field data-invalid={Boolean(errors.amount) || undefined}>
						<FormRow icon={CalculatorIcon}>
							<label
								htmlFor={`${id}-amount`}
								className={cn(
									"flex flex-1 items-baseline gap-2 border-b-2 pb-1",
									theme.underline,
								)}
							>
								<span className="sr-only">Valor</span>
								<span
									className={cn(
										"font-heading font-light text-2xl",
										theme.amount,
									)}
								>
									R$
								</span>
								<input
									id={`${id}-amount`}
									name="amount"
									autoComplete="off"
									placeholder="0,00"
									ref={amountRef}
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
					</Field>

					<FormRow icon={CircleCheckIcon}>
						<FieldLabel
							htmlFor={`${id}-paid`}
							className="flex-1 font-normal text-base"
						>
							{paidLabel}
						</FieldLabel>
						<Switch
							id={`${id}-paid`}
							name="paid"
							defaultChecked={mode === "edit" ? transaction?.paid : false}
						/>
					</FormRow>

					<FormRow icon={CalendarIcon}>
						<TransactionDateField
							key={transaction?.id ?? "new"}
							defaultValue={mode === "edit" ? transaction?.date : undefined}
							error={errors.date}
							activeClassName={theme.chip}
							onValueChange={setDate}
						/>
					</FormRow>

					<FormRow icon={FileTextIcon}>
						<Field data-invalid={Boolean(errors.description) || undefined}>
							<FieldLabel htmlFor={`${id}-description`} className="sr-only">
								Descrição
							</FieldLabel>
							<Input
								id={`${id}-description`}
								name="description"
								autoComplete="off"
								placeholder={
									isTransfer
										? "Descrição, ex.: Reserva do mês"
										: "Descrição, ex.: Almoço"
								}
								defaultValue={transaction?.description}
								aria-invalid={Boolean(errors.description) || undefined}
							/>
							<FieldError>{errors.description}</FieldError>
						</Field>
					</FormRow>

					{isTransfer ? (
						<>
							<FormRow icon={LandmarkIcon}>
								{accountSelect(
									"accountId",
									`${id}-account-label`,
									"De qual conta",
									transaction?.account.id ?? options.accounts[0]?.id,
									errors.accountId,
								)}
							</FormRow>
							<FormRow icon={ArrowLeftRightIcon}>
								{accountSelect(
									"toAccountId",
									`${id}-to-account-label`,
									"Para qual conta",
									transaction?.toAccount?.id,
									errors.toAccountId,
								)}
							</FormRow>
						</>
					) : (
						<>
							<FormRow icon={BookmarkIcon}>
								<Field data-invalid={Boolean(errors.categoryId) || undefined}>
									<FieldLabel id={`${id}-category-label`} className="sr-only">
										Categoria
									</FieldLabel>
									<Select
										key={type}
										name="categoryId"
										items={categoryItems}
										defaultValue={
											transaction?.type === type
												? transaction.category?.id
												: undefined
										}
									>
										<SelectTrigger
											className="w-full"
											aria-labelledby={`${id}-category-label`}
											aria-invalid={Boolean(errors.categoryId) || undefined}
										>
											<SelectValue>
												{(value: string | null) => {
													const category = categories.find(
														(c) => c.id === value,
													);
													if (!category)
														return (
															<span className="text-muted-foreground">
																Categoria
															</span>
														);
													return (
														<span className="flex items-center gap-2">
															<CategoryIcon category={category} size="sm" />
															{category.name}
														</span>
													);
												}}
											</SelectValue>
										</SelectTrigger>
										<SelectContent>
											{categories.map((category) => (
												<SelectItem key={category.id} value={category.id}>
													<CategoryIcon category={category} size="sm" />
													{category.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FieldError>{errors.categoryId}</FieldError>
								</Field>
							</FormRow>
							<FormRow icon={LandmarkIcon}>
								{accountSelect(
									"accountId",
									`${id}-account-label`,
									"Conta",
									transaction?.account.id ?? options.accounts[0]?.id,
									errors.accountId,
								)}
							</FormRow>
						</>
					)}

					<FormRow icon={InfoIcon}>
						<FieldLabel
							htmlFor={`${id}-ignored`}
							className="flex flex-1 flex-col items-start gap-0 font-normal text-base"
						>
							Ignorar transação
							<span className="text-muted-foreground text-xs">
								Não entra nos totais nem nos limites.
							</span>
						</FieldLabel>
						<Switch
							id={`${id}-ignored`}
							name="ignored"
							defaultChecked={transaction?.ignored}
						/>
					</FormRow>

					{detailsOpen ? null : (
						<Button
							type="button"
							variant="ghost"
							size="lg"
							className="self-end"
							aria-controls={`${id}-details`}
							aria-expanded={false}
							onClick={() => onDetailsOpenChange(true)}
						>
							Mais detalhes
							<ChevronRightIcon data-icon="inline-end" />
						</Button>
					)}
				</div>

				{/* Mais detalhes: ao lado no desktop, desliza por cima no celular */}
				<section
					id={`${id}-details`}
					aria-label="Mais detalhes"
					inert={detailsOpen ? undefined : true}
					className={cn(
						"col-start-1 row-start-1 flex flex-col gap-6 transition-all duration-300 ease-standard",
						detailsOpen
							? "md:fade-in md:slide-in-from-right-8 translate-x-0 opacity-100 md:col-start-2 md:animate-in"
							: "invisible translate-x-full opacity-0 md:hidden",
					)}
				>
					<Button
						type="button"
						variant="ghost"
						size="lg"
						className="self-start md:hidden"
						onClick={() => onDetailsOpenChange(false)}
					>
						<ArrowLeftIcon data-icon="inline-start" />
						Voltar
					</Button>

					<FormRow icon={NotebookPenIcon} className="items-start">
						<Field data-invalid={Boolean(errors.note) || undefined}>
							<FieldLabel htmlFor={`${id}-note`} className="sr-only">
								Observação
							</FieldLabel>
							<Textarea
								id={`${id}-note`}
								name="note"
								rows={3}
								placeholder="Observação"
								defaultValue={transaction?.note ?? ""}
							/>
							<FieldError>{errors.note}</FieldError>
						</Field>
					</FormRow>

					<FormRow icon={TagIcon} className="items-start">
						<TagsField
							defaultValue={transaction?.tags.map((tag) => tag.name) ?? []}
							suggestions={options.tags}
						/>
					</FormRow>

					{isTransfer ? null : (
						<FormRow icon={PinIcon}>
							<FieldLabel
								htmlFor={`${id}-fixed`}
								className="flex flex-1 flex-col items-start gap-0 font-normal text-base"
							>
								{type === "income" ? "Receita fixa" : "Despesa fixa"}
								<span className="text-muted-foreground text-xs">
									Se repete todo mês, sem data para acabar.
								</span>
							</FieldLabel>
							<Switch
								id={`${id}-fixed`}
								name="fixed"
								checked={fixed}
								onCheckedChange={setFixed}
							/>
						</FormRow>
					)}
					{fixed && !isTransfer ? (
						<div className="fade-in slide-in-from-top-2 animate-in pl-9 duration-200">
							<Field data-invalid={Boolean(errors.fixedRule) || undefined}>
								<FieldLabel id={`${id}-fixed-rule-label`} className="sr-only">
									Como se repete
								</FieldLabel>
								<Select
									name="fixedRule"
									items={fixedRuleItems}
									value={fixedRuleValue}
									onValueChange={(value) => value && setFixedRule(value)}
								>
									<SelectTrigger
										className="w-full"
										aria-labelledby={`${id}-fixed-rule-label`}
									>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{fixedRuleItems.map((item) => (
											<SelectItem key={item.value} value={item.value}>
												{item.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								<FieldDescription>
									As opções seguem a data escolhida acima.
								</FieldDescription>
								<FieldError>{errors.fixedRule}</FieldError>
							</Field>
						</div>
					) : null}

					{/* Fixa já se repete todo mês: a repetição some. */}
					{fixed && !isTransfer ? null : (
						<>
							<FormRow icon={RepeatIcon}>
								<FieldLabel
									htmlFor={`${id}-repeat`}
									className="flex flex-1 flex-col items-start gap-0 font-normal text-base"
								>
									Repetir
									<span className="text-muted-foreground text-xs">
										Lança várias vezes, como num parcelamento.
									</span>
								</FieldLabel>
								<Switch
									id={`${id}-repeat`}
									name="repeat"
									checked={repeat}
									onCheckedChange={setRepeat}
								/>
							</FormRow>
							{repeat ? (
								<div className="fade-in slide-in-from-top-2 grid animate-in grid-cols-2 gap-3 pl-9 duration-200">
									<Field
										data-invalid={Boolean(errors.repeatTimes) || undefined}
									>
										<FieldLabel
											htmlFor={`${id}-repeat-times`}
											className="sr-only"
										>
											Quantas vezes
										</FieldLabel>
										<InputGroup>
											<InputGroupInput
												id={`${id}-repeat-times`}
												name="repeatTimes"
												type="number"
												inputMode="numeric"
												min={2}
												max={120}
												defaultValue={2}
											/>
											<InputGroupAddon align="inline-end">
												<InputGroupText>vezes</InputGroupText>
											</InputGroupAddon>
										</InputGroup>
										<FieldError>{errors.repeatTimes}</FieldError>
									</Field>
									<Field data-invalid={Boolean(errors.repeatUnit) || undefined}>
										<FieldLabel
											id={`${id}-repeat-unit-label`}
											className="sr-only"
										>
											A cada
										</FieldLabel>
										<Select
											name="repeatUnit"
											items={repeatUnitItems}
											defaultValue="months"
										>
											<SelectTrigger
												className="w-full"
												aria-labelledby={`${id}-repeat-unit-label`}
											>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{repeatUnitItems.map((item) => (
													<SelectItem key={item.value} value={item.value}>
														{item.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
										<FieldError>{errors.repeatUnit}</FieldError>
									</Field>
								</div>
							) : null}
						</>
					)}

					<Button
						type="button"
						variant="ghost"
						size="lg"
						className="hidden self-end md:inline-flex"
						aria-controls={`${id}-details`}
						aria-expanded
						onClick={() => onDetailsOpenChange(false)}
					>
						Menos detalhes
						<ChevronRightIcon data-icon="inline-end" className="rotate-180" />
					</Button>
				</section>
			</form>
			{scopeRequest && transaction ? (
				<TransactionEditScopeDialog
					transaction={transaction}
					stopsRepeating={scopeRequest.stopsRepeating}
					pending={isSaving}
					onConfirm={scopeRequest.save}
					onCancel={() => setScopeRequest(null)}
				/>
			) : null}
		</>
	);
}
