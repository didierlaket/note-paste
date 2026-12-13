import {
	AbstractInputSuggest,
	App,
	MarkdownView,
	Notice,
	Plugin,
	PluginSettingTab,
	SuggestModal,
	TFile,
	getAllTags,
	parseYaml,
	setIcon,
} from 'obsidian';

type LinkType = 'obsidian-url' | 'vault-path' | 'absolute-path';

type MatchMode = 'all' | 'any';

interface PropCriterion {
	key: string;
	values: string[]; // vide = la propriété est présente, quelle que soit sa valeur
}

interface BaseRule {
	id: string;
	tags: string[]; // un seul tag suffit (OU), sans le #
	props: PropCriterion[];
	match: MatchMode; // entre les critères ; dans un critère, une seule valeur suffit
	basePath: string;
	view: string; // '' = vue par défaut
}

interface PluginSettings {
	rules: BaseRule[];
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

function newRule(): BaseRule {
	return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, tags: [], props: [], match: 'all', basePath: '', view: '' };
}

function tagMatches(noteTag: string, ruleTag: string): boolean {
	return noteTag === ruleTag || noteTag.startsWith(`${ruleTag}/`);
}

function normalizeValue(value: string): string {
	// « [[Page|alias]] » et « Page » désignent la même valeur.
	return value.trim().replace(/^\[\[([^\]|]+)(?:\|[^\]]*)?\]\]$/, '$1').toLowerCase();
}

function toValues(raw: unknown): string[] {
	if (Array.isArray(raw)) return raw.flatMap(toValues);
	if (typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean') {
		const value = normalizeValue(String(raw));
		return value ? [value] : [];
	}
	return [];
}

function findKey(frontmatter: Record<string, unknown>, key: string): string | undefined {
	return Object.keys(frontmatter).find((k) => k.toLowerCase() === key.toLowerCase());
}

function ruleMatches(rule: BaseRule, noteTags: string[], frontmatter: Record<string, unknown>): boolean {
	const checks: boolean[] = [];
	if (rule.tags.length) {
		checks.push(rule.tags.some((rt) => noteTags.some((nt) => tagMatches(nt, rt))));
	}
	for (const criterion of rule.props) {
		const key = findKey(frontmatter, criterion.key);
		const noteValues = key === undefined ? [] : toValues(frontmatter[key]);
		checks.push(
			key !== undefined &&
				(criterion.values.length === 0 || criterion.values.some((v) => noteValues.includes(normalizeValue(v)))),
		);
	}
	if (checks.length === 0) return false;
	return rule.match === 'all' ? checks.every(Boolean) : checks.some(Boolean);
}

function rulesOverlap(a: BaseRule, b: BaseRule): string[] {
	const shared: string[] = [];
	for (const ta of a.tags) {
		for (const tb of b.tags) {
			if (tagMatches(ta, tb) || tagMatches(tb, ta)) shared.push(`#${ta.length <= tb.length ? ta : tb}`);
		}
	}
	for (const pa of a.props) {
		const pb = b.props.find((p) => p.key.toLowerCase() === pa.key.toLowerCase());
		if (!pb) continue;
		const other = pb.values.map(normalizeValue);
		const common = pa.values.filter((v) => other.includes(normalizeValue(v)));
		if (pa.values.length === 0 || other.length === 0) shared.push(pa.key);
		else if (common.length) shared.push(...common.map((v) => `${pa.key} : ${v}`));
		// Deux règles strictes qui exigent des valeurs différentes ne se marchent pas dessus.
		else if (a.match === 'all' && b.match === 'all') return [];
	}
	return [...new Set(shared)];
}

function describeCriteria(rule: BaseRule): string {
	const parts: string[] = [];
	if (rule.tags.length) parts.push(rule.tags.map((t) => `#${t}`).join(' ou '));
	for (const p of rule.props) parts.push(p.values.length ? `${p.key} : ${p.values.join(' ou ')}` : p.key);
	return parts.join(rule.match === 'all' ? ' et ' : ' ou ');
}

function sanitizeRules(value: unknown): BaseRule[] {
	if (!Array.isArray(value)) return [];
	return value
		.filter((r): r is Partial<BaseRule> => typeof r === 'object' && r !== null)
		.map((r) => ({
			id: typeof r.id === 'string' ? r.id : newRule().id,
			tags: Array.isArray(r.tags)
				? r.tags.filter((t): t is string => typeof t === 'string').map(normalizeTag).filter(Boolean)
				: [],
			props: Array.isArray(r.props)
				? (r.props as unknown[])
						.filter(
							(p): p is PropCriterion =>
								typeof p === 'object' &&
								p !== null &&
								typeof (p as PropCriterion).key === 'string' &&
								Array.isArray((p as PropCriterion).values),
						)
						.map((p) => ({ key: p.key, values: p.values.filter((v) => typeof v === 'string') }))
				: [],
			match: r.match === 'any' ? ('any' as const) : ('all' as const),
			basePath: typeof r.basePath === 'string' ? r.basePath : '',
			view: typeof r.view === 'string' ? r.view : '',
		}));
}

export default class NotePastePlugin extends Plugin {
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

		this.addSettingTab(new NotePasteSettingTab(this.app, this));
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
			name: 'Ouvrir la base associée à la note',
			callback: () => {
				void this.openBaseForNote(this.app.workspace.getActiveFile());
			},
		});
		this.registerEvent(
			this.app.workspace.on('file-menu', (menu, file) => {
				if (!(file instanceof TFile) || file.extension !== 'md') return;
				menu.addItem((item) =>
					item
						.setTitle('Ouvrir la base associée à la note')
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
			actions.base = this.addHeaderAction(view, 'layout-dashboard', 'Ouvrir la base associée à la note', () => {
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

	getMatchingRules(file: TFile): BaseRule[] {
		const noteTags = this.getNoteTags(file);
		const frontmatter: Record<string, unknown> = this.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
		return this.settings.rules.filter((rule) => rule.basePath && ruleMatches(rule, noteTags, frontmatter));
	}

	private async openBaseForNote(file: TFile | null): Promise<void> {
		if (!file) {
			new Notice('Aucune note active.');
			return;
		}

		const matches = this.getMatchingRules(file);
		if (matches.length === 0) {
			new Notice('Aucune règle ne correspond à cette note.');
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

	async openRule(rule: BaseRule): Promise<void> {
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

class RulePickerModal extends SuggestModal<BaseRule> {
	constructor(
		app: App,
		private readonly rules: BaseRule[],
		private readonly onChoose: (rule: BaseRule) => void,
	) {
		super(app);
		this.setPlaceholder('Plusieurs règles correspondent : choisissez une base');
	}

	getSuggestions(query: string): BaseRule[] {
		const q = query.toLowerCase();
		return this.rules.filter((r) => `${r.basePath} ${r.view} ${describeCriteria(r)}`.toLowerCase().includes(q));
	}

	renderSuggestion(rule: BaseRule, el: HTMLElement): void {
		const name = rule.basePath.split('/').pop()?.replace(/\.base$/, '') ?? rule.basePath;
		el.createDiv({ text: rule.view ? `${name} › ${rule.view}` : name });
		el.createEl('small', { text: describeCriteria(rule) });
	}

	onChooseSuggestion(rule: BaseRule): void {
		this.onChoose(rule);
	}
}

class ListSuggest extends AbstractInputSuggest<string> {
	constructor(
		app: App,
		private readonly inputEl: HTMLInputElement,
		private readonly getItems: () => string[],
		private readonly onPick: (value: string) => void,
		private readonly prefix = '',
	) {
		super(app, inputEl);
	}

	getSuggestions(query: string): string[] {
		const q = query.trim().replace(/^#+/, '').toLowerCase();
		return this.getItems()
			.filter((item) => item.toLowerCase().includes(q))
			.sort((a, b) => a.localeCompare(b))
			.slice(0, 50);
	}

	renderSuggestion(value: string, el: HTMLElement): void {
		el.setText(`${this.prefix}${value}`);
	}

	selectSuggestion(value: string): void {
		this.inputEl.value = '';
		this.onPick(value);
		this.close();
	}
}

class NotePasteSettingTab extends PluginSettingTab {
	private savedEl: HTMLElement | null = null;
	private savedTimer: number | undefined;
	private rulesEl: HTMLElement | null = null;
	private focusId: string | null = null;

	constructor(app: App, private readonly plugin: NotePastePlugin) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		containerEl.addClass('np-settings');

		const hero = containerEl.createDiv({ cls: 'np-hero' });
		setIcon(hero.createDiv({ cls: 'np-hero-icon' }), 'clipboard-paste');
		const heroText = hero.createDiv({ cls: 'np-hero-text' });
		heroText.createDiv({ cls: 'np-hero-title', text: 'NotePaste' });
		this.savedEl = hero.createDiv({ cls: 'np-saved' });
		setIcon(this.savedEl.createSpan(), 'check');
		this.savedEl.createSpan({ text: 'Enregistré' });

		const buttons = this.section(containerEl, 'mouse-pointer-click', 'Boutons de la note', 'Choisis ceux qui s’affichent en haut de chaque note (menu « ⋯ » sur mobile).');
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

		const linkGroup = this.section(containerEl, 'link-2', 'Lien copié', 'La référence copiée, à coller par exemple dans ton assistant IA.');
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
			'Bases selon les métadonnées',
			'Chaque règle dit : si la note a ces tags ou propriétés, ouvre cette base.',
		);
		const openControl = this.row(basesGroup, 'external-link', 'Ouvrir la base…');
		this.segmented<boolean>(
			openControl,
			[
				[true, 'Dans un nouvel onglet'],
				[false, 'Dans l’onglet actuel'],
			],
			this.plugin.settings.baseInNewTab,
			(value) => {
				this.plugin.settings.baseInNewTab = value;
				void this.save();
			},
		);
		containerEl.createDiv({ cls: 'np-subtitle', text: 'Règles' });
		containerEl.createDiv({
			cls: 'np-section-desc np-help',
			text: 'Dans un même champ, une seule valeur suffit. Si plusieurs règles correspondent, tu choisis dans une liste.',
		});
		this.rulesEl = containerEl.createDiv({ cls: 'np-rules' });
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
		const el = parent.createDiv({ cls: 'np-section' });
		const head = el.createDiv({ cls: 'np-section-head' });
		setIcon(head.createSpan({ cls: 'np-section-icon' }), icon);
		head.createSpan({ text: title });
		el.createDiv({ cls: 'np-section-desc', text: desc });
		return parent.createDiv({ cls: 'np-group' });
	}

	private row(parent: HTMLElement, icon: string, label: string): HTMLElement {
		const row = parent.createDiv({ cls: 'np-row' });
		void icon;
		row.createDiv({ cls: 'np-row-label', text: label });
		return row.createDiv({ cls: 'np-row-control' });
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

	private segmented<T>(parent: HTMLElement, options: [T, string][], current: T, onPick: (value: T) => void): void {
		const seg = parent.createDiv({ cls: 'np-seg' });
		for (const [value, label] of options) {
			const button = seg.createEl('button', { text: label });
			button.toggleClass('is-active', value === current);
			button.addEventListener('click', () => {
				seg.querySelectorAll('button').forEach((el) => el.removeClass('is-active'));
				button.addClass('is-active');
				onPick(value);
			});
		}
	}

	private iconButton(parent: HTMLElement, icon: string, label: string, onClick: () => void, disabled = false): void {
		const btn = parent.createEl('button', { cls: 'np-icon-btn', attr: { 'aria-label': label, title: label } });
		setIcon(btn, icon);
		if (disabled) btn.disabled = true;
		else btn.addEventListener('click', onClick);
	}

	private renderRules(): void {
		const el = this.rulesEl;
		if (!el) return;
		el.empty();
		const rules = this.plugin.settings.rules;

		const rerender = (focusId: string | null = null): void => {
			this.focusId = focusId;
			void this.save();
			this.renderRules();
		};

		if (rules.length === 0) {
			const empty = el.createDiv({ cls: 'np-empty' });
			setIcon(empty.createDiv({ cls: 'np-empty-icon' }), 'layout-dashboard');
			empty.createDiv({ text: 'Aucune règle pour le moment.' });
			empty.createEl('small', { text: 'Ex. : #youtube et platform : shorts ouvrent la base Youtube.' });
		}

		const baseFiles = this.app.vault
			.getFiles()
			.filter((f) => f.extension === 'base')
			.sort((a, b) => a.path.localeCompare(b.path));

		rules.forEach((rule, index) => {
			const card = el.createDiv({ cls: 'np-card' });

			const head = card.createDiv({ cls: 'np-card-head' });
			head.createSpan({ cls: 'np-badge', text: String(index + 1) });
			const baseName = rule.basePath ? (rule.basePath.split('/').pop() ?? '').replace(/\.base$/, '') : '';
			head.createSpan({
				cls: 'np-card-title',
				text: baseName ? (rule.view ? `${baseName} › ${rule.view}` : baseName) : 'Nouvelle règle',
			});
			const actions = head.createDiv({ cls: 'np-card-actions' });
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

			// Une ligne de critère : libellé, pastilles des valeurs, champ avec suggestions.
			const criterionRow = (
				label: string,
				values: string[],
				prefix: string,
				focusId: string,
				getItems: () => string[],
				add: (raw: string) => void,
				remove: (value: string) => void,
				placeholder: string,
			): HTMLElement => {
				const row = card.createDiv({ cls: 'np-tags' });
				row.createSpan({ cls: 'np-field-label', text: label });
				for (const value of values) {
					const chip = row.createEl('button', { cls: 'np-chip', attr: { 'aria-label': `Retirer ${value}` } });
					chip.createSpan({ text: `${prefix}${value}` });
					setIcon(chip.createSpan({ cls: 'np-chip-x' }), 'x');
					chip.addEventListener('click', () => {
						remove(value);
						rerender();
					});
				}
				const input = row.createEl('input', { type: 'text', cls: 'np-tag-input', placeholder });
				new ListSuggest(this.app, input, () => getItems().filter((i) => !values.includes(i)), add, prefix);
				input.addEventListener('keydown', (e) => {
					if (e.key === 'Enter') add(input.value);
				});
				input.addEventListener('blur', () => {
					if (input.value.trim()) add(input.value);
				});
				if (this.focusId === focusId) window.setTimeout(() => input.focus(), 0);
				return row;
			};

			criterionRow(
				'Tags',
				rule.tags,
				'#',
				`${rule.id}:tags`,
				() => this.allTags(),
				(raw) => {
					const tag = normalizeTag(raw);
					if (!tag || rule.tags.includes(tag)) return;
					rule.tags.push(tag);
					rerender(`${rule.id}:tags`);
				},
				(tag) => {
					rule.tags = rule.tags.filter((t) => t !== tag);
				},
				rule.tags.length ? 'Ajouter…' : 'Choisir un tag…',
			);

			rule.props.forEach((criterion, p) => {
				const focusId = `${rule.id}:prop:${criterion.key}`;
				const row = criterionRow(
					criterion.key,
					criterion.values,
					'',
					focusId,
					() => this.propertyValues(criterion.key),
					(raw) => {
						const value = raw.trim();
						if (!value || criterion.values.some((v) => normalizeValue(v) === normalizeValue(value))) return;
						criterion.values.push(value);
						rerender(focusId);
					},
					(value) => {
						criterion.values = criterion.values.filter((v) => v !== value);
					},
					criterion.values.length ? 'Ajouter…' : 'Toute valeur, ou choisir…',
				);
				this.iconButton(row, 'x', `Supprimer le critère ${criterion.key}`, () => {
					rule.props.splice(p, 1);
					rerender();
				});
			});

			const newProp = card.createDiv({ cls: 'np-tags' });
			newProp.createSpan({ cls: 'np-field-label', text: '+' });
			const keyInput = newProp.createEl('input', {
				type: 'text',
				cls: 'np-tag-input',
				placeholder: 'Ajouter une métadonnée (ex. platform)…',
			});
			const addKey = (raw: string): void => {
				const key = raw.trim();
				if (!key) return;
				if (/^tags?$/i.test(key)) {
					this.focusId = `${rule.id}:tags`;
					this.renderRules();
					return;
				}
				const existing = rule.props.find((c) => c.key.toLowerCase() === key.toLowerCase());
				if (!existing) rule.props.push({ key, values: [] });
				rerender(`${rule.id}:prop:${existing?.key ?? key}`);
			};
			new ListSuggest(
				this.app,
				keyInput,
				() => this.propertyKeys().filter((k) => !rule.props.some((c) => c.key === k)),
				addKey,
			);
			keyInput.addEventListener('keydown', (e) => {
				if (e.key === 'Enter') addKey(keyInput.value);
			});

			if (rule.props.length + (rule.tags.length ? 1 : 0) > 1) {
				const matchRow = card.createDiv({ cls: 'np-match' });
				matchRow.createSpan({ cls: 'np-field-label', text: 'La note doit remplir' });
				this.segmented<MatchMode>(
					matchRow,
					[
						['all', 'Tous les critères'],
						['any', 'Au moins un'],
					],
					rule.match,
					(value) => {
						rule.match = value;
						rerender();
					},
				);
			}

			const pick = card.createDiv({ cls: 'np-pick' });

			const baseWrap = pick.createDiv({ cls: 'np-pick-item' });
			baseWrap.createSpan({ cls: 'np-field-label', text: 'Base' });
			const baseSelect = baseWrap.createEl('select', { cls: 'dropdown' });
			baseSelect.createEl('option', { value: '', text: 'Choisir une base…' });
			for (const f of baseFiles) baseSelect.createEl('option', { value: f.path, text: f.path });
			if (rule.basePath && !baseFiles.some((f) => f.path === rule.basePath)) {
				baseSelect.createEl('option', { value: rule.basePath, text: `${rule.basePath} (introuvable)` });
			}
			baseSelect.value = rule.basePath;

			const viewWrap = pick.createDiv({ cls: 'np-pick-item' });
			viewWrap.createSpan({ cls: 'np-field-label', text: 'Vue' });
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
				const warn = card.createDiv({ cls: 'np-warning' });
				setIcon(warn.createSpan(), 'triangle-alert');
				warn.createSpan({
					text: `Partage ${[...new Set(shared)].join(', ')} avec la règle ${[...overlaps].join(', ')} : un choix sera proposé.`,
				});
			}
		});

		const add = el.createEl('button', { cls: 'np-add mod-cta' });
		setIcon(add.createSpan(), 'plus');
		add.createSpan({ text: 'Ajouter une règle' });
		add.addEventListener('click', () => {
			const rule = newRule();
			rules.push(rule);
			rerender(`${rule.id}:tags`);
		});
	}

	private allTags(): string[] {
		const cache = this.app.metadataCache as unknown as { getTags?: () => Record<string, number> };
		return [...new Set(Object.keys(cache.getTags?.() ?? {}).map(normalizeTag))];
	}

	private frontmatters(): Record<string, unknown>[] {
		return this.app.vault
			.getMarkdownFiles()
			.map((f) => this.app.metadataCache.getFileCache(f)?.frontmatter)
			.filter((fm) => fm !== undefined);
	}

	private propertyKeys(): string[] {
		const keys = new Map<string, string>();
		for (const fm of this.frontmatters()) {
			for (const key of Object.keys(fm)) {
				if (!/^(tags?|position)$/i.test(key)) keys.set(key.toLowerCase(), key);
			}
		}
		return [...keys.values()];
	}

	private propertyValues(property: string): string[] {
		const values = new Map<string, string>();
		for (const fm of this.frontmatters()) {
			const key = findKey(fm, property);
			if (key === undefined) continue;
			for (const raw of [fm[key]].flat()) {
				if (typeof raw !== 'string' && typeof raw !== 'number' && typeof raw !== 'boolean') continue;
				const text = String(raw).trim();
				if (text) values.set(normalizeValue(text), text);
			}
		}
		return [...values.values()];
	}
}
