export type Page<T> = {
	items: T[];
	page: number;
	pageCount: number;
	total: number;
};

export function paginate<T>(
	items: T[],
	page: number,
	perPage: number,
): Page<T> {
	const pageCount = Math.max(1, Math.ceil(items.length / perPage));
	const current = Math.min(Math.max(1, page), pageCount);
	const start = (current - 1) * perPage;
	return {
		items: items.slice(start, start + perPage),
		page: current,
		pageCount,
		total: items.length,
	};
}
