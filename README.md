# CopyObsidianPaste

An Obsidian plugin that adds link, duplicate, and copy-text actions to the header of every Markdown note. Each button can be shown or hidden independently in the plugin settings.

The interface is in French.

## Features

- Copy an Obsidian URL (`obsidian://open?...`).
- Copy the note's path relative to the vault folder.
- Copy the absolute system path when the current device exposes it. This format may not be available on mobile.
- Copy the entire current note text, including unsaved edits.
- Duplicate the note in the same folder, copy unsaved edits, and open the new note. The name is made unique automatically, for example `Note (copie).md`, then `Note (copie 2).md` if needed.
- Enable or disable **Copier le lien**, **Dupliquer la note**, and **Copier le texte** independently in the plugin settings. All three actions are enabled by default.
- Use the **Copier le lien du document actif** command from the command palette and assign it a keyboard shortcut in **Settings → Hotkeys**.
- Use **Dupliquer la note active** from the command palette and assign it a keyboard shortcut if desired.
- Open the right Base for a note from its tags and properties (see below).
- Works on desktop and mobile. The plugin does not send note names or contents to an external service.

## Open a Base from the note's metadata

Define rules in the plugin settings, under **Bases selon les métadonnées**:

- A rule matches on tags and on any frontmatter property (for example `platform` or `status`), then opens a `.base` file on its default view or on a chosen view.
- Each tag or property criterion accepts several values; one of them is enough. A property with no value matches any note that has it.
- When a rule has several criteria, choose whether the note must match all of them or at least one.
- A parent tag also matches its sub-tags (`youtube` matches `youtube/idées`). Tags are read from the frontmatter and from `#tags` in the note.
- If several rules match, a picker lets you choose. If none match, a notice is shown. Overlapping rules are flagged in the settings.
- The action is available as a header button (the "⋯" menu on mobile), in the note's file menu, and as the command **Ouvrir la base associée à la note**.
- The view is selected by opening `file.base#View name`. If Obsidian ignores the view part, the Base opens on its default view.
- Opening a Base requires the Bases core plugin, available in recent Obsidian versions.

The duplicate contains the note's Markdown text. Links and embedded attachments are kept as written and continue to reference their existing targets.

## Install manually

1. In your vault, create `.obsidian/plugins/copy-note-link/`.
2. Copy `main.js`, `manifest.json`, and `styles.css` from this project into that folder.
3. In Obsidian, open **Settings → Community plugins** and enable **CopyObsidianPaste**.

The folder inside `.obsidian/plugins` must be named `copy-note-link` to match the plugin ID in `manifest.json`. The project folder itself can have a different name.

## Development

Install the dependencies and start the watch build:

```bash
npm install
npm run dev
```

To run the TypeScript check and create a production bundle:

```bash
npm run build
```

After changing the plugin source, reload Obsidian using the command palette or disable and re-enable the plugin.
