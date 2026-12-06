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

/** Pílulas de escolha única: trilho `muted`, opção ativa em `primary`. */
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
			className={cn(
				"max-w-full overflow-x-auto rounded-full bg-muted p-1",
				className,
			)}
		>
			{options.map((option) => (
				<ToggleGroupItem
					key={option.value}
					value={option.value}
					className="h-8 rounded-full px-4 font-medium text-muted-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground"
				>
					{option.label}
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}
