"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { authClient } from "~/features/auth/lib/auth-client";
import { authErrorMessage } from "~/features/auth/utils/auth-errors";
import { parseProfile } from "~/features/settings/schemas/settings-schemas";
import { Button } from "~/shared/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "~/shared/components/ui/field";
import { Input } from "~/shared/components/ui/input";
import type { SessionUser } from "~/shared/types/session-user";

export function ProfileForm({ user }: { user: SessionUser }) {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [error, setError] = useState<string | undefined>();

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const result = parseProfile(
			Object.fromEntries(new FormData(event.currentTarget)),
		);
		if (!result.success) {
			setError(result.errors.name);
			return;
		}
		setError(undefined);
		startTransition(async () => {
			const response = await authClient.updateUser({ name: result.data.name });
			if (response.error) {
				toast.error(authErrorMessage(response.error));
				return;
			}
			toast.success("Perfil atualizado");
			router.refresh();
		});
	}

	return (
		<form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
			<FieldGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
				<Field data-invalid={Boolean(error) || undefined}>
					<FieldLabel htmlFor="profile-name">Nome</FieldLabel>
					<Input
						id="profile-name"
						name="name"
						autoComplete="name"
						defaultValue={user.name}
						aria-invalid={Boolean(error) || undefined}
					/>
					<FieldError>{error}</FieldError>
				</Field>
				<Field>
					<FieldLabel htmlFor="profile-email">E-mail</FieldLabel>
					<Input id="profile-email" value={user.email} readOnly aria-readonly />
					<FieldDescription>
						Trocar o e-mail ainda não está disponível.
					</FieldDescription>
				</Field>
			</FieldGroup>
			<Button type="submit" size="xl" className="self-end" disabled={isPending}>
				{isPending ? "Salvando…" : "Salvar perfil"}
			</Button>
		</form>
	);
}
