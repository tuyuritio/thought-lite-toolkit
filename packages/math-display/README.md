# Remark Math Display

Remark plugin to promote `$$...$$` expressions to display math.

By default, [`remark-math`](https://github.com/remarkjs/remark-math) treats single-line `$$...$$` as inline math unless the delimiters are placed on separate lines. This plugin promotes `$$...$$` expressions to display math so content authored in LaTeX, Obsidian, Typora, Pandoc, or Notion renders as expected.

## Install

```sh
pnpm add @tuyuritio/remark-math-display
```

## Usage

Place `remarkMathDisplay` **after** `remarkMath` in the `unified` pipeline:

```ts
import remarkMathDisplay from "@tuyuritio/remark-math-display";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

const processor = unified()
  .use(remarkParse)
  .use(remarkMath)
  .use(remarkMathDisplay)
  .use(remarkRehype)
  .use(rehypeKatex)
  .use(rehypeStringify);
```

## Syntax

```md
$$E = mc^2$$

Inline text with $$E = mc^2$$ display math.
```

### Rules

- Single-line `$$...$$` on its own paragraph is promoted to a block `math` node (identical to multi-line `$$\n...\n$$`).
- Inline `$$...$$` mixed with text, headings, or table cells is promoted to display mode (`math-display`) when `mode` is `"all"` (default).
- Single-dollar `$...$` inline math, escaped `\$`, inline code, and fenced code blocks are left untouched.

### Examples

#### Standalone single-line math

```md
$$E = mc^2$$
```

```html
<pre><code class="language-math math-display">E = mc^2</code></pre>
```

#### Inline display math within text

```md
The equation $$E = mc^2$$ shows mass-energy equivalence.
```

```html
<p>The equation <code class="language-math math-display">E = mc^2</code> shows mass-energy equivalence.</p>
```

#### Single-dollar inline math (untouched)

```md
Inline $E = mc^2$ stays inline.
```

```html
<p>Inline <code class="language-math math-inline">E = mc^2</code> stays inline.</p>
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `"all" \| "block"` | `"all"` | Controls which `$$...$$` expressions are promoted to display math. |

### `mode`

- **`"all"`** (default) — Promotes all `$$...$$` expressions: standalone paragraphs become block `math` nodes, while inline `$$...$$` mixed with other content renders with `math-display`.
- **`"block"`** — Only promotes `$$...$$` when it is the sole content of a paragraph, leaving inline `text $$...$$ text` as `math-inline`.

```ts
.use(remarkMathDisplay, { mode: "block" })
```

## Output Structure

- **Standalone paragraph**: Replaced with a standard mdast `math` node (`<pre><code class="language-math math-display">...</code></pre>`).
- **Mixed phrasing context**: Retains the `inlineMath` node and updates `hProperties.className` to `["language-math", "math-display"]` (`<code class="language-math math-display">...</code>`).

Both structures are natively recognized as `displayMode: true` by [`rehype-katex`](https://github.com/remarkjs/remark-math/tree/main/packages/rehype-katex) and [`rehype-mathjax`](https://github.com/remarkjs/remark-math/tree/main/packages/rehype-mathjax).

## License

[GPL-3.0-or-later](../../LICENSE)
