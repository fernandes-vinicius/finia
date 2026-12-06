import type { ReactNode } from "react";
import {
	Illustration,
	type IllustrationName,
} from "~/shared/components/illustration";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "~/shared/components/ui/empty";
import { cn } from "~/shared/lib/utils";

type EmptyStateProps = {
	illustration: IllustrationName;
	title: string;
	description: string;
	action?: ReactNode;
	/** Fundo de card quando o estado vazio fica solto na página. */
	surface?: boolean;
};

/** Estado vazio do DS: arte 3D, título, frase e ação opcional. */
export function EmptyState({
	illustration,
	title,
	description,
	action,
	surface,
}: EmptyStateProps) {
	return (
		<Empty className={cn(surface && "rounded-xl bg-card")}>
			<EmptyHeader>
				<Illustration name={illustration} size="lg" className="mb-2" />
				<EmptyTitle className="font-heading font-normal text-xl">
					{title}
				</EmptyTitle>
				<EmptyDescription>{description}</EmptyDescription>
			</EmptyHeader>
			{action ? <EmptyContent>{action}</EmptyContent> : null}
		</Empty>
	);
}
