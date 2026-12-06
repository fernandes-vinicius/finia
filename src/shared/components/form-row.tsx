import type { ReactNode } from "react";
import type { LucideIcon } from "~/shared/components/icons";
import { cn } from "~/shared/lib/utils";

type FormRowProps = {
	icon: LucideIcon;
	children: ReactNode;
	className?: string;
};

/** Linha de formulário no estilo do Mobills: ícone à esquerda e o controle ao lado. */
export function FormRow({ icon: Icon, children, className }: FormRowProps) {
	return (
		<div className={cn("flex items-center gap-4", className)}>
			<Icon
				aria-hidden="true"
				className="size-5 shrink-0 text-muted-foreground"
			/>
			<div className="flex min-w-0 flex-1 items-center gap-3">{children}</div>
		</div>
	);
}
