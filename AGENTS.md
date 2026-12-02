# How to write code in this project

These rules apply to every change, in every session.

## Readability first

- Write code that a developer of any level can read and change. The goal is a low barrier of entry for new contributors.
- Prefer simple, direct code over clever code.
- Code must be understandable at a glance.
- Put the `return` and the body of an `if` on their own line. One-liners are fine only when they are very short.
- Arrow functions get a `{ }` body with an explicit `return` (this includes callbacks like `.map`). Skip the braces only when the whole arrow is simple and fits on one line, like `(entry) => entry.date` or `() => hourlyWindow?.countsByScanTime`. Never chain implicit returns over several lines. If the code after `=>` spills onto a next line, even once, it needs braces and `return`.

  ```ts
  // bad
  const getScanTimesForScreen = () =>
    hourlyWindow?.scanTimes.slice(isMobile ? -MOBILE_SLICE_HOURS : 0);

  // good
  const getScanTimesForScreen = () => {
    return hourlyWindow?.scanTimes.slice(isMobile ? -MOBILE_SLICE_HOURS : 0);
  };
  ```

  ```ts
  // bad
  const timezoneNotes = (scanTimes ?? []).map((scanTime) =>
    formatTopTimezoneNote(countsByScanTime?.[scanTime]?.topTimezone, scanTime),
  );

  // good
  const timezoneNotes = (scanTimes ?? []).map((scanTime) => {
    return formatTopTimezoneNote(
      countsByScanTime?.[scanTime]?.topTimezone,
      scanTime,
    );
  });
  ```

- Avoid complicated ternaries. Use a ternary only for a simple choice between two values; otherwise use an `if`/`else` block. Never nest ternaries.
- Pick variable and function names that say what the thing is or does. Keep them short but clear (`countPullRequestsByDay`, not `cprbd` or `getTheTotalNumberOfPullRequestsGroupedByEachDay`).

## Comments

- Do not add comments inside code.
- The only exception: a short JSDoc block above a function declaration, when it helps explain what the function does.
- Write JSDoc in plain, simple English that non-native speakers can understand easily. Short sentences, no jargon or idioms.

## Reuse

- Before writing new code, look for an existing function that already does it, and use it.
- Never repeat logic. If the same code appears twice, move it into a shared function.
- If a piece of template/markup is used more than once, turn it into a component.

## Tests

- Every new piece of logic gets a few unit tests (Vitest) that cover the basic behaviour.
- Keep tests small and focused. Put them next to the TypeScript file they test (`name.ts` and `name.test.ts`).
- Run `pnpm test` before saying the work is done.

## Styling

- Follow the existing design: use the theme colors (`ui-*` tokens) and shortcuts defined in `uno.config.ts`.
- Style with UnoCSS utility classes. Do not write custom CSS.
- Write custom CSS only when UnoCSS cannot do it, or when the utility classes would make the HTML very long and hard to read. In that case, consider a UnoCSS shortcut first.

<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
