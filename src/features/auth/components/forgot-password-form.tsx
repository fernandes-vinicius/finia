"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { FormAlert } from "~/features/auth/components/form-alert";
import { authClient } from "~/features/auth/lib/auth-client";
import { parseForgotPassword } from "~/features/auth/schemas/auth-schemas";
import { authErrorMessage } from "~/features/auth/utils/auth-errors";
import { MailCheckIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import { Field, FieldError, FieldLabel } from "~/shared/components/ui/field";
import { Input } from "~/shared/components/ui/input";

/**
 * Pede o link de troca de senha. A resposta é a mesma exista ou não a conta,
 * para não revelar quais e-mails estão cadastrados.
 */
export function ForgotPasswordForm() {
	const [isPending, startTransition] = useTransition();
	const [error, setError] = useState<string | undefined>();
	const [formError, setFormError] = useState<string | null>(null);
	const [sentTo, setSentTo] = useState<string | null>(null);

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const result = parseForgotPassword(
			Object.fromEntries(new FormData(event.currentTarget)),
		);
		if (!result.success) {
			setError(result.errors.email);
			return;
		}
		setError(undefined);
		setFormError(null);
		startTransition(async () => {
			const response = await authClient.requestPasswordReset({
				email: result.data.email,
				redirectTo: "/redefinir-senha",
			});
			if (response.error && response.error.status === 429) {
				setFormError(authErrorMessage(response.error));
				return;
			}
			setSentTo(result.data.email);
		});
	}

	if (sentTo) {
		return (
			<output className="flex flex-col gap-4 rounded-xl bg-card p-6">
				<MailCheckIcon aria-hidden="true" className="size-8 text-chart-4" />
				<p className="font-medium">Confira seu e-mail</p>
				<p className="text-muted-foreground text-sm">
					Se existir uma conta com{" "}
					<strong className="text-foreground">{sentTo}</strong>, enviamos um
					link para criar uma nova senha. Ele vale por 1 hora.
				</p>
				<Button
					variant="secondary"
					size="lg"
					nativeButton={false}
					render={<Link href="/entrar" />}
				>
					Voltar para entrar
				</Button>
			</output>
		);
	}

	return (
		<form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
			<FormAlert message={formError} />
			<Field data-invalid={Boolean(error) || undefined}>
				<FieldLabel htmlFor="email">E-mail da conta</FieldLabel>
				<Input
					id="email"
					name="email"
					type="email"
					autoComplete="email"
					inputMode="email"
					placeholder="voce@exemplo.com"
					aria-invalid={Boolean(error) || undefined}
				/>
				<FieldError>{error}</FieldError>
			</Field>
			<Button type="submit" size="xl" disabled={isPending}>
				{isPending ? "Enviando…" : "Enviar link"}
			</Button>
		</form>
	);
}
