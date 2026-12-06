"use client";

import { type ComponentProps, useState } from "react";
import { EyeIcon, EyeOffIcon } from "~/shared/components/icons";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "~/shared/components/ui/input-group";

/** Campo de senha do DS com botão de mostrar/esconder. */
export function PasswordInput(
	props: Omit<ComponentProps<typeof InputGroupInput>, "type">,
) {
	const [visible, setVisible] = useState(false);
	return (
		<InputGroup>
			<InputGroupInput {...props} type={visible ? "text" : "password"} />
			<InputGroupAddon align="inline-end">
				<InputGroupButton
					size="icon-sm"
					className="rounded-full"
					aria-label={visible ? "Esconder senha" : "Mostrar senha"}
					aria-pressed={visible}
					onClick={() => setVisible((value) => !value)}
				>
					{visible ? <EyeOffIcon /> : <EyeIcon />}
				</InputGroupButton>
			</InputGroupAddon>
		</InputGroup>
	);
}
