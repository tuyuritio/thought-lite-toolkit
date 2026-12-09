import { codeToHtml } from "shiki";
import { describe, expect, it } from "vitest";
import copy from ".";

describe("shiki-code-copy", () => {
	it("should wrap code block and inject copy button with default duration", async () => {
		const code = "const x = 1;";
		const html = await codeToHtml(code, {
			lang: "ts",
			theme: "github-light",
			transformers: [copy()]
		});

		expect(html).toContain('<div class="code-container">');
		expect(html).toContain('<button type="button"');
		expect(html).toContain('class="code-copy-button"');
		expect(html).toContain(`data="${code}"`);
		expect(html).toContain("1500)");
		expect(html).toContain('class="copy-icon"');
		expect(html).toContain('class="done-icon"');
	});

	it("should support an empty options object and custom duration", async () => {
		const defaultHtml = await codeToHtml("let a = 2;", {
			lang: "ts",
			theme: "github-light",
			transformers: [copy({})]
		});
		expect(defaultHtml).toContain("1500)");

		const customHtml = await codeToHtml("let a = 2;", {
			lang: "ts",
			theme: "github-light",
			transformers: [copy({ duration: 3000 })]
		});
		expect(customHtml).toContain("3000)");
	});
});
