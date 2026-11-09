import {
	App,
	MarkdownView,
	Notice,
	Plugin,
	PluginSettingTab,
	Setting,
	TFile,
} from 'obsidian';

type LinkType = 'obsidian-url' | 'vault-path' | 'absolute-path';

interface PluginSettings {
	linkType: LinkType;
	showLinkButton: boolean;
	showTextButton: boolean;
	showDuplicateButton: boolean;
}

interface HeaderActions {
	link?: HTMLElement;
	duplicate?: HTMLElement;
	text?: HTMLElement;
}

const DEFAULT_SETTINGS: PluginSettings = {
	linkType: 'obsidian-url',
	showLinkButton: true,
	showTextButton: true,
	showDuplicateButton: true,
};

function isLinkType(value: unknown): value is LinkType {
	return value === 'obsidian-url' || value === 'vault-path' || value === 'absolute-path';
}

export default class CopyNoteLinkPlugin extends Plugin {
	settings: PluginSettings = { ...DEFAULT_SETTINGS };
	private readonly headerActions = new WeakMap<MarkdownView, HeaderActions>();

	async onload(): Promise<void> {
		const savedSettings = (await this.loadData()) as Partial<PluginSettings> | null;
		this.settings = { ...DEFAULT_SETTINGS, ...(savedSettings ?? {}) };
		if (!isLinkType(this.settings.linkType)) {
			this.settings.linkType = DEFAULT_SETTINGS.linkType;
		}
		if (typeof this.settings.showLinkButton !== 'boolean') {
			this.settings.showLinkButton = DEFAULT_SETTINGS.showLinkButton;
		}
		if (typeof this.settings.showTextButton !== 'boolean') {
			this.settings.showTextButton = DEFAULT_SETTINGS.showTextButton;
		}
		if (typeof this.settings.showDuplicateButton !== 'boolean') {
			this.settings.showDuplicateButton = DEFAULT_SETTINGS.showDuplicateButton;
		}

		this.addSettingTab(new CopyNoteLinkSettingTab(this.app, this));
		this.addCommand({
			id: 'copy-document-link',
			name: 'Copier le lien du document actif',
			callback: () => {
				void this.copyActiveFileLink();
			},
		});
		this.addCommand({
			id: 'duplicate-active-note',
			name: 'Dupliquer la note active',
			callback: () => {
				void this.duplicateActiveNote();
			},
		});

		this.registerEvent(
			this.app.workspace.on('layout-change', () => this.addHeaderActions()),
		);
		this.app.workspace.onLayoutReady(() => this.addHeaderActions());
	}

	private addHeaderActions(): void {
		for (const leaf of this.app.workspace.getLeavesOfType('markdown')) {
			const view = leaf.view;
			if (view instanceof MarkdownView) this.updateHeaderActions(view);
		}
	}

	private updateHeaderActions(view: MarkdownView): void {
		const actions = this.headerActions.get(view) ?? {};

		if (this.settings.showLinkButton && !actions.link) {
			actions.link = this.addHeaderAction(view, 'link', 'Copier le lien du document', () => {
				void this.copyFileLink(view.file);
			});
		} else if (!this.settings.showLinkButton && actions.link) {
			actions.link.remove();
			actions.link = undefined;
		}

		if (this.settings.showDuplicateButton && !actions.duplicate) {
			actions.duplicate = this.addHeaderAction(view, 'copy-plus', 'Dupliquer la note', () => {
				void this.duplicateNote(view);
			});
		} else if (!this.settings.showDuplicateButton && actions.duplicate) {
			actions.duplicate.remove();
			actions.duplicate = undefined;
		}

		if (this.settings.showTextButton && !actions.text) {
			actions.text = this.addHeaderAction(view, 'copy', 'Copier tout le texte du document', () => {
				void this.copyFileText(view);
			});
		} else if (!this.settings.showTextButton && actions.text) {
			actions.text.remove();
			actions.text = undefined;
		}

		if (actions.link || actions.duplicate || actions.text) this.headerActions.set(view, actions);
		else this.headerActions.delete(view);
	}

	private addHeaderAction(
		view: MarkdownView,
		icon: 'link' | 'copy' | 'copy-plus',
		title: string,
		callback: () => void,
	): HTMLElement {
		const action = view.addAction(icon, title, callback);
		action.setAttribute('aria-label', title);
		this.register(() => action.remove());
		return action;
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	refreshHeaderActions(): void {
		for (const leaf of this.app.workspace.getLeavesOfType('markdown')) {
			const view = leaf.view;
			if (!(view instanceof MarkdownView)) continue;

			const actions = this.headerActions.get(view);
			actions?.link?.remove();
			actions?.duplicate?.remove();
			actions?.text?.remove();
			this.headerActions.delete(view);
			this.updateHeaderActions(view);
		}
	}

	private async copyActiveFileLink(): Promise<void> {
		await this.copyFileLink(this.app.workspace.getActiveFile());
	}

	private async duplicateActiveNote(): Promise<void> {
		const view = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (!view) {
			new Notice('Ouvrez une note Markdown pour la dupliquer.');
			return;
		}

		await this.duplicateNote(view);
	}

	private async duplicateNote(view: MarkdownView): Promise<void> {
		const sourceFile = view.file;
		if (!sourceFile) {
			new Notice('Aucune note active à dupliquer.');
			return;
		}

		const content = view.editor.getValue();
		let duplicateFile: TFile | null = null;
		let copyNumber = 1;

		try {
			while (!duplicateFile) {
				const copyLabel = copyNumber === 1 ? 'copie' : `copie ${copyNumber}`;
				const parentPath = sourceFile.parent?.path ?? '';
				const extension = sourceFile.extension ? `.${sourceFile.extension}` : '';
				const fileName = `${sourceFile.basename} (${copyLabel})${extension}`;
				const newPath = parentPath ? `${parentPath}/${fileName}` : fileName;

				if (this.app.vault.getAbstractFileByPath(newPath)) {
					copyNumber += 1;
					continue;
				}

				try {
					duplicateFile = await this.app.vault.create(newPath, content);
				} catch (error) {
					if (this.app.vault.getAbstractFileByPath(newPath)) {
						copyNumber += 1;
						continue;
					}
					throw error;
				}
			}
		} catch {
			new Notice('Impossible de créer une copie de cette note.');
			return;
		}

		try {
			await view.leaf.openFile(duplicateFile);
			new Notice(`Note dupliquée : ${duplicateFile.basename}`);
		} catch {
			new Notice(`La copie a été créée, mais n’a pas pu être ouverte : ${duplicateFile.basename}`);
		}
	}

	private async copyFileLink(file: TFile | null): Promise<void> {
		if (!file) {
			new Notice('Aucun document actif à copier.');
			return;
		}

		let link: string;
		try {
			link = this.createLink(file);
		} catch (error) {
			new Notice(error instanceof Error ? error.message : 'Impossible de créer ce lien.');
			return;
		}

		await this.writeToClipboard(link, 'Lien du document copié.');
	}

	private async copyFileText(view: MarkdownView): Promise<void> {
		if (!view.file) {
			new Notice('Aucun document actif à copier.');
			return;
		}

		await this.writeToClipboard(view.editor.getValue(), 'Texte complet du document copié.');
	}

	private async writeToClipboard(text: string, successMessage: string): Promise<void> {
		try {
			if (!navigator.clipboard?.writeText) {
				throw new Error('Le presse-papiers n’est pas disponible.');
			}
			await navigator.clipboard.writeText(text);
			new Notice(successMessage);
		} catch {
			new Notice('Impossible de copier dans le presse-papiers.');
		}
	}

	private createLink(file: TFile): string {
		switch (this.settings.linkType) {
			case 'obsidian-url':
				return `obsidian://open?vault=${encodeURIComponent(this.app.vault.getName())}&file=${encodeURIComponent(file.path)}`;
			case 'vault-path':
				return file.path;
			case 'absolute-path': {
				const adapter = this.app.vault.adapter as typeof this.app.vault.adapter & {
					getFullPath?: (path: string) => string;
				};
				if (typeof adapter.getFullPath !== 'function') {
					throw new Error('Le chemin absolu n’est pas disponible sur cet appareil.');
				}
				return adapter.getFullPath(file.path);
			}
		}
	}
}

class CopyNoteLinkSettingTab extends PluginSettingTab {
	constructor(app: App, private readonly plugin: CopyNoteLinkPlugin) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		containerEl.createEl('h2', { text: 'Copier le lien du document' });
		containerEl.createEl('h3', { text: 'Boutons de l’en-tête' });

		new Setting(containerEl)
			.setName('Bouton « Copier le lien »')
			.setDesc('Afficher ou masquer le bouton de copie du lien dans l’en-tête des notes.')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.showLinkButton).onChange(async (value) => {
					this.plugin.settings.showLinkButton = value;
					this.plugin.refreshHeaderActions();
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName('Bouton « Dupliquer la note »')
			.setDesc('Créer une copie dans le même dossier, puis ouvrir cette copie.')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.showDuplicateButton).onChange(async (value) => {
					this.plugin.settings.showDuplicateButton = value;
					this.plugin.refreshHeaderActions();
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName('Bouton « Copier le texte »')
			.setDesc('Afficher ou masquer le bouton qui copie tout le texte de la note active.')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.showTextButton).onChange(async (value) => {
					this.plugin.settings.showTextButton = value;
					this.plugin.refreshHeaderActions();
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName('Format du lien')
			.setDesc(
				'Ce format est utilisé par le bouton dans l’en-tête et par la commande « Copier le lien du document actif ». Le chemin absolu dépend du système et peut ne pas être disponible sur mobile.',
			)
			.addDropdown((dropdown) =>
				dropdown
					.addOption('obsidian-url', 'URL Obsidian')
					.addOption('vault-path', 'Chemin depuis le dossier du coffre')
					.addOption('absolute-path', 'Chemin depuis la racine du système')
					.setValue(this.plugin.settings.linkType)
					.onChange(async (value) => {
						if (!isLinkType(value)) return;
						this.plugin.settings.linkType = value;
						await this.plugin.saveSettings();
					}),
			);
	}
}
