"use client";

import type { ReactNode } from "react";
import { XIcon } from "~/shared/components/icons";
import { Button } from "~/shared/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "~/shared/components/ui/dialog";
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
} from "~/shared/components/ui/drawer";
import { useIsMobile } from "~/shared/hooks/use-mobile";
import { cn } from "~/shared/lib/utils";

type FormPanelProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** Texto ou elemento (ex.: título que troca o tipo da transação). */
	title: ReactNode;
	/** Lido por leitores de tela; não aparece. */
	description: string;
	children: ReactNode;
	/** Ações fixas no rodapé (ex.: botão Salvar). */
	footer?: ReactNode;
	/** Mais largo no desktop (ex.: "Mais detalhes" aberto ao lado). */
	wide?: boolean;
};

const closeButton = (
	<Button
		variant="ghost"
		size="icon-lg"
		className="rounded-full"
		aria-label="Fechar"
	/>
);

/**
 * Painel dos formulários: diálogo central no desktop (a largura anima ao
 * alternar `wide`) e gaveta que sobe de baixo no celular. Título à esquerda,
 * fechar à direita, conteúdo rolável e ações fixas no rodapé.
 */
export function FormPanel({
	open,
	onOpenChange,
	title,
	description,
	children,
	footer,
	wide,
}: FormPanelProps) {
	const isMobile = useIsMobile();

	if (isMobile) {
		return (
			<Drawer open={open} onOpenChange={onOpenChange}>
				<DrawerContent>
					<DrawerHeader className="flex-row items-center justify-between gap-4 px-6 pt-5 text-left">
						<DrawerTitle className="font-heading font-normal text-2xl">
							{title}
						</DrawerTitle>
						<DrawerDescription className="sr-only">
							{description}
						</DrawerDescription>
						<DrawerClose render={closeButton}>
							<XIcon />
						</DrawerClose>
					</DrawerHeader>
					<div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-6 pb-2">
						{children}
					</div>
					{footer ? (
						<DrawerFooter className="px-6 pb-6">{footer}</DrawerFooter>
					) : null}
				</DrawerContent>
			</Drawer>
		);
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={false}
				className={cn(
					"flex max-h-[min(90dvh,48rem)] flex-col gap-0 p-0 transition-[max-width] duration-300 ease-standard",
					wide ? "sm:max-w-4xl" : "sm:max-w-xl",
				)}
			>
				<DialogHeader className="flex-row items-center justify-between gap-4 px-8 pt-7 pb-4">
					<DialogTitle className="font-heading font-normal text-2xl">
						{title}
					</DialogTitle>
					<DialogDescription className="sr-only">
						{description}
					</DialogDescription>
					<DialogClose render={closeButton}>
						<XIcon />
					</DialogClose>
				</DialogHeader>
				<div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-8 pb-4">
					{children}
				</div>
				{footer ? (
					<DialogFooter className="mx-0 mb-0 border-0 bg-transparent px-8 pt-2 pb-8">
						{footer}
					</DialogFooter>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
