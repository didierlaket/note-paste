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
}

const DEFAULT_SETTINGS: PluginSettings = {
	linkType: 'obsidian-url',
};

function isLinkType(value: unknown): value is LinkType {
	return value === 'obsidian-url' || value === 'vault-path' || value === 'absolute-path';
}

export default class CopyNoteLinkPlugin extends Plugin {
	settings: PluginSettings = { ...DEFAULT_SETTINGS };
	private readonly viewsWithAction = new WeakSet<MarkdownView>();

	async onload(): Promise<void> {
		const savedSettings = (await this.loadData()) as Partial<PluginSettings> | null;
		this.settings = { ...DEFAULT_SETTINGS, ...(savedSettings ?? {}) };
		if (!isLinkType(this.settings.linkType)) {
			this.settings.linkType = DEFAULT_SETTINGS.linkType;
		}

		this.addSettingTab(new CopyNoteLinkSettingTab(this.app, this));
		this.addCommand({
			id: 'copy-document-link',
			name: 'Copier le lien du document actif',
			callback: () => {
				void this.copyActiveFileLink();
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
			if (!(view instanceof MarkdownView) || this.viewsWithAction.has(view)) continue;

			const action = view.addAction('link', 'Copier le lien du document', () => {
				void this.copyFileLink(view.file);
			});
			action.setAttribute('aria-label', 'Copier le lien du document');
			this.viewsWithAction.add(view);
			this.register(() => action.remove());
		}
	}

	private async copyActiveFileLink(): Promise<void> {
		await this.copyFileLink(this.app.workspace.getActiveFile());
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

		try {
			if (!navigator.clipboard?.writeText) {
				throw new Error('Le presse-papiers n’est pas disponible.');
			}
			await navigator.clipboard.writeText(link);
			new Notice('Lien du document copié.');
		} catch {
			new Notice('Impossible de copier le lien dans le presse-papiers.');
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
						await this.plugin.saveData(this.plugin.settings);
					}),
			);
	}
}
