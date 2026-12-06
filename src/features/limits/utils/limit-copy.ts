import type { LimitProgress } from "~/features/limits/types/limit-types";
import { formatBRL } from "~/shared/lib/money";

/** Frase de apoio sob a barra: quanto sobra e por quanto tempo. */
export function limitHint(progress: LimitProgress): string {
	const period = progress.limit.period === "weekly" ? "da semana" : "do mês";
	const days = progress.daysLeft === 1 ? "1 dia" : `${progress.daysLeft} dias`;
	if (progress.remainingCents < 0) {
		return `${formatBRL(-progress.remainingCents)} acima do limite ${period}.`;
	}
	if (progress.daysLeft === 0)
		return `Restam ${formatBRL(progress.remainingCents)} hoje.`;
	return `Restam ${formatBRL(progress.remainingCents)} para os próximos ${days}.`;
}
