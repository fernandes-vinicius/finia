import Link from "next/link";
import type { ReactNode } from "react";
import { Illustration } from "~/shared/components/illustration";
import { Logo } from "~/shared/components/logo";
import { appConfig } from "~/shared/lib/app-config";

const highlights = [
	"Veja para onde vai cada real, mês a mês.",
	"Crie limites de gasto e receba avisos antes de estourar.",
	"Contas, receitas e despesas num só lugar.",
];

type AuthShellProps = {
	title: string;
	description: string;
	children: ReactNode;
	/** Links de rodapé (ex.: "Não tem conta? Criar conta"). */
	footer?: ReactNode;
};

/** Moldura das telas de acesso: painel da marca (desktop) + formulário. */
export function AuthShell({
	title,
	description,
	children,
	footer,
}: AuthShellProps) {
	return (
		<div className="grid min-h-dvh grid-cols-1 gap-4 p-4 lg:grid-cols-2">
			<aside className="relative hidden flex-col justify-between overflow-hidden rounded-xl bg-linear-to-br from-chart-2 to-chart-1 p-10 text-primary-foreground lg:flex">
				<Link
					href="/"
					aria-label={`${appConfig.name}, início`}
					className="self-start"
				>
					<Logo />
				</Link>
				<div className="flex flex-col gap-6">
					<Illustration
						name="accounts"
						size="lg"
						className="size-56 drop-shadow-2xl"
						priority
					/>
					<p className="max-w-md font-heading font-light text-5xl leading-tight tracking-tight">
						{appConfig.tagline}.
					</p>
					<ul className="flex flex-col gap-2 text-base opacity-90">
						{highlights.map((item) => (
							<li key={item}>• {item}</li>
						))}
					</ul>
				</div>
				<p className="text-sm opacity-75">© {appConfig.name}</p>
			</aside>

			<main className="flex flex-col items-center justify-center py-8">
				<div className="flex w-full max-w-sm flex-col gap-8">
					<Link
						href="/"
						aria-label={`${appConfig.name}, início`}
						className="self-start lg:hidden"
					>
						<Logo />
					</Link>
					<header className="flex flex-col gap-2">
						<h1 className="font-heading font-light text-4xl tracking-tight">
							{title}
						</h1>
						<p className="text-muted-foreground">{description}</p>
					</header>
					{children}
					{footer ? (
						<div className="text-center text-muted-foreground text-sm">
							{footer}
						</div>
					) : null}
				</div>
			</main>
		</div>
	);
}
