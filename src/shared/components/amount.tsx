import { cva, type VariantProps } from "class-variance-authority";
import { formatBRL } from "~/shared/lib/money";
import { cn } from "~/shared/lib/utils";

/**
 * Valor monetário do DS. Única forma de exibir dinheiro: garante fonte,
 * números tabulares e a cor semântica de receita/despesa.
 */
const amountVariants = cva(
	"whitespace-nowrap font-heading tabular-nums tracking-tight",
	{
		variants: {
			tone: {
				neutral: "text-foreground",
				income: "text-chart-4",
				expense: "text-destructive",
				muted: "text-muted-foreground",
			},
			size: {
				sm: "font-medium text-sm",
				md: "font-medium text-base",
				lg: "font-light text-2xl sm:text-3xl",
				xl: "font-light text-3xl sm:text-4xl",
				/** Número herói da referência: grande e fino. */
				display: "font-light text-5xl sm:text-6xl",
			},
		},
		defaultVariants: { tone: "neutral", size: "md" },
	},
);

type AmountProps = VariantProps<typeof amountVariants> & {
	cents: number;
	/** Mostra "+" em receitas e "−" em despesas. */
	signed?: boolean;
	className?: string;
};

export function Amount({ cents, tone, size, signed, className }: AmountProps) {
	const sign = signed
		? tone === "income"
			? "positive"
			: tone === "expense"
				? "negative"
				: undefined
		: undefined;
	return (
		<data
			value={(cents / 100).toFixed(2)}
			className={cn(amountVariants({ tone, size }), className)}
		>
			{formatBRL(cents, { sign })}
		</data>
	);
}
