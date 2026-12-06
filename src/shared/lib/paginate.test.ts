import { describe, expect, it } from "vitest";
import { paginate } from "~/shared/lib/paginate";

describe("paginate", () => {
	const items = Array.from({ length: 23 }, (_, index) => index);

	it("retorna a fatia da página e os totais", () => {
		const result = paginate(items, 2, 10);
		expect(result.items).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
		expect(result).toMatchObject({ page: 2, pageCount: 3, total: 23 });
	});

	it("limita a página entre 1 e a última", () => {
		expect(paginate(items, 99, 10).page).toBe(3);
		expect(paginate(items, 0, 10).page).toBe(1);
		expect(paginate([], 1, 10)).toMatchObject({
			page: 1,
			pageCount: 1,
			items: [],
		});
	});
});
