# Plan 01 · Code quality baseline

Spec: `../spec/01-code-quality.md` · Branch: `feature/code-quality`

The pull request has two commits: formatting alone (step 3), then everything else (steps 2 and 4 to 7).
The second is what the reviewers read, so 484 reformatted files do not hide it.

## Steps

### 1. Record the state before
Files: none (output goes to a temporary folder outside the repository).
- Build `main` and keep its `dist/`; save the typecheck, test and lint results.
- Check: typecheck, tests and build pass; lint shows 40 `any` errors and 3 `exhaustive-deps` warnings.

### 2. Add the tools and their config
Files: `.prettierrc.json`, `.prettierignore`, `.oxlintrc.json`, `.gitattributes`, `package.json`,
`package-lock.json`; `robotics-lab/package.json` and `robotics-lab/.oxlintrc.json` (removed).
- Prettier: 110 columns, no semicolons, single quotes, LF. It covers `**/*.{ts,tsx,mjs,cjs}` and ignores
  `robotics-docs/`, `dist/` and `node_modules/`. No HTML, CSS, JSON or Markdown.
- Oxlint: `rules-of-hooks` and `no-explicit-any` are errors, `exhaustive-deps` is a warning,
  `robotics-docs/` and `dist/` are ignored. The export rule from `robotics-lab/` stays a warning, there only.
- Scripts: `lint`, `format` (writes) and `format:check`.
- `.gitattributes`: `* text=auto eol=lf`, `*.cmd text eol=crlf`.
- Check: `git diff` of `package-lock.json` shows only Prettier and the moved Oxlint; after
  `git add --renormalize .`, no lesson text or `robotics-docs/` file shows as changed.

### 3. Format (first commit)
Files: about 484 `.ts`, `.tsx`, `.mjs` and `.cjs` files.
- Run `npm run format`. Commit only the files it rewrote: `style: format all code with Prettier`.
- Check: build again and compare `dist/` with step 1. The page list must be the same, and the JavaScript
  should be the same too, since minifying removes layout. Explain every file that differs before going on.
- Check: `format:check`, typecheck and tests pass.

### 4. Replace `any`
Files: `src/lib/ui.tsx` in communication-systems, electromagnetics, heat-transfer, ic-engines-refrigeration,
machine-design, manufacturing-processes, microprocessors, power-electronics, power-systems and
theory-of-machines. They are identical today and stay identical, so spec 02 can merge them.
- `Sl` becomes generic in its key: `v: Record<K, number>`, `set: (k: K, x: number) => void`, `k: K`. A
  misspelt slider key is then a type error.
- `opts` takes the options type of `plotBox` (`Parameters<typeof plotBox>[3]`), and the cast goes.
- Check: typecheck passes with no new casts in the labs; lint shows no `any`. If the stricter types reveal a
  real mistake in a lab, report it to the user.

### 5. Put the disable comments back in place
Files: the labs in `control-systems`, `digital-electronics` and `robotics-lab` whose comments moved.
- Put each comment on the line Oxlint reports. Do not change a dependency list.
- Check: at most 3 `exhaustive-deps` warnings, the same 3 as in step 1.

### 6. Fix `npm run new`
Files: `tools/new-course.cjs`.
- Write `title`, `subtitle` and `branch` single-quoted. A straight apostrophe in them becomes ’, because the
  home page reads up to the next single quote.
- Write the generated code already formatted.
- Check: in a temporary copy of the repository, create a course titled `Young's Modulus`. It passes lint
  and format check, and the home page's pattern reads its title.

### 7. CI and documents
Files: `.github/workflows/ci.yml`, `CLAUDE.md`, `README.md`, `.claude/spec/README.md`.
- CI runs `lint` and `format:check` after `npm ci`, before typecheck.
- Add the new commands to `CLAUDE.md` and `README.md`; set the status of spec 01.

### 8. Test, review, ship
Files: `tests/project/` (written by `test-writer`).
- Expected tests: config values, no `any` in source, the 10 `ui.tsx` files identical, `npm run new` output.
- Run `lint`, `format:check`, typecheck, tests and build side by side; they do not depend on each other.
- In a browser, open the home page and one lab of each of the 21 courses, including one that uses
  `ui.tsx` in each of the 10 courses. Move the sliders to both ends and look for console errors.
- Review and make the second commit, then push, open the pull request and wait for CI.

## Main risk
Formatting 484 files could change what a page shows, for example a space in JSX text, and nobody can read a
diff that size. The comparison of `dist/` in step 3 is the protection. If minified files differ for harmless
reasons, compare the syntax trees of the source files before and after instead.

## Smaller risks
- Other open branches will conflict with the formatting. There are none now, so merge this before spec 02.
- Squashing on merge puts both commits into one on `main`. They stay separate in the pull request.
