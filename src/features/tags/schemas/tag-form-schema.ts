import { z } from "zod";
import {
	MAX_TAG_LENGTH,
	normalizeTagName,
} from "~/features/tags/utils/tag-names";

/** Nome da tag: sem "#" no começo e sem espaços sobrando. */
export const tagFormSchema = z
	.object({ name: z.string().optional().default("") })
	.transform((values, ctx) => {
		const raw = values.name.replace(/^[\s#]+/, "").trim();
		if (!raw)
			ctx.addIssue({
				code: "custom",
				path: ["name"],
				message: "Dê um nome à tag",
			});
		else if (raw.replace(/\s+/g, " ").length > MAX_TAG_LENGTH)
			ctx.addIssue({
				code: "custom",
				path: ["name"],
				message: `Use até ${MAX_TAG_LENGTH} caracteres`,
			});
		return { name: normalizeTagName(values.name) };
	});

export type TagFormValues = z.output<typeof tagFormSchema>;
export type TagFormErrors = Partial<Record<string, string>>;

export function parseTagForm(
	input: Record<string, unknown>,
):
	| { success: true; data: TagFormValues }
	| { success: false; errors: TagFormErrors } {
	const result = tagFormSchema.safeParse(input);
	if (result.success) return { success: true, data: result.data };
	const errors: TagFormErrors = {};
	for (const issue of result.error.issues) {
		errors[String(issue.path[0] ?? "form")] ??= issue.message;
	}
	return { success: false, errors };
}
