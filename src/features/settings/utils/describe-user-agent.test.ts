import { describe, expect, it } from "vitest";
import { describeUserAgent } from "~/features/settings/utils/describe-user-agent";

describe("describeUserAgent", () => {
	it("identifica navegador e sistema", () => {
		expect(
			describeUserAgent(
				"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36",
			),
		).toBe("Chrome no Linux");
		expect(
			describeUserAgent(
				"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1",
			),
		).toBe("Safari no iPhone");
		expect(describeUserAgent("curl/8.5.0")).toBe("Terminal");
	});

	it("tem um texto padrão", () => {
		expect(describeUserAgent(null)).toBe("Aparelho desconhecido");
	});
});
