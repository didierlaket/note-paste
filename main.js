"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// main.ts
var main_exports = {};
__export(main_exports, {
  default: () => CopyNoteLinkPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");
var DEFAULT_SETTINGS = {
  rules: [],
  showBaseButton: true,
  baseInNewTab: true,
  linkType: "obsidian-url",
  showLinkButton: true,
  showTextButton: true,
  showDuplicateButton: true
};
function isLinkType(value) {
  return value === "obsidian-url" || value === "vault-path" || value === "absolute-path";
}
function normalizeTag(tag) {
  return tag.trim().replace(/^#+/, "").toLowerCase();
}
function newRule() {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, tags: [], basePath: "", view: "" };
}
function tagMatches(noteTag, ruleTag) {
  return noteTag === ruleTag || noteTag.startsWith(`${ruleTag}/`);
}
function rulesOverlap(a, b) {
  const shared = [];
  for (const ta of a.tags) {
    for (const tb of b.tags) {
      if (tagMatches(ta, tb) || tagMatches(tb, ta)) shared.push(ta.length <= tb.length ? ta : tb);
    }
  }
  return [...new Set(shared)];
}
function sanitizeRules(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((r) => typeof r === "object" && r !== null).map((r) => ({
    id: typeof r.id === "string" ? r.id : newRule().id,
    tags: Array.isArray(r.tags) ? r.tags.filter((t) => typeof t === "string").map(normalizeTag).filter(Boolean) : [],
    basePath: typeof r.basePath === "string" ? r.basePath : "",
    view: typeof r.view === "string" ? r.view : ""
  }));
}
var CopyNoteLinkPlugin = class extends import_obsidian.Plugin {
  constructor() {
    super(...arguments);
    this.settings = { ...DEFAULT_SETTINGS };
    this.headerActions = /* @__PURE__ */ new WeakMap();
  }
  async onload() {
    const savedSettings = await this.loadData();
    this.settings = { ...DEFAULT_SETTINGS, ...savedSettings != null ? savedSettings : {} };
    if (!isLinkType(this.settings.linkType)) {
      this.settings.linkType = DEFAULT_SETTINGS.linkType;
    }
    if (typeof this.settings.showLinkButton !== "boolean") {
      this.settings.showLinkButton = DEFAULT_SETTINGS.showLinkButton;
    }
    if (typeof this.settings.showTextButton !== "boolean") {
      this.settings.showTextButton = DEFAULT_SETTINGS.showTextButton;
    }
    this.settings.rules = sanitizeRules(this.settings.rules);
    if (typeof this.settings.showBaseButton !== "boolean") {
      this.settings.showBaseButton = DEFAULT_SETTINGS.showBaseButton;
    }
    if (typeof this.settings.baseInNewTab !== "boolean") {
      this.settings.baseInNewTab = DEFAULT_SETTINGS.baseInNewTab;
    }
    if (typeof this.settings.showDuplicateButton !== "boolean") {
      this.settings.showDuplicateButton = DEFAULT_SETTINGS.showDuplicateButton;
    }
    this.addSettingTab(new CopyNoteLinkSettingTab(this.app, this));
    this.addCommand({
      id: "copy-document-link",
      name: "Copier le lien du document actif",
      callback: () => {
        void this.copyActiveFileLink();
      }
    });
    this.addCommand({
      id: "duplicate-active-note",
      name: "Dupliquer la note active",
      callback: () => {
        void this.duplicateActiveNote();
      }
    });
    this.addCommand({
      id: "open-base-for-note-tags",
      name: "Ouvrir la base associ\xE9e aux tags de la note",
      callback: () => {
        void this.openBaseForNote(this.app.workspace.getActiveFile());
      }
    });
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!(file instanceof import_obsidian.TFile) || file.extension !== "md") return;
        menu.addItem(
          (item) => item.setTitle("Ouvrir la base associ\xE9e aux tags").setIcon("layout-dashboard").onClick(() => {
            void this.openBaseForNote(file);
          })
        );
      })
    );
    this.registerEvent(
      this.app.workspace.on("layout-change", () => this.addHeaderActions())
    );
    this.app.workspace.onLayoutReady(() => this.addHeaderActions());
  }
  addHeaderActions() {
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = leaf.view;
      if (view instanceof import_obsidian.MarkdownView) this.updateHeaderActions(view);
    }
  }
  updateHeaderActions(view) {
    var _a;
    const actions = (_a = this.headerActions.get(view)) != null ? _a : {};
    if (this.settings.showLinkButton && !actions.link) {
      actions.link = this.addHeaderAction(view, "link", "Copier le lien du document", () => {
        void this.copyFileLink(view.file);
      });
    } else if (!this.settings.showLinkButton && actions.link) {
      actions.link.remove();
      actions.link = void 0;
    }
    if (this.settings.showBaseButton && !actions.base) {
      actions.base = this.addHeaderAction(view, "layout-dashboard", "Ouvrir la base associ\xE9e aux tags", () => {
        void this.openBaseForNote(view.file);
      });
    } else if (!this.settings.showBaseButton && actions.base) {
      actions.base.remove();
      actions.base = void 0;
    }
    if (this.settings.showDuplicateButton && !actions.duplicate) {
      actions.duplicate = this.addHeaderAction(view, "copy-plus", "Dupliquer la note", () => {
        void this.duplicateNote(view);
      });
    } else if (!this.settings.showDuplicateButton && actions.duplicate) {
      actions.duplicate.remove();
      actions.duplicate = void 0;
    }
    if (this.settings.showTextButton && !actions.text) {
      actions.text = this.addHeaderAction(view, "copy", "Copier tout le texte du document", () => {
        void this.copyFileText(view);
      });
    } else if (!this.settings.showTextButton && actions.text) {
      actions.text.remove();
      actions.text = void 0;
    }
    if (actions.link || actions.duplicate || actions.text || actions.base) this.headerActions.set(view, actions);
    else this.headerActions.delete(view);
  }
  addHeaderAction(view, icon, title, callback) {
    const action = view.addAction(icon, title, callback);
    action.setAttribute("aria-label", title);
    this.register(() => action.remove());
    return action;
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  refreshHeaderActions() {
    var _a, _b, _c, _d;
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = leaf.view;
      if (!(view instanceof import_obsidian.MarkdownView)) continue;
      const actions = this.headerActions.get(view);
      (_a = actions == null ? void 0 : actions.link) == null ? void 0 : _a.remove();
      (_b = actions == null ? void 0 : actions.duplicate) == null ? void 0 : _b.remove();
      (_c = actions == null ? void 0 : actions.text) == null ? void 0 : _c.remove();
      (_d = actions == null ? void 0 : actions.base) == null ? void 0 : _d.remove();
      this.headerActions.delete(view);
      this.updateHeaderActions(view);
    }
  }
  getNoteTags(file) {
    var _a;
    const cache = this.app.metadataCache.getFileCache(file);
    if (!cache) return [];
    return [...new Set(((_a = (0, import_obsidian.getAllTags)(cache)) != null ? _a : []).map(normalizeTag))];
  }
  getMatchingRules(file) {
    const noteTags = this.getNoteTags(file);
    return this.settings.rules.filter(
      (rule) => rule.basePath && rule.tags.some((rt) => noteTags.some((nt) => tagMatches(nt, rt)))
    );
  }
  async openBaseForNote(file) {
    if (!file) {
      new import_obsidian.Notice("Aucune note active.");
      return;
    }
    const matches = this.getMatchingRules(file);
    if (matches.length === 0) {
      new import_obsidian.Notice("Aucune r\xE8gle ne correspond aux tags de cette note.");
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
  async openRule(rule) {
    const base = this.app.vault.getAbstractFileByPath(rule.basePath);
    if (!(base instanceof import_obsidian.TFile)) {
      new import_obsidian.Notice(`Base introuvable : ${rule.basePath}`);
      return;
    }
    const linkText = rule.view ? `${base.path}#${rule.view}` : base.path;
    try {
      await this.app.workspace.openLinkText(linkText, "", this.settings.baseInNewTab);
    } catch (e) {
      new import_obsidian.Notice("Impossible d\u2019ouvrir cette base.");
    }
  }
  async getBaseViews(basePath) {
    var _a;
    const file = this.app.vault.getAbstractFileByPath(basePath);
    if (!(file instanceof import_obsidian.TFile)) return [];
    try {
      const data = (0, import_obsidian.parseYaml)(await this.app.vault.cachedRead(file));
      return ((_a = data == null ? void 0 : data.views) != null ? _a : []).map((v) => typeof (v == null ? void 0 : v.name) === "string" ? v.name : "").filter(Boolean);
    } catch (e) {
      return [];
    }
  }
  async copyActiveFileLink() {
    await this.copyFileLink(this.app.workspace.getActiveFile());
  }
  async duplicateActiveNote() {
    const view = this.app.workspace.getActiveViewOfType(import_obsidian.MarkdownView);
    if (!view) {
      new import_obsidian.Notice("Ouvrez une note Markdown pour la dupliquer.");
      return;
    }
    await this.duplicateNote(view);
  }
  async duplicateNote(view) {
    var _a, _b;
    const sourceFile = view.file;
    if (!sourceFile) {
      new import_obsidian.Notice("Aucune note active \xE0 dupliquer.");
      return;
    }
    const content = view.editor.getValue();
    let duplicateFile = null;
    let copyNumber = 1;
    try {
      while (!duplicateFile) {
        const copyLabel = copyNumber === 1 ? "copie" : `copie ${copyNumber}`;
        const parentPath = (_b = (_a = sourceFile.parent) == null ? void 0 : _a.path) != null ? _b : "";
        const extension = sourceFile.extension ? `.${sourceFile.extension}` : "";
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
    } catch (e) {
      new import_obsidian.Notice("Impossible de cr\xE9er une copie de cette note.");
      return;
    }
    try {
      await view.leaf.openFile(duplicateFile);
      new import_obsidian.Notice(`Note dupliqu\xE9e : ${duplicateFile.basename}`);
    } catch (e) {
      new import_obsidian.Notice(`La copie a \xE9t\xE9 cr\xE9\xE9e, mais n\u2019a pas pu \xEAtre ouverte : ${duplicateFile.basename}`);
    }
  }
  async copyFileLink(file) {
    if (!file) {
      new import_obsidian.Notice("Aucun document actif \xE0 copier.");
      return;
    }
    let link;
    try {
      link = this.createLink(file);
    } catch (error) {
      new import_obsidian.Notice(error instanceof Error ? error.message : "Impossible de cr\xE9er ce lien.");
      return;
    }
    await this.writeToClipboard(link, "Lien du document copi\xE9.");
  }
  async copyFileText(view) {
    if (!view.file) {
      new import_obsidian.Notice("Aucun document actif \xE0 copier.");
      return;
    }
    await this.writeToClipboard(view.editor.getValue(), "Texte complet du document copi\xE9.");
  }
  async writeToClipboard(text, successMessage) {
    var _a;
    try {
      if (!((_a = navigator.clipboard) == null ? void 0 : _a.writeText)) {
        throw new Error("Le presse-papiers n\u2019est pas disponible.");
      }
      await navigator.clipboard.writeText(text);
      new import_obsidian.Notice(successMessage);
    } catch (e) {
      new import_obsidian.Notice("Impossible de copier dans le presse-papiers.");
    }
  }
  createLink(file) {
    switch (this.settings.linkType) {
      case "obsidian-url":
        return `obsidian://open?vault=${encodeURIComponent(this.app.vault.getName())}&file=${encodeURIComponent(file.path)}`;
      case "vault-path":
        return file.path;
      case "absolute-path": {
        const adapter = this.app.vault.adapter;
        if (typeof adapter.getFullPath !== "function") {
          throw new Error("Le chemin absolu n\u2019est pas disponible sur cet appareil.");
        }
        return adapter.getFullPath(file.path);
      }
    }
  }
};
var RulePickerModal = class extends import_obsidian.SuggestModal {
  constructor(app, rules, onChoose) {
    super(app);
    this.rules = rules;
    this.onChoose = onChoose;
    this.setPlaceholder("Plusieurs r\xE8gles correspondent : choisissez une base");
  }
  getSuggestions(query) {
    const q = query.toLowerCase();
    return this.rules.filter((r) => `${r.basePath} ${r.view} ${r.tags.join(" ")}`.toLowerCase().includes(q));
  }
  renderSuggestion(rule, el) {
    var _a, _b;
    const name = (_b = (_a = rule.basePath.split("/").pop()) == null ? void 0 : _a.replace(/\.base$/, "")) != null ? _b : rule.basePath;
    el.createDiv({ text: rule.view ? `${name} \u203A ${rule.view}` : name });
    el.createEl("small", { text: rule.tags.map((t) => `#${t}`).join(", ") });
  }
  onChooseSuggestion(rule) {
    this.onChoose(rule);
  }
};
var TagSuggest = class extends import_obsidian.AbstractInputSuggest {
  constructor(app, inputEl, onPick) {
    super(app, inputEl);
    this.inputEl = inputEl;
    this.onPick = onPick;
  }
  getSuggestions(query) {
    var _a, _b, _c;
    const q = normalizeTag(query);
    return Object.keys((_c = (_b = (_a = this.app.metadataCache).getTags) == null ? void 0 : _b.call(_a)) != null ? _c : {}).map(normalizeTag).filter((t) => t.includes(q)).sort().slice(0, 50);
  }
  renderSuggestion(tag, el) {
    el.setText(`#${tag}`);
  }
  selectSuggestion(tag) {
    this.inputEl.value = "";
    this.onPick(tag);
    this.close();
  }
};
var CopyNoteLinkSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.savedEl = null;
    this.rulesEl = null;
    this.focusRuleId = null;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass("cop-settings");
    const hero = containerEl.createDiv({ cls: "cop-hero" });
    (0, import_obsidian.setIcon)(hero.createDiv({ cls: "cop-hero-icon" }), "clipboard-paste");
    const heroText = hero.createDiv({ cls: "cop-hero-text" });
    heroText.createDiv({ cls: "cop-hero-title", text: "CopyObsidianPaste" });
    this.savedEl = hero.createDiv({ cls: "cop-saved" });
    (0, import_obsidian.setIcon)(this.savedEl.createSpan(), "check");
    this.savedEl.createSpan({ text: "Enregistr\xE9" });
    const buttons = this.section(containerEl, "mouse-pointer-click", "Boutons de la note", "Choisis ceux qui s\u2019affichent en haut de chaque note.");
    this.toggleRow(buttons, "link", "Copier le lien", this.plugin.settings.showLinkButton, (v) => {
      this.plugin.settings.showLinkButton = v;
    });
    this.toggleRow(buttons, "copy", "Copier le texte", this.plugin.settings.showTextButton, (v) => {
      this.plugin.settings.showTextButton = v;
    });
    this.toggleRow(buttons, "copy-plus", "Dupliquer la note", this.plugin.settings.showDuplicateButton, (v) => {
      this.plugin.settings.showDuplicateButton = v;
    });
    this.toggleRow(buttons, "layout-dashboard", "Ouvrir la base", this.plugin.settings.showBaseButton, (v) => {
      this.plugin.settings.showBaseButton = v;
    });
    const linkGroup = this.section(containerEl, "link-2", "Lien copi\xE9", "Ce que contient le presse-papiers quand tu copies le lien.");
    const linkRow = this.row(linkGroup, "link", "Format");
    const linkSelect = linkRow.createEl("select", { cls: "dropdown" });
    const linkOptions = [
      ["obsidian-url", "URL Obsidian"],
      ["vault-path", "Chemin dans le coffre"],
      ["absolute-path", "Chemin syst\xE8me (ordinateur)"]
    ];
    for (const [value, label] of linkOptions) linkSelect.createEl("option", { value, text: label });
    linkSelect.value = this.plugin.settings.linkType;
    linkSelect.addEventListener("change", () => {
      if (!isLinkType(linkSelect.value)) return;
      this.plugin.settings.linkType = linkSelect.value;
      void this.save();
    });
    const basesGroup = this.section(
      containerEl,
      "tags",
      "Bases selon les tags",
      "Le bouton \xAB Ouvrir la base \xBB choisit la base d\u2019apr\xE8s les tags de la note."
    );
    const openControl = this.row(basesGroup, "external-link", "Ouvrir la base\u2026");
    const seg = openControl.createDiv({ cls: "cop-seg" });
    const segOptions = [
      [true, "Dans un nouvel onglet"],
      [false, "Dans l\u2019onglet actuel"]
    ];
    for (const [value, label] of segOptions) {
      const b = seg.createEl("button", { text: label });
      b.toggleClass("is-active", this.plugin.settings.baseInNewTab === value);
      b.addEventListener("click", () => {
        this.plugin.settings.baseInNewTab = value;
        seg.querySelectorAll("button").forEach((el) => el.removeClass("is-active"));
        b.addClass("is-active");
        void this.save();
      });
    }
    containerEl.createDiv({ cls: "cop-subtitle", text: "R\xE8gles (un seul tag suffit)" });
    this.rulesEl = containerEl.createDiv({ cls: "cop-rules" });
    this.renderRules();
  }
  async save(refreshHeader = false) {
    var _a;
    if (refreshHeader) this.plugin.refreshHeaderActions();
    await this.plugin.saveSettings();
    (_a = this.savedEl) == null ? void 0 : _a.addClass("is-visible");
    window.clearTimeout(this.savedTimer);
    this.savedTimer = window.setTimeout(() => {
      var _a2;
      return (_a2 = this.savedEl) == null ? void 0 : _a2.removeClass("is-visible");
    }, 1500);
  }
  section(parent, icon, title, desc) {
    const el = parent.createDiv({ cls: "cop-section" });
    const head = el.createDiv({ cls: "cop-section-head" });
    (0, import_obsidian.setIcon)(head.createSpan({ cls: "cop-section-icon" }), icon);
    head.createSpan({ text: title });
    el.createDiv({ cls: "cop-section-desc", text: desc });
    return parent.createDiv({ cls: "cop-group" });
  }
  row(parent, icon, label) {
    const row = parent.createDiv({ cls: "cop-row" });
    void icon;
    row.createDiv({ cls: "cop-row-label", text: label });
    return row.createDiv({ cls: "cop-row-control" });
  }
  toggleRow(parent, icon, label, value, onChange) {
    const control = this.row(parent, icon, label);
    const toggle = control.createDiv({ cls: "checkbox-container" });
    if (value) toggle.addClass("is-enabled");
    toggle.createEl("input", { type: "checkbox" });
    toggle.addEventListener("click", () => {
      const next = !toggle.hasClass("is-enabled");
      toggle.toggleClass("is-enabled", next);
      onChange(next);
      void this.save(true);
    });
  }
  iconButton(parent, icon, label, onClick, disabled = false) {
    const btn = parent.createEl("button", { cls: "cop-icon-btn", attr: { "aria-label": label, title: label } });
    (0, import_obsidian.setIcon)(btn, icon);
    if (disabled) btn.disabled = true;
    else btn.addEventListener("click", onClick);
  }
  renderRules() {
    const el = this.rulesEl;
    if (!el) return;
    el.empty();
    const rules = this.plugin.settings.rules;
    const rerender = (focusRuleId = null) => {
      this.focusRuleId = focusRuleId;
      void this.save();
      this.renderRules();
    };
    if (rules.length === 0) {
      const empty = el.createDiv({ cls: "cop-empty" });
      (0, import_obsidian.setIcon)(empty.createDiv({ cls: "cop-empty-icon" }), "layout-dashboard");
      empty.createDiv({ text: "Aucune r\xE8gle pour le moment." });
      empty.createEl("small", { text: "Ex. : les notes #youtube ouvrent la base Youtube." });
    }
    const baseFiles = this.app.vault.getFiles().filter((f) => f.extension === "base").sort((a, b) => a.path.localeCompare(b.path));
    rules.forEach((rule, index) => {
      var _a;
      const card = el.createDiv({ cls: "cop-card" });
      const head = card.createDiv({ cls: "cop-card-head" });
      head.createSpan({ cls: "cop-badge", text: String(index + 1) });
      const baseName = rule.basePath ? ((_a = rule.basePath.split("/").pop()) != null ? _a : "").replace(/\.base$/, "") : "";
      head.createSpan({
        cls: "cop-card-title",
        text: baseName ? rule.view ? `${baseName} \u203A ${rule.view}` : baseName : "Nouvelle r\xE8gle"
      });
      const actions = head.createDiv({ cls: "cop-card-actions" });
      this.iconButton(actions, "arrow-up", "Monter", () => {
        [rules[index - 1], rules[index]] = [rules[index], rules[index - 1]];
        rerender();
      }, index === 0);
      this.iconButton(actions, "arrow-down", "Descendre", () => {
        [rules[index + 1], rules[index]] = [rules[index], rules[index + 1]];
        rerender();
      }, index === rules.length - 1);
      this.iconButton(actions, "trash-2", "Supprimer la r\xE8gle", () => {
        rules.splice(index, 1);
        rerender();
      });
      const tagsRow = card.createDiv({ cls: "cop-tags" });
      tagsRow.createSpan({ cls: "cop-field-label", text: "Tags" });
      for (const tag of rule.tags) {
        const chip = tagsRow.createEl("button", { cls: "cop-chip", attr: { "aria-label": `Retirer #${tag}` } });
        chip.createSpan({ text: `#${tag}` });
        (0, import_obsidian.setIcon)(chip.createSpan({ cls: "cop-chip-x" }), "x");
        chip.addEventListener("click", () => {
          rule.tags = rule.tags.filter((t) => t !== tag);
          rerender();
        });
      }
      const addTag = (raw) => {
        const tag = normalizeTag(raw);
        if (!tag || rule.tags.includes(tag)) return;
        rule.tags.push(tag);
        rerender(rule.id);
      };
      const input = tagsRow.createEl("input", {
        type: "text",
        cls: "cop-tag-input",
        placeholder: rule.tags.length ? "Ajouter\u2026" : "Choisir un tag\u2026"
      });
      new TagSuggest(this.app, input, addTag);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") addTag(input.value);
      });
      input.addEventListener("blur", () => {
        if (input.value.trim()) addTag(input.value);
      });
      if (this.focusRuleId === rule.id) window.setTimeout(() => input.focus(), 0);
      const pick = card.createDiv({ cls: "cop-pick" });
      const baseWrap = pick.createDiv({ cls: "cop-pick-item" });
      baseWrap.createSpan({ cls: "cop-field-label", text: "Base" });
      const baseSelect = baseWrap.createEl("select", { cls: "dropdown" });
      baseSelect.createEl("option", { value: "", text: "Choisir une base\u2026" });
      for (const f of baseFiles) baseSelect.createEl("option", { value: f.path, text: f.path });
      if (rule.basePath && !baseFiles.some((f) => f.path === rule.basePath)) {
        baseSelect.createEl("option", { value: rule.basePath, text: `${rule.basePath} (introuvable)` });
      }
      baseSelect.value = rule.basePath;
      const viewWrap = pick.createDiv({ cls: "cop-pick-item" });
      viewWrap.createSpan({ cls: "cop-field-label", text: "Vue" });
      const viewSelect = viewWrap.createEl("select", { cls: "dropdown" });
      viewSelect.createEl("option", { value: "", text: "Vue par d\xE9faut" });
      viewSelect.disabled = !rule.basePath;
      void this.plugin.getBaseViews(rule.basePath).then((views) => {
        for (const v of views) viewSelect.createEl("option", { value: v, text: v });
        if (rule.view && !views.includes(rule.view)) {
          viewSelect.createEl("option", { value: rule.view, text: `${rule.view} (introuvable)` });
        }
        viewSelect.value = rule.view;
      });
      baseSelect.addEventListener("change", () => {
        rule.basePath = baseSelect.value;
        rule.view = "";
        rerender();
      });
      viewSelect.addEventListener("change", () => {
        rule.view = viewSelect.value;
        void this.save();
      });
      const overlaps = /* @__PURE__ */ new Set();
      const shared = [];
      rules.forEach((other, j) => {
        if (j === index) return;
        const s = rulesOverlap(rule, other);
        if (s.length) {
          overlaps.add(j + 1);
          shared.push(...s);
        }
      });
      if (overlaps.size) {
        const warn = card.createDiv({ cls: "cop-warning" });
        (0, import_obsidian.setIcon)(warn.createSpan(), "triangle-alert");
        warn.createSpan({
          text: `Partage ${[...new Set(shared)].map((t) => `#${t}`).join(", ")} avec la r\xE8gle ${[...overlaps].join(", ")} : un choix sera propos\xE9.`
        });
      }
    });
    const add = el.createEl("button", { cls: "cop-add mod-cta" });
    (0, import_obsidian.setIcon)(add.createSpan(), "plus");
    add.createSpan({ text: "Ajouter une r\xE8gle" });
    add.addEventListener("click", () => {
      const rule = newRule();
      rules.push(rule);
      rerender(rule.id);
    });
  }
};
