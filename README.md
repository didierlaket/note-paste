# Copy Note Link

An Obsidian plugin that adds a link action to the header of every Markdown note. The action copies the note's link or path in the format selected in the plugin settings.

## Features

- Copy an Obsidian URL (`obsidian://open?...`).
- Copy the note's path relative to the vault folder.
- Copy the absolute system path when the current device exposes it. This format may not be available on mobile.
- Use the **Copier le lien du document actif** command from the command palette and assign it a keyboard shortcut in **Settings → Hotkeys**.
- Works on desktop and mobile. The plugin does not send note names or contents to an external service.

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
