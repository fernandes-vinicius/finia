"use client";

import { useTagForm } from "~/features/tags/components/tag-form-provider";
import { PlusIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";

export function NewTagButton() {
	const { openNew } = useTagForm();
	return (
		<Button size="xl" onClick={openNew}>
			<PlusIcon />
			Nova tag
		</Button>
	);
}
