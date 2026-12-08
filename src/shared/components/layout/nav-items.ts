import {
	ArrowRightLeftIcon,
	ChartPieIcon,
	HashIcon,
	type LucideIcon,
	Settings2Icon,
	TagsIcon,
	TargetIcon,
	WalletCardsIcon,
} from "~/shared/components/icons";

export type NavItem = {
	href: string;
	label: string;
	/** Rótulo curto para a barra inferior do mobile. */
	shortLabel: string;
	icon: LucideIcon;
	/** Aparece na barra inferior do mobile. */
	mobile: boolean;
};

export const navItems: NavItem[] = [
	{
		href: "/dashboard",
		label: "Dashboard",
		shortLabel: "Início",
		icon: ChartPieIcon,
		mobile: true,
	},
	{
		href: "/transacoes",
		label: "Transações",
		shortLabel: "Transações",
		icon: ArrowRightLeftIcon,
		mobile: true,
	},
	{
		href: "/contas",
		label: "Contas",
		shortLabel: "Contas",
		icon: WalletCardsIcon,
		mobile: false,
	},
	{
		href: "/limites",
		label: "Limites de gasto",
		shortLabel: "Limites",
		icon: TargetIcon,
		mobile: true,
	},
	{
		href: "/categorias",
		label: "Categorias",
		shortLabel: "Categorias",
		icon: TagsIcon,
		mobile: false,
	},
	{
		href: "/tags",
		label: "Tags",
		shortLabel: "Tags",
		icon: HashIcon,
		mobile: false,
	},
	{
		href: "/configuracoes",
		label: "Configurações",
		shortLabel: "Ajustes",
		icon: Settings2Icon,
		mobile: true,
	},
];

export function isNavItemActive(pathname: string, href: string): boolean {
	return pathname === href || pathname.startsWith(`${href}/`);
}
