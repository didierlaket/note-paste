import {
	AbstractInputSuggest,
	App,
	MarkdownView,
	Notice,
	Plugin,
	PluginSettingTab,
	Setting,
	SuggestModal,
	TFile,
	getAllTags,
	parseYaml,
	setIcon,
} from 'obsidian';

type LinkType = 'obsidian-url' | 'vault-path' | 'absolute-path';

interface TagRule {
	id: string;
	tags: string[]; // un seul tag suffit (OU), sans le #
	basePath: string;
	view: string; // '' = vue par défaut
}

interface PluginSettings {
	rules: TagRule[];
	showBaseButton: boolean;
	baseInNewTab: boolean;
	linkType: LinkType;
	showLinkButton: boolean;
	showTextButton: boolean;
	showDuplicateButton: boolean;
}

interface HeaderActions {
	link?: HTMLElement;
	duplicate?: HTMLElement;
	text?: HTMLElement;
	base?: HTMLElement;
}

const DEFAULT_SETTINGS: PluginSettings = {
	rules: [],
	showBaseButton: true,
	baseInNewTab: true,
	linkType: 'obsidian-url',
	showLinkButton: true,
	showTextButton: true,
	showDuplicateButton: true,
};

function isLinkType(value: unknown): value is LinkType {
	return value === 'obsidian-url' || value === 'vault-path' || value === 'absolute-path';
}

function normalizeTag(tag: string): string {
	return tag.trim().replace(/^#+/, '').toLowerCase();
}

function newRule(): TagRule {
	return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, tags: [], basePath: '', view: '' };
}

function tagMatches(noteTag: string, ruleTag: string): boolean {
	return noteTag === ruleTag || noteTag.startsWith(`${ruleTag}/`);
}

function rulesOverlap(a: TagRule, b: TagRule): string[] {
	const shared: string[] = [];
	for (const ta of a.tags) {
		for (const tb of b.tags) {
			if (tagMatches(ta, tb) || tagMatches(tb, ta)) shared.push(ta.length <= tb.length ? ta : tb);
		}
	}
	return [...new Set(shared)];
}

function sanitizeRules(value: unknown): TagRule[] {
	if (!Array.isArray(value)) return [];
	return value
		.filter((r): r is Partial<TagRule> => typeof r === 'object' && r !== null)
		.map((r) => ({
			id: typeof r.id === 'string' ? r.id : newRule().id,
			tags: Array.isArray(r.tags)
				? r.tags.filter((t): t is string => typeof t === 'string').map(normalizeTag).filter(Boolean)
				: [],
			basePath: typeof r.basePath === 'string' ? r.basePath : '',
			view: typeof r.view === 'string' ? r.view : '',
		}));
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
		this.settings.rules = sanitizeRules(this.settings.rules);
		if (typeof this.settings.showBaseButton !== 'boolean') {
			this.settings.showBaseButton = DEFAULT_SETTINGS.showBaseButton;
		}
		if (typeof this.settings.baseInNewTab !== 'boolean') {
			this.settings.baseInNewTab = DEFAULT_SETTINGS.baseInNewTab;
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

		this.addCommand({
			id: 'open-base-for-note-tags',
			name: 'Ouvrir la base associée aux tags de la note',
			callback: () => {
				void this.openBaseForNote(this.app.workspace.getActiveFile());
			},
		});
		this.registerEvent(
			this.app.workspace.on('file-menu', (menu, file) => {
				if (!(file instanceof TFile) || file.extension !== 'md') return;
				menu.addItem((item) =>
					item
						.setTitle('Ouvrir la base associée aux tags')
						.setIcon('layout-dashboard')
						.onClick(() => {
							void this.openBaseForNote(file);
						}),
				);
			}),
		);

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

		if (this.settings.showBaseButton && !actions.base) {
			actions.base = this.addHeaderAction(view, 'layout-dashboard', 'Ouvrir la base associée aux tags', () => {
				void this.openBaseForNote(view.file);
			});
		} else if (!this.settings.showBaseButton && actions.base) {
			actions.base.remove();
			actions.base = undefined;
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

		if (actions.link || actions.duplicate || actions.text || actions.base) this.headerActions.set(view, actions);
		else this.headerActions.delete(view);
	}

	private addHeaderAction(
		view: MarkdownView,
		icon: 'link' | 'copy' | 'copy-plus' | 'layout-dashboard',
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
			actions?.base?.remove();
			this.headerActions.delete(view);
			this.updateHeaderActions(view);
		}
	}

	private getNoteTags(file: TFile): string[] {
		const cache = this.app.metadataCache.getFileCache(file);
		if (!cache) return [];
		return [...new Set((getAllTags(cache) ?? []).map(normalizeTag))];
	}

	getMatchingRules(file: TFile): TagRule[] {
		const noteTags = this.getNoteTags(file);
		return this.settings.rules.filter(
			(rule) =>
				rule.basePath &&
				rule.tags.some((rt) => noteTags.some((nt) => tagMatches(nt, rt))),
		);
	}

	private async openBaseForNote(file: TFile | null): Promise<void> {
		if (!file) {
			new Notice('Aucune note active.');
			return;
		}

		const matches = this.getMatchingRules(file);
		if (matches.length === 0) {
			new Notice('Aucune règle ne correspond aux tags de cette note.');
			return;
		}

		if (matches.length === 1) {
			await this.openRule(matches[0]);
			return;
		}

		new RulePickerModal(this.app, matches, (rule) => {
			void this.openRule(rule);
		}).open();
	}

	async openRule(rule: TagRule): Promise<void> {
		const base = this.app.vault.getAbstractFileByPath(rule.basePath);
		if (!(base instanceof TFile)) {
			new Notice(`Base introuvable : ${rule.basePath}`);
			return;
		}

		// La syntaxe « fichier.base#Nom de la vue » est celle des liens vers une vue de base.
		const linkText = rule.view ? `${base.path}#${rule.view}` : base.path;
		try {
			await this.app.workspace.openLinkText(linkText, '', this.settings.baseInNewTab);
		} catch {
			new Notice('Impossible d’ouvrir cette base.');
		}
	}

	async getBaseViews(basePath: string): Promise<string[]> {
		const file = this.app.vault.getAbstractFileByPath(basePath);
		if (!(file instanceof TFile)) return [];
		try {
			const data = parseYaml(await this.app.vault.cachedRead(file)) as { views?: { name?: unknown }[] } | null;
			return (data?.views ?? [])
				.map((v) => (typeof v?.name === 'string' ? v.name : ''))
				.filter(Boolean);
		} catch {
			return [];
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

class RulePickerModal extends SuggestModal<TagRule> {
	constructor(
		app: App,
		private readonly rules: TagRule[],
		private readonly onChoose: (rule: TagRule) => void,
	) {
		super(app);
		this.setPlaceholder('Plusieurs règles correspondent : choisissez une base');
	}

	getSuggestions(query: string): TagRule[] {
		const q = query.toLowerCase();
		return this.rules.filter((r) => `${r.basePath} ${r.view} ${r.tags.join(' ')}`.toLowerCase().includes(q));
	}

	renderSuggestion(rule: TagRule, el: HTMLElement): void {
		const name = rule.basePath.split('/').pop()?.replace(/\.base$/, '') ?? rule.basePath;
		el.createDiv({ text: rule.view ? `${name} › ${rule.view}` : name });
		el.createEl('small', { text: rule.tags.map((t) => `#${t}`).join(', ') });
	}

	onChooseSuggestion(rule: TagRule): void {
		this.onChoose(rule);
	}
}

class TagSuggest extends AbstractInputSuggest<string> {
	constructor(
		app: App,
		private readonly inputEl: HTMLInputElement,
		private readonly onPick: (tag: string) => void,
	) {
		super(app, inputEl);
	}

	getSuggestions(query: string): string[] {
		const q = normalizeTag(query);
		return Object.keys((this.app.metadataCache as unknown as { getTags?: () => Record<string, number> }).getTags?.() ?? {})
			.map(normalizeTag)
			.filter((t) => t.includes(q))
			.sort()
			.slice(0, 50);
	}

	renderSuggestion(tag: string, el: HTMLElement): void {
		el.setText(`#${tag}`);
	}

	selectSuggestion(tag: string): void {
		this.inputEl.value = '';
		this.onPick(tag);
		this.close();
	}
}

class CopyNoteLinkSettingTab extends PluginSettingTab {
	private savedEl: HTMLElement | null = null;
	private savedTimer: number | undefined;
	private rulesEl: HTMLElement | null = null;
	private focusRuleId: string | null = null;

	constructor(app: App, private readonly plugin: CopyNoteLinkPlugin) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		containerEl.addClass('cop-settings');

		const hero = containerEl.createDiv({ cls: 'cop-hero' });
		setIcon(hero.createDiv({ cls: 'cop-hero-icon' }), 'clipboard-paste');
		const heroText = hero.createDiv({ cls: 'cop-hero-text' });
		heroText.createDiv({ cls: 'cop-hero-title', text: 'CopyObsidianPaste' });
		this.savedEl = hero.createDiv({ cls: 'cop-saved' });
		setIcon(this.savedEl.createSpan(), 'check');
		this.savedEl.createSpan({ text: 'Enregistré' });

		const buttons = this.section(containerEl, 'mouse-pointer-click', 'Boutons de la note', 'Choisis ceux qui s’affichent en haut de chaque note.');
		this.toggleRow(buttons, 'link', 'Copier le lien', this.plugin.settings.showLinkButton, (v) => {
			this.plugin.settings.showLinkButton = v;
		});
		this.toggleRow(buttons, 'copy', 'Copier le texte', this.plugin.settings.showTextButton, (v) => {
			this.plugin.settings.showTextButton = v;
		});
		this.toggleRow(buttons, 'copy-plus', 'Dupliquer la note', this.plugin.settings.showDuplicateButton, (v) => {
			this.plugin.settings.showDuplicateButton = v;
		});
		this.toggleRow(buttons, 'layout-dashboard', 'Ouvrir la base', this.plugin.settings.showBaseButton, (v) => {
			this.plugin.settings.showBaseButton = v;
		});

		const linkGroup = this.section(containerEl, 'link-2', 'Lien copié', 'Ce que contient le presse-papiers quand tu copies le lien.');
		const linkRow = this.row(linkGroup, 'link', 'Format');
		const linkSelect = linkRow.createEl('select', { cls: 'dropdown' });
		const linkOptions: [LinkType, string][] = [
			['obsidian-url', 'URL Obsidian'],
			['vault-path', 'Chemin dans le coffre'],
			['absolute-path', 'Chemin système (ordinateur)'],
		];
		for (const [value, label] of linkOptions) linkSelect.createEl('option', { value, text: label });
		linkSelect.value = this.plugin.settings.linkType;
		linkSelect.addEventListener('change', () => {
			if (!isLinkType(linkSelect.value)) return;
			this.plugin.settings.linkType = linkSelect.value;
			void this.save();
		});

		const basesGroup = this.section(
			containerEl,
			'tags',
			'Bases selon les tags',
			'Le bouton « Ouvrir la base » choisit la base d’après les tags de la note.',
		);
		const openControl = this.row(basesGroup, 'external-link', 'Ouvrir la base…');
		const seg = openControl.createDiv({ cls: 'cop-seg' });
		const segOptions: [boolean, string][] = [
			[true, 'Dans un nouvel onglet'],
			[false, 'Dans l’onglet actuel'],
		];
		for (const [value, label] of segOptions) {
			const b = seg.createEl('button', { text: label });
			b.toggleClass('is-active', this.plugin.settings.baseInNewTab === value);
			b.addEventListener('click', () => {
				this.plugin.settings.baseInNewTab = value;
				seg.querySelectorAll('button').forEach((el) => el.removeClass('is-active'));
				b.addClass('is-active');
				void this.save();
			});
		}
		containerEl.createDiv({ cls: 'cop-subtitle', text: 'Règles (un seul tag suffit)' });
		this.rulesEl = containerEl.createDiv({ cls: 'cop-rules' });
		this.renderRules();
	}

	private async save(refreshHeader = false): Promise<void> {
		if (refreshHeader) this.plugin.refreshHeaderActions();
		await this.plugin.saveSettings();
		this.savedEl?.addClass('is-visible');
		window.clearTimeout(this.savedTimer);
		this.savedTimer = window.setTimeout(() => this.savedEl?.removeClass('is-visible'), 1500);
	}

	private section(parent: HTMLElement, icon: string, title: string, desc: string): HTMLElement {
		const el = parent.createDiv({ cls: 'cop-section' });
		const head = el.createDiv({ cls: 'cop-section-head' });
		setIcon(head.createSpan({ cls: 'cop-section-icon' }), icon);
		head.createSpan({ text: title });
		el.createDiv({ cls: 'cop-section-desc', text: desc });
		return parent.createDiv({ cls: 'cop-group' });
	}

	private row(parent: HTMLElement, icon: string, label: string): HTMLElement {
		const row = parent.createDiv({ cls: 'cop-row' });
		void icon;
		row.createDiv({ cls: 'cop-row-label', text: label });
		return row.createDiv({ cls: 'cop-row-control' });
	}

	private toggleRow(
		parent: HTMLElement,
		icon: string,
		label: string,
		value: boolean,
		onChange: (value: boolean) => void,
	): void {
		const control = this.row(parent, icon, label);
		const toggle = control.createDiv({ cls: 'checkbox-container' });
		if (value) toggle.addClass('is-enabled');
		toggle.createEl('input', { type: 'checkbox' });
		toggle.addEventListener('click', () => {
			const next = !toggle.hasClass('is-enabled');
			toggle.toggleClass('is-enabled', next);
			onChange(next);
			void this.save(true);
		});
	}

	private iconButton(parent: HTMLElement, icon: string, label: string, onClick: () => void, disabled = false): void {
		const btn = parent.createEl('button', { cls: 'cop-icon-btn', attr: { 'aria-label': label, title: label } });
		setIcon(btn, icon);
		if (disabled) btn.disabled = true;
		else btn.addEventListener('click', onClick);
	}

	private renderRules(): void {
		const el = this.rulesEl;
		if (!el) return;
		el.empty();
		const rules = this.plugin.settings.rules;

		const rerender = (focusRuleId: string | null = null): void => {
			this.focusRuleId = focusRuleId;
			void this.save();
			this.renderRules();
		};

		if (rules.length === 0) {
			const empty = el.createDiv({ cls: 'cop-empty' });
			setIcon(empty.createDiv({ cls: 'cop-empty-icon' }), 'layout-dashboard');
			empty.createDiv({ text: 'Aucune règle pour le moment.' });
			empty.createEl('small', { text: 'Ex. : les notes #youtube ouvrent la base Youtube.' });
		}

		const baseFiles = this.app.vault
			.getFiles()
			.filter((f) => f.extension === 'base')
			.sort((a, b) => a.path.localeCompare(b.path));

		rules.forEach((rule, index) => {
			const card = el.createDiv({ cls: 'cop-card' });

			const head = card.createDiv({ cls: 'cop-card-head' });
			head.createSpan({ cls: 'cop-badge', text: String(index + 1) });
			const baseName = rule.basePath ? (rule.basePath.split('/').pop() ?? '').replace(/\.base$/, '') : '';
			head.createSpan({
				cls: 'cop-card-title',
				text: baseName ? (rule.view ? `${baseName} › ${rule.view}` : baseName) : 'Nouvelle règle',
			});
			const actions = head.createDiv({ cls: 'cop-card-actions' });
			this.iconButton(actions, 'arrow-up', 'Monter', () => {
				[rules[index - 1], rules[index]] = [rules[index], rules[index - 1]];
				rerender();
			}, index === 0);
			this.iconButton(actions, 'arrow-down', 'Descendre', () => {
				[rules[index + 1], rules[index]] = [rules[index], rules[index + 1]];
				rerender();
			}, index === rules.length - 1);
			this.iconButton(actions, 'trash-2', 'Supprimer la règle', () => {
				rules.splice(index, 1);
				rerender();
			});

			const tagsRow = card.createDiv({ cls: 'cop-tags' });
			tagsRow.createSpan({ cls: 'cop-field-label', text: 'Tags' });
			for (const tag of rule.tags) {
				const chip = tagsRow.createEl('button', { cls: 'cop-chip', attr: { 'aria-label': `Retirer #${tag}` } });
				chip.createSpan({ text: `#${tag}` });
				setIcon(chip.createSpan({ cls: 'cop-chip-x' }), 'x');
				chip.addEventListener('click', () => {
					rule.tags = rule.tags.filter((t) => t !== tag);
					rerender();
				});
			}
			const addTag = (raw: string): void => {
				const tag = normalizeTag(raw);
				if (!tag || rule.tags.includes(tag)) return;
				rule.tags.push(tag);
				rerender(rule.id);
			};
			const input = tagsRow.createEl('input', {
				type: 'text',
				cls: 'cop-tag-input',
				placeholder: rule.tags.length ? 'Ajouter…' : 'Choisir un tag…',
			});
			new TagSuggest(this.app, input, addTag);
			input.addEventListener('keydown', (e) => {
				if (e.key === 'Enter') addTag(input.value);
			});
			input.addEventListener('blur', () => {
				if (input.value.trim()) addTag(input.value);
			});
			if (this.focusRuleId === rule.id) window.setTimeout(() => input.focus(), 0);

			const pick = card.createDiv({ cls: 'cop-pick' });

			const baseWrap = pick.createDiv({ cls: 'cop-pick-item' });
			baseWrap.createSpan({ cls: 'cop-field-label', text: 'Base' });
			const baseSelect = baseWrap.createEl('select', { cls: 'dropdown' });
			baseSelect.createEl('option', { value: '', text: 'Choisir une base…' });
			for (const f of baseFiles) baseSelect.createEl('option', { value: f.path, text: f.path });
			if (rule.basePath && !baseFiles.some((f) => f.path === rule.basePath)) {
				baseSelect.createEl('option', { value: rule.basePath, text: `${rule.basePath} (introuvable)` });
			}
			baseSelect.value = rule.basePath;

			const viewWrap = pick.createDiv({ cls: 'cop-pick-item' });
			viewWrap.createSpan({ cls: 'cop-field-label', text: 'Vue' });
			const viewSelect = viewWrap.createEl('select', { cls: 'dropdown' });
			viewSelect.createEl('option', { value: '', text: 'Vue par défaut' });
			viewSelect.disabled = !rule.basePath;
			void this.plugin.getBaseViews(rule.basePath).then((views) => {
				for (const v of views) viewSelect.createEl('option', { value: v, text: v });
				if (rule.view && !views.includes(rule.view)) {
					viewSelect.createEl('option', { value: rule.view, text: `${rule.view} (introuvable)` });
				}
				viewSelect.value = rule.view;
			});

			baseSelect.addEventListener('change', () => {
				rule.basePath = baseSelect.value;
				rule.view = '';
				rerender();
			});
			viewSelect.addEventListener('change', () => {
				rule.view = viewSelect.value;
				void this.save();
			});

			const overlaps = new Set<number>();
			const shared: string[] = [];
			rules.forEach((other, j) => {
				if (j === index) return;
				const s = rulesOverlap(rule, other);
				if (s.length) {
					overlaps.add(j + 1);
					shared.push(...s);
				}
			});
			if (overlaps.size) {
				const warn = card.createDiv({ cls: 'cop-warning' });
				setIcon(warn.createSpan(), 'triangle-alert');
				warn.createSpan({
					text: `Partage ${[...new Set(shared)].map((t) => `#${t}`).join(', ')} avec la règle ${[...overlaps].join(', ')} : un choix sera proposé.`,
				});
			}
		});

		const add = el.createEl('button', { cls: 'cop-add mod-cta' });
		setIcon(add.createSpan(), 'plus');
		add.createSpan({ text: 'Ajouter une règle' });
		add.addEventListener('click', () => {
			const rule = newRule();
			rules.push(rule);
			rerender(rule.id);
		});
	}
}
