"use client";

import { useQueryStates } from "nuqs";
import { type ReactNode, useState } from "react";
import type { Account } from "~/features/accounts/types/account-types";
import type { Category } from "~/features/categories/types/category-types";
import {
	transactionStatusOptions,
	transactionsSearchParams,
} from "~/features/transactions/search-params";
import type { TransactionStatusFilter } from "~/features/transactions/types/transaction-types";
import { FilterIcon } from "~/shared/components/icons";
import { SegmentedControl } from "~/shared/components/segmented-control";
import { Badge } from "~/shared/components/ui/badge";
import { Button } from "~/shared/components/ui/button";
import { Checkbox } from "~/shared/components/ui/checkbox";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
} from "~/shared/components/ui/drawer";
import {
	Field,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "~/shared/components/ui/field";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from "~/shared/components/ui/sheet";
import { useIsMobile } from "~/shared/hooks/use-mobile";

const statusOptions = transactionStatusOptions.map((value) => ({
	value,
	label: { all: "Todas", paid: "Pagas", pending: "Pendentes" }[value],
}));

type TransactionFiltersSheetProps = {
	categories: Category[];
	accounts: Account[];
};

type Draft = {
	situacao: TransactionStatusFilter;
	categorias: string[];
	contas: string[];
};

function toggle(list: string[], id: string, checked: boolean) {
	return checked ? [...list, id] : list.filter((item) => item !== id);
}

/** Filtros avançados: gaveta no celular (com rolagem), painel lateral no desktop. */
export function TransactionFiltersSheet({
	categories,
	accounts,
}: TransactionFiltersSheetProps) {
	const isMobile = useIsMobile();
	const [open, setOpen] = useState(false);
	const [params, setParams] = useQueryStates(
		{
			situacao: transactionsSearchParams.situacao,
			categorias: transactionsSearchParams.categorias,
			contas: transactionsSearchParams.contas,
			pagina: transactionsSearchParams.pagina,
		},
		{ shallow: false, scroll: false },
	);
	const [draft, setDraft] = useState<Draft>(params);
	const activeCount =
		params.categorias.length +
		params.contas.length +
		(params.situacao === "all" ? 0 : 1);

	const onOpenChange = (next: boolean) => {
		if (next) setDraft(params);
		setOpen(next);
	};
	const apply = (next: Draft) => {
		setParams({
			situacao: next.situacao === "all" ? null : next.situacao,
			categorias: next.categorias.length ? next.categorias : null,
			contas: next.contas.length ? next.contas : null,
			pagina: null,
		});
		setOpen(false);
	};

	const checklist = (
		legend: string,
		key: "categorias" | "contas",
		items: { id: string; name: string }[],
	) => (
		<FieldSet>
			<FieldLegend variant="label">{legend}</FieldLegend>
			<div className="grid grid-cols-2 gap-x-4 gap-y-3">
				{items.map((item) => (
					<Field key={item.id} orientation="horizontal">
						<Checkbox
							id={`filter-${key}-${item.id}`}
							checked={draft[key].includes(item.id)}
							onCheckedChange={(checked) =>
								setDraft((current) => ({
									...current,
									[key]: toggle(current[key], item.id, checked),
								}))
							}
						/>
						<FieldLabel
							htmlFor={`filter-${key}-${item.id}`}
							className="font-normal"
						>
							{item.name}
						</FieldLabel>
					</Field>
				))}
			</div>
		</FieldSet>
	);

	const body = (
		<div className="flex flex-col gap-6">
			<FieldSet>
				<FieldLegend variant="label">Situação</FieldLegend>
				<SegmentedControl
					label="Situação"
					value={draft.situacao}
					options={statusOptions}
					onValueChange={(situacao) =>
						setDraft((current) => ({ ...current, situacao }))
					}
				/>
			</FieldSet>
			{checklist(
				"Categorias de despesa",
				"categorias",
				categories.filter((c) => c.kind === "expense"),
			)}
			{checklist(
				"Categorias de receita",
				"categorias",
				categories.filter((c) => c.kind === "income"),
			)}
			{checklist("Contas", "contas", accounts)}
		</div>
	);
	const footer: ReactNode = (
		<div className="grid w-full grid-cols-2 gap-2">
			<Button
				variant="outline"
				size="lg"
				onClick={() => apply({ situacao: "all", categorias: [], contas: [] })}
			>
				Limpar
			</Button>
			<Button size="lg" onClick={() => apply(draft)}>
				Aplicar
			</Button>
		</div>
	);
	const trigger = (
		<Button
			variant="secondary"
			size="icon-lg"
			className="relative size-11 gap-2 rounded-full md:w-auto md:px-4"
			aria-label={
				activeCount > 0 ? `Filtros (${activeCount} ativos)` : "Filtros"
			}
			onClick={() => onOpenChange(true)}
		>
			<FilterIcon />
			<span className="hidden md:inline">Filtros</span>
			{activeCount > 0 ? (
				<Badge className="absolute -top-1 -right-1 md:static">
					{activeCount}
				</Badge>
			) : null}
		</Button>
	);
	const title = "Filtros";
	const description = "Refine as transações do mês.";

	return (
		<>
			{trigger}
			{isMobile ? (
				<Drawer open={open} onOpenChange={onOpenChange}>
					<DrawerContent>
						<DrawerHeader>
							<DrawerTitle>{title}</DrawerTitle>
							<DrawerDescription>{description}</DrawerDescription>
						</DrawerHeader>
						<div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2">
							{body}
						</div>
						<DrawerFooter>{footer}</DrawerFooter>
					</DrawerContent>
				</Drawer>
			) : (
				<Sheet open={open} onOpenChange={onOpenChange}>
					<SheetContent side="right" className="flex flex-col">
						<SheetHeader>
							<SheetTitle>{title}</SheetTitle>
							<SheetDescription>{description}</SheetDescription>
						</SheetHeader>
						<div className="min-h-0 flex-1 overflow-y-auto px-4">{body}</div>
						<SheetFooter>{footer}</SheetFooter>
					</SheetContent>
				</Sheet>
			)}
		</>
	);
}
