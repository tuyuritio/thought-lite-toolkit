# ThoughtLite Toolkit

A collection of extensions designed for [`astro-theme-thought-lite`](https://github.com/tuyuritio/astro-theme-thought-lite).

## Extensions

| Package | Description |
|:- |:- |
| [`@tuyuritio/remark-ruby`](packages/ruby) | Remark plugin to support ruby annotations. |
| [`@tuyuritio/rehype-table-wrapper`](packages/table-wrapper) | Rehype plugin to wrap tables in a div for responsive styling. |
| [`@tuyuritio/remark-github-alert`](packages/github-alert) | Remark plugin to convert GitHub-style alert syntax in blockquotes into styled divs with icons. |
| [`@tuyuritio/rehype-image-figure`](packages/image-figure) | Rehype plugin to transform standalone images into semantic `<figure>` elements with `<figcaption>`. |
| [`@tuyuritio/shiki-code-copy`](packages/code-copy) | Shiki transformer to add copy-to-clipboard buttons to code blocks with customizable feedback duration. |
| [`@tuyuritio/remark-spoiler`](packages/spoiler) | Remark plugin to process spoiler syntax. |
| [`@tuyuritio/remark-abbreviation`](packages/abbreviation) | Remark plugin to process abbreviations. |
| [`@tuyuritio/remark-attribute`](packages/attribute) | Remark plugin to inject HTML attributes. |
| [`@tuyuritio/remark-math-display`](packages/math-display) | Remark plugin to promote `$$...$$` expressions to display math. |
| [`@tuyuritio/identity`](packages/identity) | OAuth 2.0 and OpenID Connect client library. |

## Scripts

| Command | Action |
|:- |:- |
| `pnpm dev` | Start Vitest in watch mode. |
| `pnpm test` | Run Vitest once. |
| `pnpm build` | Build packages. |
| `pnpm lint` | Check code. |

## Release

Packages are versioned and published via [Changesets](https://github.com/changesets/changesets) and GitHub Actions ([`.github/workflows/release.yaml`](.github/workflows/release.yaml)):

1. Run `pnpm changeset` to select affected packages, choose the semver bump, and add a summary.
2. Commit the generated `.changeset/*.md` file and push to `main`.
3. Merge the automatically opened **Version Packages** pull request to publish to npm with provenance and create release tags.

### First-time publish for a new package

npm Trusted Publishing (OIDC) can only be configured on an existing package. Before releasing a brand-new package:

1. Publish a `0.0.0` placeholder locally (`npm login`, then `cd packages/<name> && pnpm publish --access public --no-git-checks`).
2. Open `https://www.npmjs.com/package/<package-name>/access` and configure GitHub Actions Trusted Publisher for this repository (`release.yaml`).
3. Follow the standard Changesets release steps above to publish the first real version with provenance.

## License

[GPL-3.0](LICENSE)
