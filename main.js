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
  linkType: "obsidian-url"
};
function isLinkType(value) {
  return value === "obsidian-url" || value === "vault-path" || value === "absolute-path";
}
var CopyNoteLinkPlugin = class extends import_obsidian.Plugin {
  constructor() {
    super(...arguments);
    this.settings = { ...DEFAULT_SETTINGS };
    this.viewsWithAction = /* @__PURE__ */ new WeakSet();
  }
  async onload() {
    const savedSettings = await this.loadData();
    this.settings = { ...DEFAULT_SETTINGS, ...savedSettings != null ? savedSettings : {} };
    if (!isLinkType(this.settings.linkType)) {
      this.settings.linkType = DEFAULT_SETTINGS.linkType;
    }
    this.addSettingTab(new CopyNoteLinkSettingTab(this.app, this));
    this.addCommand({
      id: "copy-document-link",
      name: "Copier le lien du document actif",
      callback: () => {
        void this.copyActiveFileLink();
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
      if (!(view instanceof import_obsidian.MarkdownView) || this.viewsWithAction.has(view)) continue;
      const action = view.addAction("link", "Copier le lien du document", () => {
        void this.copyFileLink(view.file);
      });
      action.setAttribute("aria-label", "Copier le lien du document");
      this.viewsWithAction.add(view);
      this.register(() => action.remove());
    }
  }
  async copyActiveFileLink() {
    await this.copyFileLink(this.app.workspace.getActiveFile());
  }
  async copyFileLink(file) {
    var _a;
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
    try {
      if (!((_a = navigator.clipboard) == null ? void 0 : _a.writeText)) {
        throw new Error("Le presse-papiers n\u2019est pas disponible.");
      }
      await navigator.clipboard.writeText(link);
      new import_obsidian.Notice("Lien du document copi\xE9.");
    } catch (e) {
      new import_obsidian.Notice("Impossible de copier le lien dans le presse-papiers.");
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
    new import_obsidian.Setting(containerEl).setName("Format du lien").setDesc(
      "Ce format est utilis\xE9 par le bouton dans l\u2019en-t\xEAte et par la commande \xAB Copier le lien du document actif \xBB. Le chemin absolu d\xE9pend du syst\xE8me et peut ne pas \xEAtre disponible sur mobile."
    ).addDropdown(
      (dropdown) => dropdown.addOption("obsidian-url", "URL Obsidian").addOption("vault-path", "Chemin depuis le dossier du coffre").addOption("absolute-path", "Chemin depuis la racine du syst\xE8me").setValue(this.plugin.settings.linkType).onChange(async (value) => {
        if (!isLinkType(value)) return;
        this.plugin.settings.linkType = value;
        await this.plugin.saveData(this.plugin.settings);
      })
    );
  }
};
