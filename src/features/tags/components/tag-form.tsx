"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveTagAction } from "~/features/tags/actions/tag-actions";
import {
	parseTagForm,
	type TagFormErrors,
} from "~/features/tags/schemas/tag-form-schema";
import type { Tag } from "~/features/tags/types/tag-types";
import { MAX_TAG_LENGTH } from "~/features/tags/utils/tag-names";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "~/shared/components/ui/field";
import { Input } from "~/shared/components/ui/input";

type TagFormProps = {
	id: string;
	tag: Tag | null;
	onSaved: () => void;
};

export function TagForm({ id, tag, onSaved }: TagFormProps) {
	const [errors, setErrors] = useState<TagFormErrors>({});
	const [isPending, startTransition] = useTransition();
	const isEdit = Boolean(tag);

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (isPending) return;
		const raw = Object.fromEntries(new FormData(event.currentTarget));
		const result = parseTagForm(raw);
		if (!result.success) {
			setErrors(result.errors);
			return;
		}
		setErrors({});
		const name = result.data.name;
		startTransition(async () => {
			const response = await saveTagAction(raw, tag?.id);
			if (!response.ok) {
				setErrors(response.errors);
				if (response.errors.form) toast.error(response.errors.form);
				return;
			}
			toast.success(isEdit ? "Tag renomeada" : "Tag criada", {
				description: `#${name}`,
			});
			onSaved();
		});
	}

	return (
		<form id={id} noValidate onSubmit={handleSubmit}>
			<FieldGroup>
				<Field data-invalid={Boolean(errors.name) || undefined}>
					<FieldLabel htmlFor={`${id}-name`}>Nome</FieldLabel>
					<Input
						id={`${id}-name`}
						name="name"
						autoComplete="off"
						maxLength={MAX_TAG_LENGTH + 5}
						placeholder="Ex.: viagem, trabalho, presente"
						defaultValue={tag?.name}
						aria-invalid={Boolean(errors.name) || undefined}
					/>
					<FieldError>{errors.name}</FieldError>
					{isEdit ? (
						<FieldDescription>
							O novo nome aparece em todas as transações com essa tag.
						</FieldDescription>
					) : null}
				</Field>
			</FieldGroup>
		</form>
	);
}
