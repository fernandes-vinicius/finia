"use client";

import { useAccountForm } from "~/features/accounts/components/account-form-provider";
import { PlusIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";

export function NewAccountButton() {
	const { openNew } = useAccountForm();
	return (
		<Button size="xl" onClick={openNew}>
			<PlusIcon />
			Nova conta
		</Button>
	);
}
