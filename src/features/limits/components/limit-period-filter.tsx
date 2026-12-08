"use client";

import { useQueryStates } from "nuqs";
import { limitsSearchParams } from "~/features/limits/search-params";
import { SegmentedControl } from "~/shared/components/segmented-control";

const options = [
	{ value: "todos", label: "Todos" },
	{ value: "semanal", label: "Semanais" },
	{ value: "mensal", label: "Mensais" },
] as const;

export function LimitPeriodFilter() {
	const [{ periodo }, setParams] = useQueryStates(limitsSearchParams, {
		shallow: false,
		scroll: false,
	});
	return (
		<SegmentedControl
			label="Período dos limites"
			className="sm:w-80"
			value={periodo}
			options={options}
			onValueChange={(next) =>
				setParams({ periodo: next === "todos" ? null : next })
			}
		/>
	);
}
