# Copy Note Link

An Obsidian plugin that adds link, duplicate, and copy-text actions to the header of every Markdown note. Each button can be shown or hidden independently in the plugin settings.

## Features

- Copy an Obsidian URL (`obsidian://open?...`).
- Copy the note's path relative to the vault folder.
- Copy the absolute system path when the current device exposes it. This format may not be available on mobile.
- Copy the entire current note text, including unsaved edits.
- Duplicate the note in the same folder, copy unsaved edits, and open the new note. The name is made unique automatically, for example `Note (copie).md`, then `Note (copie 2).md` if needed.
- Enable or disable the **Bouton « Copier le lien »**, **Bouton « Dupliquer la note »**, and **Bouton « Copier le texte »** settings independently. All three buttons are enabled by default.
- Use the **Copier le lien du document actif** command from the command palette and assign it a keyboard shortcut in **Settings → Hotkeys**.
- Use **Dupliquer la note active** from the command palette and assign it a keyboard shortcut if desired.
- Works on desktop and mobile. The plugin does not send note names or contents to an external service.

The duplicate contains the note's Markdown text. Links and embedded attachments are kept as written and continue to reference their existing targets.

## Install manually

1. In your vault, create `.obsidian/plugins/copy-note-link/`.
2. Copy `main.js`, `manifest.json`, and `styles.css` from this project into that folder.
3. In Obsidian, open **Settings → Community plugins** and enable **Copier le lien du document**.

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
