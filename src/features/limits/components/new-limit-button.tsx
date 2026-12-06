"use client";

import { useLimitForm } from "~/features/limits/components/limit-form-provider";
import { PlusIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";

export function NewLimitButton({
	variant = "default",
}: {
	variant?: "default" | "outline";
}) {
	const { openNew } = useLimitForm();
	return (
		<Button variant={variant} size="xl" onClick={openNew}>
			<PlusIcon />
			Novo limite
		</Button>
	);
}
