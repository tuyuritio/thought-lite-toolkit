import type { Element, ElementContent, Properties } from "hast";
import type { Paragraph, Root, RootContent } from "mdast";
import type { Math as BlockMath, InlineMath } from "mdast-util-math";
import type { Plugin, Transformer } from "unified";
import type { Position } from "unist";
import { SKIP, visit } from "unist-util-visit";

export interface Options {
	/**
	 * Promotion mode for `$$...$$` math expressions.
	 *
	 * - `"all"`: Promote all `$$...$$` expressions to display math. Standalone single-line paragraphs become block `math` nodes, while inline `$$...$$` mixed with other content renders with `math-display`.
	 * - `"block"`: Only promote `$$...$$` when it is the sole content of a paragraph.
	 *
	 * @default "all"
	 */
	mode?: "all" | "block";
}

interface HastData {
	hName?: string | undefined;
	hProperties?: Properties | undefined;
	hChildren?: ElementContent[] | undefined;
}

/**
 * Check whether a node is an `inlineMath` node delimited by `$$...$$` in the original Markdown source.
 */
const isDoubleDollarMath = (node: { type: string; position?: Position | undefined }, source: string): node is InlineMath => {
	if (node.type !== "inlineMath") return false;

	const start = node.position?.start.offset;
	const end = node.position?.end.offset;
	if (start === undefined || end === undefined || end - start < 4) return false;

	const raw = source.slice(start, end);
	return raw.startsWith("$$") && raw.endsWith("$$");
};

/**
 * Extract the sole `$$...$$` `inlineMath` child from a paragraph if no other non-whitespace content exists.
 */
const extractStandaloneDisplayMath = (paragraph: Paragraph, source: string): InlineMath | undefined => {
	let target: InlineMath | undefined;

	for (const child of paragraph.children) {
		if (child.type === "inlineMath") {
			if (target || !isDoubleDollarMath(child, source)) return undefined;
			target = child;
		} else if (child.type !== "text" || child.value.trim() !== "") {
			return undefined;
		}
	}

	return target;
};

/**
 * Remark plugin to promote `$$...$$` inline math expressions to display math.
 *
 * Must be placed **after** `remark-math` in the unified pipeline.
 *
 * @example
 * ```ts
 * unified()
 *   .use(remarkParse)
 *   .use(remarkMath)
 *   .use(remarkMathDisplay)
 *   .use(remarkRehype)
 *   .use(rehypeKatex)
 *   .use(rehypeStringify);
 * ```
 */
export const plugin: Plugin<[Options?], Root> = ({ mode = "all" } = {}) => {
	const transformer: Transformer<Root> = (tree, file) => {
		const source = String(file);
		if (!source) return;

		visit(tree, (node, index, parent) => {
			if (index === undefined || !parent) return;

			if (node.type === "paragraph") {
				const target = extractStandaloneDisplayMath(node, source);
				if (target) {
					const code: Element = {
						type: "element",
						tagName: "code",
						properties: { className: ["language-math", "math-display"] },
						children: [{ type: "text", value: target.value }]
					};

					const mathNode: BlockMath = {
						type: "math",
						meta: null,
						value: target.value,
						data: {
							hName: "pre",
							hChildren: [code]
						} as BlockMath["data"],
						position: node.position
					};

					(parent.children as RootContent[])[index] = mathNode;
					return SKIP;
				}

				if (mode === "block") return SKIP;
				return;
			}

			if (mode === "all" && isDoubleDollarMath(node, source)) {
				const data = (node.data ?? {}) as HastData;
				node.data = {
					...data,
					hName: "code",
					hProperties: {
						...data.hProperties,
						className: ["language-math", "math-display"]
					},
					hChildren: data.hChildren ?? [{ type: "text", value: node.value }]
				} as InlineMath["data"];
			}
		});
	};

	return transformer;
};

export default plugin;
