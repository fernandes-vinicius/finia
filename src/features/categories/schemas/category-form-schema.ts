import { z } from "zod";
import type { CategoryIconName } from "~/features/categories/types/category-types";
import { categoryIconNames } from "~/features/categories/utils/category-icons";

// Regras no transform para que todos os erros apareçam juntos.
export const categoryFormSchema = z
	.object({
		name: z.string().trim(),
		kind: z.enum(["expense", "income"]),
		icon: z.string(),
	})
	.transform((values, ctx) => {
		const issue = (path: string, message: string) =>
			ctx.addIssue({ code: "custom", path: [path], message });
		if (!values.name) issue("name", "Dê um nome à categoria");
		if (values.name.length > 30) issue("name", "Use até 30 caracteres");
		if (!categoryIconNames.includes(values.icon as CategoryIconName))
			issue("icon", "Escolha um ícone");
		return {
			name: values.name,
			kind: values.kind,
			icon: values.icon as CategoryIconName,
		};
	});

export type CategoryFormValues = z.output<typeof categoryFormSchema>;
export type CategoryFormErrors = Partial<Record<string, string>>;

export function parseCategoryForm(
	input: Record<string, unknown>,
):
	| { success: true; data: CategoryFormValues }
	| { success: false; errors: CategoryFormErrors } {
	const result = categoryFormSchema.safeParse(input);
	if (result.success) return { success: true, data: result.data };
	const errors: CategoryFormErrors = {};
	for (const issue of result.error.issues) {
		const key = String(issue.path[0] ?? "form");
		errors[key] ??= issue.message;
	}
	return { success: false, errors };
}
