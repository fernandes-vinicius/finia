import { CircleXIcon } from "~/shared/components/icons";

/** Erro geral do formulário (ex.: senha incorreta), anunciado ao leitor de tela. */
export function FormAlert({ message }: { message?: string | null }) {
	if (!message) return null;
	return (
		<p
			role="alert"
			className="flex items-start gap-2 rounded-md bg-chart-3/15 p-3 text-destructive text-sm"
		>
			<CircleXIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
			{message}
		</p>
	);
}
