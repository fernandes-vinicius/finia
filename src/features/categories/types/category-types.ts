export type CategoryKind = "expense" | "income";

/** Cores de categoria = tokens de gráfico do DS. */
export type CategoryColor =
	| "chart-1"
	| "chart-2"
	| "chart-3"
	| "chart-4"
	| "chart-5";

export type CategoryIconName =
	| "utensils"
	| "shopping-cart"
	| "house"
	| "car"
	| "bus"
	| "heart-pulse"
	| "graduation-cap"
	| "shopping-bag"
	| "gift"
	| "zap"
	| "smartphone"
	| "receipt"
	| "landmark"
	| "dumbbell"
	| "briefcase"
	| "sparkles"
	| "piggy-bank"
	| "banknote";

export type Category = {
	id: string;
	name: string;
	kind: CategoryKind;
	icon: CategoryIconName;
	color: CategoryColor;
};
