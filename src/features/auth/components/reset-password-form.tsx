"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormAlert } from "~/features/auth/components/form-alert";
import { authClient } from "~/features/auth/lib/auth-client";
import {
	PASSWORD_MIN,
	parseResetPassword,
} from "~/features/auth/schemas/auth-schemas";
import { authErrorMessage } from "~/features/auth/utils/auth-errors";
import { PasswordInput } from "~/shared/components/password-input";
import { Button } from "~/shared/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "~/shared/components/ui/field";

type ResetPasswordFormProps = {
	/** Token do link do e-mail (`?token=`); `null` se o link veio quebrado ou expirado. */
	token: string | null;
};

/** Cria a nova senha a partir do link enviado por e-mail. */
export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
	const [formError, setFormError] = useState<string | null>(null);

	if (!token) {
		return (
			<div className="flex flex-col gap-4">
				<FormAlert message="Esse link expirou ou já foi usado. Peça um novo." />
				<Button
					size="xl"
					nativeButton={false}
					render={<Link href="/esqueci-a-senha" />}
				>
					Pedir novo link
				</Button>
			</div>
		);
	}

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const result = parseResetPassword(
			Object.fromEntries(new FormData(event.currentTarget)),
		);
		if (!result.success) {
			setErrors(result.errors);
			return;
		}
		setErrors({});
		setFormError(null);
		startTransition(async () => {
			const { error } = await authClient.resetPassword({
				newPassword: result.data.password,
				token: token ?? "",
			});
			if (error) {
				setFormError(authErrorMessage(error));
				return;
			}
			toast.success("Senha alterada. Entre com a nova senha.");
			router.replace("/entrar");
		});
	}

	return (
		<form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
			<FormAlert message={formError} />
			<FieldGroup>
				<Field data-invalid={Boolean(errors.password) || undefined}>
					<FieldLabel htmlFor="password">Nova senha</FieldLabel>
					<PasswordInput
						id="password"
						name="password"
						autoComplete="new-password"
						aria-invalid={Boolean(errors.password) || undefined}
					/>
					<FieldDescription>
						Pelo menos {PASSWORD_MIN} caracteres.
					</FieldDescription>
					<FieldError>{errors.password}</FieldError>
				</Field>
				<Field data-invalid={Boolean(errors.confirmPassword) || undefined}>
					<FieldLabel htmlFor="confirmPassword">Repita a nova senha</FieldLabel>
					<PasswordInput
						id="confirmPassword"
						name="confirmPassword"
						autoComplete="new-password"
						aria-invalid={Boolean(errors.confirmPassword) || undefined}
					/>
					<FieldError>{errors.confirmPassword}</FieldError>
				</Field>
			</FieldGroup>
			<Button type="submit" size="xl" disabled={isPending}>
				{isPending ? "Salvando…" : "Salvar nova senha"}
			</Button>
		</form>
	);
}
