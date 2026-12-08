"use client";

import { useCategoryForm } from "~/features/categories/components/category-form-provider";
import { PlusIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";

export function NewCategoryButton() {
	const { openNew } = useCategoryForm();
	return (
		<Button size="xl" onClick={() => openNew()}>
			<PlusIcon />
			Nova categoria
		</Button>
	);
}
