import type { Metadata } from "next";
import { Suspense } from "react";
import { getUserScope } from "~/features/settings/services/user-scope";
import {
	NewTagButton,
	TagFormDialog,
	TagFormProvider,
	TagList,
} from "~/features/tags";
import { listTagsWithUsage } from "~/features/tags/services/tag-service";
import { PageHeader } from "~/shared/components/page-header";
import { Skeleton } from "~/shared/components/ui/skeleton";

export const metadata: Metadata = {
	title: "Tags",
	description: "Crie, renomeie e exclua as tags das suas transações.",
};

export default function TagsPage() {
	return (
		<TagFormProvider>
			<main className="container-app flex flex-col gap-6 py-2 md:py-6">
				<PageHeader
					title="Tags"
					description="Marque transações de qualquer tipo e categoria, como #viagem."
					actions={<NewTagButton />}
				/>
				<Suspense fallback={<Skeleton className="h-80 rounded-xl" />}>
					<TagsContent />
				</Suspense>
			</main>
			<TagFormDialog />
		</TagFormProvider>
	);
}

async function TagsContent() {
	const { userId } = await getUserScope();
	const items = await listTagsWithUsage(userId);
	return <TagList items={items} />;
}
