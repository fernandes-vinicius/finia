import type { ReactNode } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/shared/components/ui/card";

type SettingsSectionProps = {
	title: string;
	description?: string;
	children: ReactNode;
};

/** Bloco de uma aba de Configurações: título, frase de apoio e o conteúdo. */
export function SettingsSection({
	title,
	description,
	children,
}: SettingsSectionProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle className="font-normal text-xl">
					<h2>{title}</h2>
				</CardTitle>
				{description ? <CardDescription>{description}</CardDescription> : null}
			</CardHeader>
			<CardContent>{children}</CardContent>
		</Card>
	);
}
