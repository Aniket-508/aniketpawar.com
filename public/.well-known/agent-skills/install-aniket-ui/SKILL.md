---
name: install-aniket-ui
description: Install shadcn/ui components and blocks from Aniket Pawar's registry. Use when a user wants the Link Reveal, Clarity Analytics or Token Usage item, or asks what aniketpawar.com publishes for shadcn/ui.
---

# Install UI from Aniket's registry

1. GET `https://www.aniketpawar.com/r/registry.json` and match the request against each item's `name`, `title` and `description`. If nothing matches, say so. Do not guess an item name.
2. GET `https://www.aniketpawar.com/r/{name}.json`. Review its `files`, `dependencies` and `registryDependencies` before installing.
3. Check that the project has a `components.json`. If it does not, ask before running `npx shadcn@latest init`.
4. From the project root, run:

   ```sh
   npx shadcn@latest add "https://www.aniketpawar.com/r/{name}.json"
   ```

5. If the CLI asks to overwrite an existing file, show the user which file first.
6. Read the item's page for usage. Components are at `https://www.aniketpawar.com/components/{name}.md` and blocks at `https://www.aniketpawar.com/blocks/{name}.md`.
7. Set any environment variables the installed files read, then run the project's type check.
