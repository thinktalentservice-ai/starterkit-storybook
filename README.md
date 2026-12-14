# starterkit-storybook

One Storybook for the published `@devopsthink` starterkit libraries:
https://thinktalentservice-ai.github.io/starterkit-storybook/

This repo holds stories only. The components come from npm.

The header has two buttons that work on every page: **Think / Elemetrik** and **Light / Dark**.
Links keep the choice: `?globals=scheme:dark;brand:elemetrik`.

## Develop

The packages are private, so log in first with `pnpm login`.

```bash
pnpm install
pnpm storybook        # http://localhost:6006
pnpm typecheck
pnpm build-storybook  # -> storybook-static/
```

## Update to the newest library versions

```bash
pnpm update:kit
```

This pins every `@devopsthink/*` package to its latest version. Run `pnpm typecheck`, check the stories, then commit `package.json` and `pnpm-lock.yaml`.

## Add or change stories

Stories live in `src/<library>/` and import from the package, never from a library's source. They were copied from the library repos, so a change there does not arrive here by itself.

- Do not import `starterkit-theme/presets/<id>.css`. It owns `:root` and breaks the brand button. `scripts/gen-brands.mjs` builds a scoped version of both presets.
- Stories that need Bootstrap use `src/layout/with-bootstrap.tsx`, which keeps its reset away from other libraries.

## Deploy

A push to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`). It needs:

- a repo secret `NPM_READ_TOKEN`: a read-only npm token for `@devopsthink`
- Settings → Pages → Source set to **GitHub Actions**
