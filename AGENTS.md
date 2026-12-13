# NotePaste: guide for AI agents

Obsidian community plugin. It adds header buttons to copy a note's link or text, duplicate a note, and open the Base matching the note's tags and frontmatter properties.

## Layout

- `main.ts`: plugin code (rule matching, commands, settings tab).
- `i18n.ts`: translations, chosen from Obsidian's language.
- `main.js`: build output, committed. Never edit it by hand.
- `styles.css`: settings styles. Use Obsidian CSS variables only, no hard-coded colors.
- `manifest.json`, `versions.json`: plugin metadata.
- `.github/workflows/release.yml`: builds, attests and publishes a release when a version tag is pushed.

## Commands

```bash
npm ci
npm run build   # type check and bundle
npm run dev     # watch
```

There is no test suite. To check the code against Obsidian's review rules, run `eslint-plugin-obsidianmd` (its `recommended` config) in a temporary copy of the project.

## Constraints

- Every UI string goes through `t()` in `i18n.ts`, translated in English, French, Spanish, German and Simplified Chinese. README, `manifest.json` description and release notes are in English.
- Must work on desktop and mobile: Obsidian API only, no Node or Electron APIs, `isDesktopOnly` stays `false`.
- Never change the plugin `id` (`note-paste`): users would lose their settings.
- Settings saved by older versions must keep loading (see `sanitizeRules`).
- Name: no "Obsidian", no "Plugin". Description: 250 characters at most, ending with a period.
- No network requests, no telemetry, no `innerHTML`, no default hotkeys. The clipboard is write-only.

## Publish a new version

1. Choose the next version `x.y.z` (no `v` prefix).
2. Set it in `manifest.json`, `package.json` and `package-lock.json` (both top-level entries), and add `"x.y.z": "<minAppVersion>"` to `versions.json`.
3. Update `README.md` if behaviour changed.
4. `npm run build`, commit everything including `main.js`, and push `main`.
5. `git tag x.y.z && git push origin x.y.z`.
6. Check the run with `gh run watch`, then `gh release view x.y.z`: it must list `main.js`, `manifest.json` and `styles.css`. Do not create the release by hand.

Pushing and tagging publish to users. Ask the owner first.

## Obsidian community directory

The entry is managed by the owner at <https://community.obsidian.md/account/plugins/note-paste> (sign-in required, so an agent cannot do it).

- New version: publish the release as above, then the owner can select **Check for new releases** and read the automated review.
- Fix review errors with a new, higher version. Never move or reuse a tag.
- Expected recommendations: vault enumeration (to list Bases, property names and values) and clipboard access (the copy buttons).
- The first publication needs the owner to select **Publish** on that page.

## Documentation

- Submit a plugin: <https://docs.obsidian.md/plugins/releasing/submit-plugin>
- Plugin guidelines: <https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines>
- Manifest reference: <https://docs.obsidian.md/Reference/Manifest>
- Docs source, including submission requirements and developer policies: <https://github.com/obsidianmd/obsidian-developer-docs>
- API types: <https://github.com/obsidianmd/obsidian-api>
