// Barrel client-safe. Services (server-only) são importados pelo caminho direto.
export { NewTagButton } from "~/features/tags/components/new-tag-button";
export { TagFormDialog } from "~/features/tags/components/tag-form-dialog";
export { TagFormProvider } from "~/features/tags/components/tag-form-provider";
export { TagList } from "~/features/tags/components/tag-list";
export { TagsField } from "~/features/tags/components/tags-field";
export type { Tag, TagWithUsage } from "~/features/tags/types/tag-types";
export {
	MAX_TAG_LENGTH,
	MAX_TAGS,
	normalizeTagName,
	parseTagNames,
} from "~/features/tags/utils/tag-names";
