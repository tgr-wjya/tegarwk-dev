# tegarwk.dev

personal portfolio built with astro, tailwind css v4, and self-hosted ibm plex fonts. zero client-side javascript. deployed on cloudflare workers static assets.

## adding a project

drop a markdown file into `src/content/projects/<slug>.md` with the frontmatter defined in `src/content.config.ts`. astro generates `/projects/<slug>/` and adds it to the home page ordered by `order`.

## local commands

```sh
bun install
bun run dev
bun run check
bun run build
bun run preview
```

## deployment

configured in `wrangler.jsonc` for cloudflare workers static assets (`./dist`, `not_found_handling: "404-page"`, observability and traces enabled):

- build command: `bun run build`
- deploy command: `npx wrangler deploy`
- preview command: `npx wrangler preview`

or validate locally:

```sh
WRANGLER_HIDE_BANNER=true bunx wrangler deploy --dry-run
```

---
made with ◉‿◉
