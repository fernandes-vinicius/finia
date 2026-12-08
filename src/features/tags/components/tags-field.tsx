"use client";

import { type KeyboardEvent, useId, useState } from "react";
import type { Tag } from "~/features/tags/types/tag-types";
import {
	MAX_TAG_LENGTH,
	MAX_TAGS,
	normalizeTagName,
} from "~/features/tags/utils/tag-names";
import { PlusIcon, XIcon } from "~/shared/components/icons";
import { Badge } from "~/shared/components/ui/badge";
import { Button } from "~/shared/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldLabel,
} from "~/shared/components/ui/field";
import { Input } from "~/shared/components/ui/input";

const sameTag = (a: string, b: string) =>
	a.toLocaleLowerCase("pt-BR") === b.toLocaleLowerCase("pt-BR");

/**
 * Tags opcionais: escolhe entre as que já existem ou cria digitando (Enter ou
 * vírgula). Envia a lista como JSON no campo escondido `name`.
 */
export function TagsField({
	name = "tags",
	defaultValue = [],
	suggestions,
}: {
	name?: string;
	defaultValue?: string[];
	suggestions: Tag[];
}) {
	const id = useId();
	const [selected, setSelected] = useState<string[]>(defaultValue);
	const [draft, setDraft] = useState("");
	const full = selected.length >= MAX_TAGS;

	const add = (raw: string) => {
		const tag = normalizeTagName(raw);
		setDraft("");
		if (!tag || full || selected.some((item) => sameTag(item, tag))) return;
		// Reaproveita a grafia da tag existente ("viagem" → "Viagem").
		const existing = suggestions.find((item) => sameTag(item.name, tag));
		setSelected((current) => [...current, existing?.name ?? tag]);
	};
	const remove = (tag: string) =>
		setSelected((current) => current.filter((item) => item !== tag));

	const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === "Enter" || event.key === ",") {
			// Enter não envia o formulário: adiciona a tag.
			event.preventDefault();
			add(draft);
		}
		if (event.key === "Backspace" && !draft && selected.length > 0) {
			remove(selected[selected.length - 1]);
		}
	};

	const query = normalizeTagName(draft).toLocaleLowerCase("pt-BR");
	const available = suggestions
		.filter((tag) => !selected.some((item) => sameTag(item, tag.name)))
		.filter((tag) =>
			query ? tag.name.toLocaleLowerCase("pt-BR").includes(query) : true,
		)
		.slice(0, 12);

	return (
		<Field>
			<FieldLabel htmlFor={`${id}-input`} className="sr-only">
				Tags
			</FieldLabel>
			<input type="hidden" name={name} value={JSON.stringify(selected)} />
			{selected.length > 0 ? (
				<ul aria-label="Tags escolhidas" className="flex flex-wrap gap-2">
					{selected.map((tag) => (
						<li key={tag}>
							<Badge className="h-7 gap-1 pr-1 text-sm">
								#{tag}
								<button
									type="button"
									aria-label={`Tirar a tag ${tag}`}
									onClick={() => remove(tag)}
									className="rounded-full p-0.5 hover:bg-primary-foreground/20"
								>
									<XIcon aria-hidden="true" className="size-3.5" />
								</button>
							</Badge>
						</li>
					))}
				</ul>
			) : null}
			<div className="flex items-center gap-2">
				<Input
					id={`${id}-input`}
					value={draft}
					maxLength={MAX_TAG_LENGTH + 1}
					disabled={full}
					autoComplete="off"
					enterKeyHint="done"
					placeholder={full ? `Até ${MAX_TAGS} tags` : "Adicionar tag"}
					onChange={(event) => setDraft(event.target.value)}
					onKeyDown={onKeyDown}
				/>
				<Button
					type="button"
					variant="secondary"
					size="icon-lg"
					className="shrink-0 rounded-full"
					aria-label="Adicionar tag"
					disabled={full || !normalizeTagName(draft)}
					onClick={() => add(draft)}
				>
					<PlusIcon />
				</Button>
			</div>
			{available.length > 0 && !full ? (
				<div className="flex flex-wrap gap-2">
					{available.map((tag) => (
						<Button
							key={tag.id}
							type="button"
							variant="outline"
							size="sm"
							className="rounded-full"
							onClick={() => add(tag.name)}
						>
							#{tag.name}
						</Button>
					))}
				</div>
			) : null}
			<FieldDescription>
				Opcional. Ex.: viagem, trabalho. Ajuda a achar na busca.
			</FieldDescription>
		</Field>
	);
}
