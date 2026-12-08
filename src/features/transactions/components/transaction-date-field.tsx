"use client";

import { useState } from "react";
import { ptBR } from "react-day-picker/locale";
import { CalendarIcon } from "~/shared/components/icons";
import { Calendar } from "~/shared/components/ui/calendar";
import { Field, FieldError, FieldLabel } from "~/shared/components/ui/field";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "~/shared/components/ui/popover";
import { Toggle } from "~/shared/components/ui/toggle";
import {
	ToggleGroup,
	ToggleGroupItem,
} from "~/shared/components/ui/toggle-group";
import {
	addDays,
	type DateKey,
	formatShortDate,
	todayKey,
} from "~/shared/lib/dates";
import { cn } from "~/shared/lib/utils";

/** Chip de data: pílula; a ativa recebe a cor do tipo (via `activeClassName`). */
const chip = "h-9 rounded-full px-4";

type TransactionDateFieldProps = {
	/** Classes do estado pressionado (cor do tipo da transação). */
	activeClassName?: string;
	defaultValue?: DateKey;
	error?: string;
	/** Avisa quem usa a data (ex.: opções de repetição da fixa). */
	onValueChange?: (date: DateKey) => void;
};

function toDateKey(date: Date): DateKey {
	const pad = (value: number) => String(value).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "Hoje / Ontem / Outra data", como no Mobills. */
export function TransactionDateField({
	defaultValue,
	error,
	activeClassName,
	onValueChange,
}: TransactionDateFieldProps) {
	const today = todayKey();
	const yesterday = addDays(today, -1);
	const [date, setDateState] = useState<DateKey>(defaultValue ?? today);
	const setDate = (next: DateKey) => {
		setDateState(next);
		onValueChange?.(next);
	};
	const [calendarOpen, setCalendarOpen] = useState(false);
	const preset =
		date === today ? "today" : date === yesterday ? "yesterday" : "other";

	return (
		<Field data-invalid={Boolean(error) || undefined}>
			<FieldLabel id="transaction-date-label" className="sr-only">
				Data
			</FieldLabel>
			<input type="hidden" name="date" value={date} />
			<div className="flex flex-wrap items-center gap-2">
				<ToggleGroup
					aria-labelledby="transaction-date-label"
					variant="outline"
					value={[preset]}
					onValueChange={(value) => {
						if (value[0] === "today") setDate(today);
						if (value[0] === "yesterday") setDate(yesterday);
					}}
				>
					<ToggleGroupItem value="today" className={cn(chip, activeClassName)}>
						Hoje
					</ToggleGroupItem>
					<ToggleGroupItem
						value="yesterday"
						className={cn(chip, activeClassName)}
					>
						Ontem
					</ToggleGroupItem>
				</ToggleGroup>
				<Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
					<PopoverTrigger
						render={
							<Toggle
								variant="outline"
								pressed={preset === "other"}
								className={cn(chip, activeClassName)}
							/>
						}
					>
						<CalendarIcon />
						{preset === "other" ? formatShortDate(date) : "Outra data"}
					</PopoverTrigger>
					<PopoverContent className="w-auto p-0" align="start">
						<Calendar
							mode="single"
							locale={ptBR}
							selected={new Date(`${date}T12:00:00`)}
							onSelect={(selected) => {
								if (!selected) return;
								setDate(toDateKey(selected));
								setCalendarOpen(false);
							}}
						/>
					</PopoverContent>
				</Popover>
			</div>
			<FieldError>{error}</FieldError>
		</Field>
	);
}
