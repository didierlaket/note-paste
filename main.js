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
  linkType: "obsidian-url",
  showLinkButton: true,
  showTextButton: true,
  showDuplicateButton: true
};
function isLinkType(value) {
  return value === "obsidian-url" || value === "vault-path" || value === "absolute-path";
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
    if (actions.link || actions.duplicate || actions.text) this.headerActions.set(view, actions);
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
    var _a, _b, _c;
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = leaf.view;
      if (!(view instanceof import_obsidian.MarkdownView)) continue;
      const actions = this.headerActions.get(view);
      (_a = actions == null ? void 0 : actions.link) == null ? void 0 : _a.remove();
      (_b = actions == null ? void 0 : actions.duplicate) == null ? void 0 : _b.remove();
      (_c = actions == null ? void 0 : actions.text) == null ? void 0 : _c.remove();
      this.headerActions.delete(view);
      this.updateHeaderActions(view);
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
var CopyNoteLinkSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Copier le lien du document" });
    containerEl.createEl("h3", { text: "Boutons de l\u2019en-t\xEAte" });
    new import_obsidian.Setting(containerEl).setName("Bouton \xAB Copier le lien \xBB").setDesc("Afficher ou masquer le bouton de copie du lien dans l\u2019en-t\xEAte des notes.").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.showLinkButton).onChange(async (value) => {
        this.plugin.settings.showLinkButton = value;
        this.plugin.refreshHeaderActions();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Bouton \xAB Dupliquer la note \xBB").setDesc("Cr\xE9er une copie dans le m\xEAme dossier, puis ouvrir cette copie.").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.showDuplicateButton).onChange(async (value) => {
        this.plugin.settings.showDuplicateButton = value;
        this.plugin.refreshHeaderActions();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Bouton \xAB Copier le texte \xBB").setDesc("Afficher ou masquer le bouton qui copie tout le texte de la note active.").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.showTextButton).onChange(async (value) => {
        this.plugin.settings.showTextButton = value;
        this.plugin.refreshHeaderActions();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Format du lien").setDesc(
      "Ce format est utilis\xE9 par le bouton dans l\u2019en-t\xEAte et par la commande \xAB Copier le lien du document actif \xBB. Le chemin absolu d\xE9pend du syst\xE8me et peut ne pas \xEAtre disponible sur mobile."
    ).addDropdown(
      (dropdown) => dropdown.addOption("obsidian-url", "URL Obsidian").addOption("vault-path", "Chemin depuis le dossier du coffre").addOption("absolute-path", "Chemin depuis la racine du syst\xE8me").setValue(this.plugin.settings.linkType).onChange(async (value) => {
        if (!isLinkType(value)) return;
        this.plugin.settings.linkType = value;
        await this.plugin.saveSettings();
      })
    );
  }
};
