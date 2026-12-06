import { cva, type VariantProps } from "class-variance-authority";
import Image from "next/image";
import { cn } from "~/shared/lib/utils";

/** Artes 3D do Finia (vidro fosco nas cores do DS), em `public/illustrations`. */
export const illustrations = {
	"transactions-empty": "/illustrations/transactions-empty.webp",
	limits: "/illustrations/limits.webp",
	accounts: "/illustrations/accounts.webp",
	"install-app": "/illustrations/install-app.webp",
	"coming-soon": "/illustrations/coming-soon.webp",
} as const;

export type IllustrationName = keyof typeof illustrations;

const sizes = cva("pointer-events-none select-none", {
	variants: {
		size: {
			sm: "size-20",
			md: "size-32",
			lg: "size-44",
		},
	},
	defaultVariants: { size: "md" },
});

type IllustrationProps = VariantProps<typeof sizes> & {
	name: IllustrationName;
	className?: string;
	/** Só para artes acima da dobra (ex.: card fixo da sidebar). */
	priority?: boolean;
};

/** Arte decorativa: o texto ao lado é que comunica, por isso `alt=""`. */
export function Illustration({
	name,
	size,
	className,
	priority,
}: IllustrationProps) {
	return (
		<Image
			src={illustrations[name]}
			alt=""
			width={480}
			height={480}
			priority={priority}
			sizes="176px"
			className={cn(sizes({ size }), className)}
		/>
	);
}
