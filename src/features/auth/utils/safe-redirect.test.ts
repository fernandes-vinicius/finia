import { describe, expect, it } from "vitest";
import { safeRedirect } from "~/features/auth/utils/safe-redirect";

describe("safeRedirect", () => {
	it("aceita caminhos internos", () => {
		expect(safeRedirect("/limites?periodo=semanal")).toBe(
			"/limites?periodo=semanal",
		);
	});

	it("bloqueia outros sites e valores vazios", () => {
		expect(safeRedirect("https://golpe.com")).toBe("/dashboard");
		expect(safeRedirect("//golpe.com")).toBe("/dashboard");
		expect(safeRedirect("/\\golpe.com")).toBe("/dashboard");
		expect(safeRedirect(null)).toBe("/dashboard");
	});
});
