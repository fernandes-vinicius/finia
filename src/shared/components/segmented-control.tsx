"use client";

import {
	ToggleGroup,
	ToggleGroupItem,
} from "~/shared/components/ui/toggle-group";
import { cn } from "~/shared/lib/utils";

type SegmentedControlProps<T extends string> = {
	label: string;
	value: T;
	options: readonly { value: T; label: string }[];
	onValueChange: (value: T) => void;
	className?: string;
};

/**
 * Escolha única no visual das Tabs do shadcn: trilho `muted` em pílula e a
 * opção ativa "levantada" (fundo, sombra) com o texto na cor primária.
 * Ocupa a largura toda; as opções dividem o espaço por igual.
 */
export function SegmentedControl<T extends string>({
	label,
	value,
	options,
	onValueChange,
	className,
}: SegmentedControlProps<T>) {
	return (
		<ToggleGroup
			aria-label={label}
			spacing={0}
			value={[value]}
			onValueChange={(next) => {
				if (next[0]) onValueChange(next[0] as T);
			}}
			className={cn("flex h-11 w-full rounded-full bg-muted p-1", className)}
		>
			{options.map((option) => (
				<ToggleGroupItem
					key={option.value}
					value={option.value}
					className="h-full flex-1 rounded-full px-3 font-medium text-muted-foreground transition-all hover:bg-transparent hover:text-foreground aria-pressed:bg-background aria-pressed:font-semibold aria-pressed:text-primary aria-pressed:shadow-sm dark:aria-pressed:bg-card"
				>
					{option.label}
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}
