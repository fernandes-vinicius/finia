import { ChevronRightIcon } from "~/shared/components/icons";
import { Illustration } from "~/shared/components/illustration";
import { Button } from "~/shared/components/ui/button";

/** Convite para instalar o PWA: card de destaque em degradê (violeta → ciano). */
export function InstallAppCard() {
	return (
		<section
			aria-labelledby="install-app-title"
			className="mt-8 flex flex-col gap-3 rounded-xl bg-linear-to-br from-chart-2 to-chart-1 p-4 text-primary-foreground group-data-[collapsible=icon]:hidden"
		>
			<Illustration
				name="install-app"
				size="sm"
				className="-mt-10 -mb-2 self-end drop-shadow-lg"
				priority
			/>
			<h2
				id="install-app-title"
				className="font-heading font-medium text-2xl leading-none tracking-tight"
			>
				Finia no celular
			</h2>
			<p className="text-sm opacity-80">
				Instale o app e tenha uma experiência mais rápida.
			</p>
			{/* Prompt de instalação real entra na fase de PWA. */}
			<Button variant="secondary" size="sm" className="self-start">
				Instalar
				<ChevronRightIcon data-icon="inline-end" />
			</Button>
		</section>
	);
}
