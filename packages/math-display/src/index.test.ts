import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import remarkStringify from "remark-stringify";
import { unified } from "unified";
import { describe, expect, it } from "vitest";
import remarkMathDisplay, { type Options } from ".";

const process = async (markdown: string, options?: Options, mathOptions?: { singleDollarTextMath?: boolean }) => {
	const result = await unified()
		.use(remarkParse)
		.use(remarkGfm)
		.use(remarkMath, mathOptions)
		.use(remarkMathDisplay, options)
		.use(remarkRehype)
		.use(rehypeStringify)
		.process(markdown);
	return result.toString();
};

const processWithKatex = async (markdown: string, options?: Options) => {
	const result = await unified()
		.use(remarkParse)
		.use(remarkMath)
		.use(remarkMathDisplay, options)
		.use(remarkRehype)
		.use(rehypeKatex)
		.use(rehypeStringify)
		.process(markdown);
	return result.toString();
};

describe("remark-math-display", () => {
	it("should promote standalone single-line $$...$$ paragraph to block math", async () => {
		const singleLine = await process("$$E = mc^2$$");
		const multiLine = await process("$$\nE = mc^2\n$$");

		expect(singleLine).toBe('<pre><code class="language-math math-display">E = mc^2</code></pre>');
		expect(singleLine).toBe(multiLine);
	});

	it("should preserve inner padding behavior of remark-math", async () => {
		const output = await process("$$ x + y $$");

		expect(output).toBe('<pre><code class="language-math math-display">x + y</code></pre>');
	});

	it("should promote inline $$...$$ mixed with text to math-display by default", async () => {
		const output = await process("text $$E = mc^2$$ text");

		expect(output).toBe('<p>text <code class="language-math math-display">E = mc^2</code> text</p>');
	});

	it("should promote multiple $$...$$ expressions in the same paragraph", async () => {
		const output = await process("First $$a = 1$$ and second $$b = 2$$.");

		expect(output).toBe(
			'<p>First <code class="language-math math-display">a = 1</code> and second <code class="language-math math-display">b = 2</code>.</p>'
		);
	});

	it("should promote consecutive single-line $$...$$ without blank lines", async () => {
		const output = await process("$$a = 1$$\n$$b = 2$$");

		expect(output).toBe('<p><code class="language-math math-display">a = 1</code>\n<code class="language-math math-display">b = 2</code></p>');
	});

	it("should not affect single-dollar $...$ inline math", async () => {
		const standalone = await process("$E = mc^2$");
		const mixed = await process("Inline $x$ and display $$y$$.");

		expect(standalone).toBe('<p><code class="language-math math-inline">E = mc^2</code></p>');
		expect(mixed).toBe(
			'<p>Inline <code class="language-math math-inline">x</code> and display <code class="language-math math-display">y</code>.</p>'
		);
	});

	it("should not affect escaped dollars", async () => {
		const escapedOpen = await process("\\$$x$$");
		const escapedThenSingle = await process("\\$$x$");

		expect(escapedOpen).toBe("<p>$$x$$</p>");
		expect(escapedThenSingle).toBe('<p>$<code class="language-math math-inline">x</code></p>');
	});

	it("should not affect inline code or fenced code blocks", async () => {
		const inlineCode = await process("Use `$$E = mc^2$$` for display math.");
		const codeBlock = await process("```md\n$$E = mc^2$$\n```");

		expect(inlineCode).toBe("<p>Use <code>$$E = mc^2$$</code> for display math.</p>");
		expect(codeBlock).toContain('<pre><code class="language-md">$$E = mc^2$$\n</code></pre>');
	});

	it("should support standalone $$...$$ inside blockquotes and lists", async () => {
		const blockquote = await process("> $$E = mc^2$$");
		const list = await process("- $$E = mc^2$$");

		expect(blockquote).toBe('<blockquote>\n<pre><code class="language-math math-display">E = mc^2</code></pre>\n</blockquote>');
		expect(list).toBe('<ul>\n<li>\n<pre><code class="language-math math-display">E = mc^2</code></pre>\n</li>\n</ul>');
	});

	it("should support $$...$$ inside headings and GFM table cells", async () => {
		const heading = await process("## Formula $$E = mc^2$$");
		const table = await process("| Formula |\n| --- |\n| $$\\sum_{i=1}^n x_i$$ |");

		expect(heading).toBe('<h2>Formula <code class="language-math math-display">E = mc^2</code></h2>');
		expect(table).toContain('<td><code class="language-math math-display">\\sum_{i=1}^n x_i</code></td>');
	});

	describe("options: mode", () => {
		it('should promote both standalone and inline $$...$$ when mode is "all" (default)', async () => {
			const input = "$$a = 1$$\n\ntext $$b = 2$$ text";
			const output = await process(input);

			expect(output).toContain('<pre><code class="language-math math-display">a = 1</code></pre>');
			expect(output).toContain('<p>text <code class="language-math math-display">b = 2</code> text</p>');
		});

		it('should only promote standalone paragraphs when mode is "block"', async () => {
			const input = "$$a = 1$$\n\ntext $$b = 2$$ text\n\n## Heading $$c = 3$$";
			const output = await process(input, { mode: "block" });

			expect(output).toContain('<pre><code class="language-math math-display">a = 1</code></pre>');
			expect(output).toContain('<p>text <code class="language-math math-inline">b = 2</code> text</p>');
			expect(output).toContain('<h2>Heading <code class="language-math math-inline">c = 3</code></h2>');
		});

		it('should work with singleDollarTextMath: false in "block" mode', async () => {
			const input = "Price is $100 with inline $$x + y$$.\n\n$$E = mc^2$$";
			const output = await process(input, { mode: "block" }, { singleDollarTextMath: false });

			expect(output).toContain('<p>Price is $100 with inline <code class="language-math math-inline">x + y</code>.</p>');
			expect(output).toContain('<pre><code class="language-math math-display">E = mc^2</code></pre>');
		});
	});

	describe("integration", () => {
		it("should render display mode correctly with rehype-katex", async () => {
			const standalone = await processWithKatex("$$E = mc^2$$");
			const mixed = await processWithKatex("text $$E = mc^2$$ text");
			const inline = await processWithKatex("$E = mc^2$");

			expect(standalone.startsWith('<span class="katex-display">')).toBe(true);
			expect(mixed).toContain('<p>text <span class="katex-display">');
			expect(inline).not.toContain("katex-display");
			expect(inline).toContain('<span class="katex">');
		});

		it("should serialize promoted standalone paragraph as block math with remark-stringify", async () => {
			const result = await unified().use(remarkParse).use(remarkMath).use(remarkMathDisplay).use(remarkStringify).process("$$E = mc^2$$");

			expect(result.toString()).toBe("$$\nE = mc^2\n$$\n");
		});
	});
});
