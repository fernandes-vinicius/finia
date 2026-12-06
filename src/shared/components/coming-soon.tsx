import { EmptyState } from "~/shared/components/empty-state";

/** Placeholder das telas ainda não construídas (esqueleto do app). */
export function ComingSoon({ description }: { description: string }) {
	return (
		<EmptyState
			illustration="coming-soon"
			title="Em construção"
			description={description}
			surface
		/>
	);
}
