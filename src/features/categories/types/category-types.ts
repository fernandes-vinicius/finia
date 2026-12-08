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
	| "banknote"
	| "plane"
	| "paw-print"
	| "baby"
	| "shirt"
	| "gamepad"
	| "film"
	| "coffee"
	| "fuel"
	| "wifi"
	| "music"
	| "scissors"
	| "wrench"
	| "hand-coins"
	| "trending-up"
	| "book-open"
	| "pill"
	| "beer"
	| "shield-check"
	| "tags";

export type Category = {
	id: string;
	name: string;
	kind: CategoryKind;
	icon: CategoryIconName;
	color: CategoryColor;
};

/** Categoria com quanto é usada (tela de categorias). */
export type CategoryWithUsage = {
	category: Category;
	/** Transações gravadas nessa categoria. */
	transactions: number;
	/** Limites de gasto ligados a ela. */
	limits: number;
};
