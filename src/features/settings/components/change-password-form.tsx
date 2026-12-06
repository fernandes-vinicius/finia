"use client";

import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { FormAlert } from "~/features/auth/components/form-alert";
import { authClient } from "~/features/auth/lib/auth-client";
import { PASSWORD_MIN } from "~/features/auth/schemas/auth-schemas";
import { authErrorMessage } from "~/features/auth/utils/auth-errors";
import { parseChangePassword } from "~/features/settings/schemas/settings-schemas";
import { PasswordInput } from "~/shared/components/password-input";
import { Button } from "~/shared/components/ui/button";
import { Checkbox } from "~/shared/components/ui/checkbox";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "~/shared/components/ui/field";

export function ChangePasswordForm() {
	const formRef = useRef<HTMLFormElement>(null);
	const [isPending, startTransition] = useTransition();
	const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
	const [formError, setFormError] = useState<string | null>(null);

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const result = parseChangePassword(
			Object.fromEntries(new FormData(event.currentTarget)),
		);
		if (!result.success) {
			setErrors(result.errors);
			return;
		}
		setErrors({});
		setFormError(null);
		startTransition(async () => {
			const { error } = await authClient.changePassword(result.data);
			if (error) {
				if (error.code === "INVALID_PASSWORD")
					setErrors({ currentPassword: "Senha atual incorreta" });
				else setFormError(authErrorMessage(error));
				return;
			}
			toast.success(
				result.data.revokeOtherSessions
					? "Senha alterada. Saímos dos outros aparelhos."
					: "Senha alterada",
			);
			formRef.current?.reset();
		});
	}

	return (
		<form
			ref={formRef}
			noValidate
			onSubmit={handleSubmit}
			className="flex flex-col gap-6"
		>
			<FormAlert message={formError} />
			<FieldGroup className="grid grid-cols-1 gap-6 md:grid-cols-3">
				<Field data-invalid={Boolean(errors.currentPassword) || undefined}>
					<FieldLabel htmlFor="current-password">Senha atual</FieldLabel>
					<PasswordInput
						id="current-password"
						name="currentPassword"
						autoComplete="current-password"
						aria-invalid={Boolean(errors.currentPassword) || undefined}
					/>
					<FieldError>{errors.currentPassword}</FieldError>
				</Field>
				<Field data-invalid={Boolean(errors.newPassword) || undefined}>
					<FieldLabel htmlFor="new-password">Nova senha</FieldLabel>
					<PasswordInput
						id="new-password"
						name="newPassword"
						autoComplete="new-password"
						aria-invalid={Boolean(errors.newPassword) || undefined}
					/>
					<FieldDescription>
						Pelo menos {PASSWORD_MIN} caracteres.
					</FieldDescription>
					<FieldError>{errors.newPassword}</FieldError>
				</Field>
				<Field data-invalid={Boolean(errors.confirmPassword) || undefined}>
					<FieldLabel htmlFor="confirm-password">
						Repita a nova senha
					</FieldLabel>
					<PasswordInput
						id="confirm-password"
						name="confirmPassword"
						autoComplete="new-password"
						aria-invalid={Boolean(errors.confirmPassword) || undefined}
					/>
					<FieldError>{errors.confirmPassword}</FieldError>
				</Field>
			</FieldGroup>
			<div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
				<Field orientation="horizontal" className="w-auto">
					<Checkbox
						id="revoke-others"
						name="revokeOtherSessions"
						defaultChecked
					/>
					<FieldLabel htmlFor="revoke-others" className="font-normal">
						Sair dos outros aparelhos
					</FieldLabel>
				</Field>
				<Button type="submit" size="xl" disabled={isPending}>
					{isPending ? "Alterando…" : "Alterar senha"}
				</Button>
			</div>
		</form>
	);
}
