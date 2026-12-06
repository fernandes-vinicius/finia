import { IconBadge } from "~/shared/components/icon-badge";
import { BellIcon, GaugeIcon, RepeatIcon } from "~/shared/components/icons";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "~/shared/components/ui/card";

const steps = [
	{
		icon: GaugeIcon,
		title: "Você define o teto",
		text: "Ex.: R$ 100 por semana com restaurante.",
	},
	{
		icon: BellIcon,
		title: "A gente avisa",
		text: "Quando chegar perto e quando passar do valor.",
	},
	{
		icon: RepeatIcon,
		title: "Recomeça sozinho",
		text: "Toda segunda (semanal) ou todo dia 1º (mensal).",
	},
];

/** Explicação curta, em linguagem simples, de como os limites funcionam. */
export function LimitsHowItWorks() {
	return (
		<Card>
			<CardHeader>
				<CardTitle className="font-normal text-xl">
					<h2>Como funciona</h2>
				</CardTitle>
			</CardHeader>
			<CardContent>
				<ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
					{steps.map((step) => (
						<li key={step.title} className="flex gap-3">
							<IconBadge icon={step.icon} tone="brand" />
							<p className="flex flex-col gap-0.5">
								<span className="font-medium">{step.title}</span>
								<span className="text-muted-foreground text-sm">
									{step.text}
								</span>
							</p>
						</li>
					))}
				</ol>
			</CardContent>
		</Card>
	);
}
