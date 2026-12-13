# NotePaste

Copy a note, hand it to your AI assistant as a reference, then jump back to the right Base in one click.

NotePaste adds four buttons to the header of every Markdown note, on desktop and mobile. The interface follows Obsidian's language: English, French, Spanish, German or Simplified Chinese (English otherwise).

## Why

Working with an AI assistant usually goes like this: you need to point it at a note (by link, path or full text), then you want to get back to your board and pick the next one. NotePaste turns each of those steps into a single click.

## The four buttons

| Button | What it does |
| --- | --- |
| **Copy link** | Copies a reference to the note, in the format you choose. |
| **Copy text** | Copies the whole note, including unsaved edits. |
| **Duplicate note** | Creates a copy in the same folder and opens it. |
| **Open Base** | Opens the Base that matches the note's tags and properties. |

Each button can be shown or hidden in the plugin settings. On mobile, they are in the note's "⋯" menu.

### Link formats

- **Obsidian URL**: `obsidian://open?vault=...&file=...`
- **Path in the vault**: `Folder/Note.md`, handy for an assistant that already works inside your vault.
- **System path**: the full path on your computer. Not available on mobile.

### Duplicates

The copy is named `Note (copie).md`, then `Note (copie 2).md`, and so on. Links and embeds are kept as written and point to the same targets.

## Open the right Base

In the plugin settings, under **Bases by metadata**, add rules that read: *if the note has these tags or properties, open this Base and this view*.

Example: notes tagged `#youtube` with `platform: shorts` open `Youtube.base` on its `Kanban` view.

1. Select **Add a rule**.
2. Choose one or more tags, and/or add a frontmatter property such as `platform` or `status`, with the values you want. Suggestions come from your own notes.
3. Choose the Base and, optionally, one of its views.

How matching works:

- Within one field, any value is enough (`shorts` **or** `tiktok`). A property with no value matches any note that has it.
- With several criteria, choose whether the note must match **all of them** (**All criteria**) or **at least one** (**At least one**).
- A parent tag also matches its sub-tags: `youtube` matches `youtube/idées`.
- Tags are read from the frontmatter and from `#tags` in the text.
- If several rules match, you pick one from a list. Rules that may overlap are flagged in the settings. Use ↑ / ↓ to set their order in that list.
- The Base can open in a new tab or in the current one.

The view is selected by opening `file.base#View name`. If Obsidian ignores the view name, the Base opens on its default view. Opening a Base requires the Bases core plugin.

## Commands

All available from the command palette, so you can give them a hotkey or add them to the mobile toolbar:

- **Copy link to active note**
- **Duplicate active note**
- **Open the Base for this note** (also in the note's file menu)

## Privacy

NotePaste makes no network requests and collects nothing. It writes to your clipboard only when you use a copy button or command. It never reads the clipboard. It lists the files of your vault only to offer your Bases, property names and values in the settings.

## Install manually

1. In your vault, create `.obsidian/plugins/note-paste/`.
2. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/didierlaket/note-paste/releases/latest) into that folder.
3. In Obsidian, open **Settings → Community plugins** and enable **NotePaste**.

## Development

```bash
npm install
npm run dev     # watch build
npm run build   # type check and production bundle
```

Pushing a tag that matches the version in `manifest.json` builds the plugin on GitHub, attests the files and creates the release.

## License

[0BSD](LICENSE)
