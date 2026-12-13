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
  default: () => NotePastePlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian2 = require("obsidian");

// i18n.ts
var import_obsidian = require("obsidian");
var en = {
  or: " or ",
  and: " and ",
  cmdCopyLink: "Copy link to active note",
  cmdDuplicate: "Duplicate active note",
  openNoteBase: "Open the Base for this note",
  copyLinkAction: "Copy note link",
  duplicateNote: "Duplicate note",
  copyTextAction: "Copy the whole note text",
  noActiveNote: "No active note.",
  noRuleMatches: "No rule matches this note.",
  baseNotFound: "Base not found: {path}",
  cannotOpenBase: "Could not open this Base.",
  openMarkdownToDuplicate: "Open a Markdown note to duplicate it.",
  nothingToDuplicate: "No active note to duplicate.",
  copyLabel: "copy",
  duplicateFailed: "Could not create a copy of this note.",
  duplicated: "Note duplicated: {name}",
  duplicatedNotOpened: "The copy was created but could not be opened: {name}",
  nothingToCopy: "No active note to copy.",
  cannotCreateLink: "Could not create this link.",
  linkCopied: "Note link copied.",
  textCopied: "Full note text copied.",
  clipboardUnavailable: "The clipboard is not available.",
  clipboardFailed: "Could not copy to the clipboard.",
  noSystemPath: "The system path is not available on this device.",
  pickerPlaceholder: "Several rules match: choose a Base",
  saved: "Saved",
  buttonsTitle: "Note buttons",
  buttonsDesc: 'Choose which ones appear at the top of each note ("\u22EF" menu on mobile).',
  copyLink: "Copy link",
  copyText: "Copy text",
  openBase: "Open Base",
  linkTitle: "Copied link",
  linkDesc: "The reference that gets copied, to paste into your AI assistant for example.",
  format: "Format",
  obsidianUrl: "Obsidian URL",
  vaultPath: "Path in the vault",
  systemPath: "System path (desktop)",
  basesTitle: "Bases by metadata",
  basesDesc: "Each rule says: if the note has these tags or properties, open this Base.",
  openBaseIn: "Open the Base\u2026",
  inNewTab: "In a new tab",
  inCurrentTab: "In the current tab",
  rules: "Rules",
  rulesHelp: "Within one field, one value is enough. If several rules match, you pick from a list.",
  noRules: "No rules yet.",
  noRulesExample: "E.g. #youtube and platform: shorts open the Youtube Base.",
  newRule: "New rule",
  moveUp: "Move up",
  moveDown: "Move down",
  deleteRule: "Delete rule",
  removeValue: "Remove {value}",
  tags: "Tags",
  add: "Add\u2026",
  chooseTag: "Choose a tag\u2026",
  anyValue: "Any value, or choose\u2026",
  removeCriterion: "Remove criterion {key}",
  addProperty: "Add a property (e.g. platform)\u2026",
  mustMatch: "The note must match",
  matchAll: "All criteria",
  matchAny: "At least one",
  base: "Base",
  chooseBase: "Choose a Base\u2026",
  notFound: "{name} (not found)",
  view: "View",
  defaultView: "Default view",
  overlap: "Shares {shared} with rule {rules}: you will be asked to choose.",
  addRule: "Add a rule"
};
var fr = {
  or: " ou ",
  and: " et ",
  cmdCopyLink: "Copier le lien du document actif",
  cmdDuplicate: "Dupliquer la note active",
  openNoteBase: "Ouvrir la base associ\xE9e \xE0 la note",
  copyLinkAction: "Copier le lien du document",
  duplicateNote: "Dupliquer la note",
  copyTextAction: "Copier tout le texte du document",
  noActiveNote: "Aucune note active.",
  noRuleMatches: "Aucune r\xE8gle ne correspond \xE0 cette note.",
  baseNotFound: "Base introuvable : {path}",
  cannotOpenBase: "Impossible d\u2019ouvrir cette base.",
  openMarkdownToDuplicate: "Ouvrez une note Markdown pour la dupliquer.",
  nothingToDuplicate: "Aucune note active \xE0 dupliquer.",
  copyLabel: "copie",
  duplicateFailed: "Impossible de cr\xE9er une copie de cette note.",
  duplicated: "Note dupliqu\xE9e : {name}",
  duplicatedNotOpened: "La copie a \xE9t\xE9 cr\xE9\xE9e, mais n\u2019a pas pu \xEAtre ouverte : {name}",
  nothingToCopy: "Aucun document actif \xE0 copier.",
  cannotCreateLink: "Impossible de cr\xE9er ce lien.",
  linkCopied: "Lien du document copi\xE9.",
  textCopied: "Texte complet du document copi\xE9.",
  clipboardUnavailable: "Le presse-papiers n\u2019est pas disponible.",
  clipboardFailed: "Impossible de copier dans le presse-papiers.",
  noSystemPath: "Le chemin absolu n\u2019est pas disponible sur cet appareil.",
  pickerPlaceholder: "Plusieurs r\xE8gles correspondent : choisissez une base",
  saved: "Enregistr\xE9",
  buttonsTitle: "Boutons de la note",
  buttonsDesc: "Choisis ceux qui s\u2019affichent en haut de chaque note (menu \xAB \u22EF \xBB sur mobile).",
  copyLink: "Copier le lien",
  copyText: "Copier le texte",
  openBase: "Ouvrir la base",
  linkTitle: "Lien copi\xE9",
  linkDesc: "La r\xE9f\xE9rence copi\xE9e, \xE0 coller par exemple dans ton assistant IA.",
  format: "Format",
  obsidianUrl: "URL Obsidian",
  vaultPath: "Chemin dans le coffre",
  systemPath: "Chemin syst\xE8me (ordinateur)",
  basesTitle: "Bases selon les m\xE9tadonn\xE9es",
  basesDesc: "Chaque r\xE8gle dit : si la note a ces tags ou propri\xE9t\xE9s, ouvre cette base.",
  openBaseIn: "Ouvrir la base\u2026",
  inNewTab: "Dans un nouvel onglet",
  inCurrentTab: "Dans l\u2019onglet actuel",
  rules: "R\xE8gles",
  rulesHelp: "Dans un m\xEAme champ, une seule valeur suffit. Si plusieurs r\xE8gles correspondent, tu choisis dans une liste.",
  noRules: "Aucune r\xE8gle pour le moment.",
  noRulesExample: "Ex. : #youtube et platform : shorts ouvrent la base Youtube.",
  newRule: "Nouvelle r\xE8gle",
  moveUp: "Monter",
  moveDown: "Descendre",
  deleteRule: "Supprimer la r\xE8gle",
  removeValue: "Retirer {value}",
  tags: "Tags",
  add: "Ajouter\u2026",
  chooseTag: "Choisir un tag\u2026",
  anyValue: "Toute valeur, ou choisir\u2026",
  removeCriterion: "Supprimer le crit\xE8re {key}",
  addProperty: "Ajouter une m\xE9tadonn\xE9e (ex. platform)\u2026",
  mustMatch: "La note doit remplir",
  matchAll: "Tous les crit\xE8res",
  matchAny: "Au moins un",
  base: "Base",
  chooseBase: "Choisir une base\u2026",
  notFound: "{name} (introuvable)",
  view: "Vue",
  defaultView: "Vue par d\xE9faut",
  overlap: "Partage {shared} avec la r\xE8gle {rules} : un choix sera propos\xE9.",
  addRule: "Ajouter une r\xE8gle"
};
var es = {
  or: " o ",
  and: " y ",
  cmdCopyLink: "Copiar el enlace de la nota activa",
  cmdDuplicate: "Duplicar la nota activa",
  openNoteBase: "Abrir la base de esta nota",
  copyLinkAction: "Copiar el enlace de la nota",
  duplicateNote: "Duplicar nota",
  copyTextAction: "Copiar todo el texto de la nota",
  noActiveNote: "No hay ninguna nota activa.",
  noRuleMatches: "Ninguna regla coincide con esta nota.",
  baseNotFound: "Base no encontrada: {path}",
  cannotOpenBase: "No se pudo abrir esta base.",
  openMarkdownToDuplicate: "Abre una nota Markdown para duplicarla.",
  nothingToDuplicate: "No hay ninguna nota activa que duplicar.",
  copyLabel: "copia",
  duplicateFailed: "No se pudo crear una copia de esta nota.",
  duplicated: "Nota duplicada: {name}",
  duplicatedNotOpened: "La copia se cre\xF3, pero no se pudo abrir: {name}",
  nothingToCopy: "No hay ninguna nota activa que copiar.",
  cannotCreateLink: "No se pudo crear este enlace.",
  linkCopied: "Enlace de la nota copiado.",
  textCopied: "Texto completo de la nota copiado.",
  clipboardUnavailable: "El portapapeles no est\xE1 disponible.",
  clipboardFailed: "No se pudo copiar al portapapeles.",
  noSystemPath: "La ruta del sistema no est\xE1 disponible en este dispositivo.",
  pickerPlaceholder: "Coinciden varias reglas: elige una base",
  saved: "Guardado",
  buttonsTitle: "Botones de la nota",
  buttonsDesc: "Elige cu\xE1les aparecen en la parte superior de cada nota (men\xFA \xAB\u22EF\xBB en el m\xF3vil).",
  copyLink: "Copiar enlace",
  copyText: "Copiar texto",
  openBase: "Abrir base",
  linkTitle: "Enlace copiado",
  linkDesc: "La referencia copiada, para pegarla por ejemplo en tu asistente de IA.",
  format: "Formato",
  obsidianUrl: "URL de Obsidian",
  vaultPath: "Ruta en la b\xF3veda",
  systemPath: "Ruta del sistema (ordenador)",
  basesTitle: "Bases seg\xFAn los metadatos",
  basesDesc: "Cada regla dice: si la nota tiene estas etiquetas o propiedades, abre esta base.",
  openBaseIn: "Abrir la base\u2026",
  inNewTab: "En una pesta\xF1a nueva",
  inCurrentTab: "En la pesta\xF1a actual",
  rules: "Reglas",
  rulesHelp: "Dentro de un mismo campo basta con un valor. Si coinciden varias reglas, eliges en una lista.",
  noRules: "Todav\xEDa no hay reglas.",
  noRulesExample: "Ej.: #youtube y platform: shorts abren la base Youtube.",
  newRule: "Nueva regla",
  moveUp: "Subir",
  moveDown: "Bajar",
  deleteRule: "Eliminar regla",
  removeValue: "Quitar {value}",
  tags: "Etiquetas",
  add: "A\xF1adir\u2026",
  chooseTag: "Elegir una etiqueta\u2026",
  anyValue: "Cualquier valor, o elegir\u2026",
  removeCriterion: "Eliminar el criterio {key}",
  addProperty: "A\xF1adir una propiedad (p. ej. platform)\u2026",
  mustMatch: "La nota debe cumplir",
  matchAll: "Todos los criterios",
  matchAny: "Al menos uno",
  base: "Base",
  chooseBase: "Elegir una base\u2026",
  notFound: "{name} (no encontrada)",
  view: "Vista",
  defaultView: "Vista predeterminada",
  overlap: "Comparte {shared} con la regla {rules}: podr\xE1s elegir.",
  addRule: "A\xF1adir una regla"
};
var de = {
  or: " oder ",
  and: " und ",
  cmdCopyLink: "Link der aktiven Notiz kopieren",
  cmdDuplicate: "Aktive Notiz duplizieren",
  openNoteBase: "Base zu dieser Notiz \xF6ffnen",
  copyLinkAction: "Link der Notiz kopieren",
  duplicateNote: "Notiz duplizieren",
  copyTextAction: "Gesamten Notiztext kopieren",
  noActiveNote: "Keine aktive Notiz.",
  noRuleMatches: "Keine Regel passt zu dieser Notiz.",
  baseNotFound: "Base nicht gefunden: {path}",
  cannotOpenBase: "Diese Base konnte nicht ge\xF6ffnet werden.",
  openMarkdownToDuplicate: "\xD6ffne eine Markdown-Notiz, um sie zu duplizieren.",
  nothingToDuplicate: "Keine aktive Notiz zum Duplizieren.",
  copyLabel: "Kopie",
  duplicateFailed: "Die Kopie dieser Notiz konnte nicht erstellt werden.",
  duplicated: "Notiz dupliziert: {name}",
  duplicatedNotOpened: "Die Kopie wurde erstellt, konnte aber nicht ge\xF6ffnet werden: {name}",
  nothingToCopy: "Keine aktive Notiz zum Kopieren.",
  cannotCreateLink: "Dieser Link konnte nicht erstellt werden.",
  linkCopied: "Link der Notiz kopiert.",
  textCopied: "Gesamter Notiztext kopiert.",
  clipboardUnavailable: "Die Zwischenablage ist nicht verf\xFCgbar.",
  clipboardFailed: "Kopieren in die Zwischenablage nicht m\xF6glich.",
  noSystemPath: "Der Systempfad ist auf diesem Ger\xE4t nicht verf\xFCgbar.",
  pickerPlaceholder: "Mehrere Regeln passen: W\xE4hle eine Base",
  saved: "Gespeichert",
  buttonsTitle: "Schaltfl\xE4chen der Notiz",
  buttonsDesc: "W\xE4hle, welche oben in jeder Notiz erscheinen (Men\xFC \u201E\u22EF\u201C auf Mobilger\xE4ten).",
  copyLink: "Link kopieren",
  copyText: "Text kopieren",
  openBase: "Base \xF6ffnen",
  linkTitle: "Kopierter Link",
  linkDesc: "Der kopierte Verweis, zum Beispiel zum Einf\xFCgen in deinen KI-Assistenten.",
  format: "Format",
  obsidianUrl: "Obsidian-URL",
  vaultPath: "Pfad im Vault",
  systemPath: "Systempfad (Desktop)",
  basesTitle: "Bases nach Metadaten",
  basesDesc: "Jede Regel besagt: Hat die Notiz diese Tags oder Eigenschaften, \xF6ffne diese Base.",
  openBaseIn: "Base \xF6ffnen\u2026",
  inNewTab: "In neuem Tab",
  inCurrentTab: "Im aktuellen Tab",
  rules: "Regeln",
  rulesHelp: "Innerhalb eines Feldes gen\xFCgt ein Wert. Passen mehrere Regeln, w\xE4hlst du aus einer Liste.",
  noRules: "Noch keine Regeln.",
  noRulesExample: "Z. B. \xF6ffnen #youtube und platform: shorts die Base Youtube.",
  newRule: "Neue Regel",
  moveUp: "Nach oben",
  moveDown: "Nach unten",
  deleteRule: "Regel l\xF6schen",
  removeValue: "{value} entfernen",
  tags: "Tags",
  add: "Hinzuf\xFCgen\u2026",
  chooseTag: "Tag w\xE4hlen\u2026",
  anyValue: "Beliebiger Wert oder w\xE4hlen\u2026",
  removeCriterion: "Kriterium {key} entfernen",
  addProperty: "Eigenschaft hinzuf\xFCgen (z. B. platform)\u2026",
  mustMatch: "Die Notiz muss erf\xFCllen",
  matchAll: "Alle Kriterien",
  matchAny: "Mindestens eines",
  base: "Base",
  chooseBase: "Base w\xE4hlen\u2026",
  notFound: "{name} (nicht gefunden)",
  view: "Ansicht",
  defaultView: "Standardansicht",
  overlap: "Teilt {shared} mit Regel {rules}: Du wirst zur Auswahl aufgefordert.",
  addRule: "Regel hinzuf\xFCgen"
};
var zh = {
  or: " \u6216 ",
  and: " \u4E14 ",
  cmdCopyLink: "\u590D\u5236\u5F53\u524D\u7B14\u8BB0\u7684\u94FE\u63A5",
  cmdDuplicate: "\u521B\u5EFA\u5F53\u524D\u7B14\u8BB0\u7684\u526F\u672C",
  openNoteBase: "\u6253\u5F00\u6B64\u7B14\u8BB0\u5BF9\u5E94\u7684 Base",
  copyLinkAction: "\u590D\u5236\u7B14\u8BB0\u94FE\u63A5",
  duplicateNote: "\u521B\u5EFA\u7B14\u8BB0\u526F\u672C",
  copyTextAction: "\u590D\u5236\u7B14\u8BB0\u5168\u6587",
  noActiveNote: "\u6CA1\u6709\u6253\u5F00\u7684\u7B14\u8BB0\u3002",
  noRuleMatches: "\u6CA1\u6709\u4E0E\u6B64\u7B14\u8BB0\u5339\u914D\u7684\u89C4\u5219\u3002",
  baseNotFound: "\u627E\u4E0D\u5230 Base\uFF1A{path}",
  cannotOpenBase: "\u65E0\u6CD5\u6253\u5F00\u6B64 Base\u3002",
  openMarkdownToDuplicate: "\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A Markdown \u7B14\u8BB0\u518D\u521B\u5EFA\u526F\u672C\u3002",
  nothingToDuplicate: "\u6CA1\u6709\u53EF\u521B\u5EFA\u526F\u672C\u7684\u7B14\u8BB0\u3002",
  copyLabel: "\u526F\u672C",
  duplicateFailed: "\u65E0\u6CD5\u521B\u5EFA\u6B64\u7B14\u8BB0\u7684\u526F\u672C\u3002",
  duplicated: "\u5DF2\u521B\u5EFA\u526F\u672C\uFF1A{name}",
  duplicatedNotOpened: "\u526F\u672C\u5DF2\u521B\u5EFA\uFF0C\u4F46\u65E0\u6CD5\u6253\u5F00\uFF1A{name}",
  nothingToCopy: "\u6CA1\u6709\u53EF\u590D\u5236\u7684\u7B14\u8BB0\u3002",
  cannotCreateLink: "\u65E0\u6CD5\u521B\u5EFA\u6B64\u94FE\u63A5\u3002",
  linkCopied: "\u5DF2\u590D\u5236\u7B14\u8BB0\u94FE\u63A5\u3002",
  textCopied: "\u5DF2\u590D\u5236\u7B14\u8BB0\u5168\u6587\u3002",
  clipboardUnavailable: "\u526A\u8D34\u677F\u4E0D\u53EF\u7528\u3002",
  clipboardFailed: "\u65E0\u6CD5\u590D\u5236\u5230\u526A\u8D34\u677F\u3002",
  noSystemPath: "\u6B64\u8BBE\u5907\u4E0A\u65E0\u6CD5\u83B7\u53D6\u7CFB\u7EDF\u8DEF\u5F84\u3002",
  pickerPlaceholder: "\u5339\u914D\u5230\u591A\u6761\u89C4\u5219\uFF1A\u8BF7\u9009\u62E9\u4E00\u4E2A Base",
  saved: "\u5DF2\u4FDD\u5B58",
  buttonsTitle: "\u7B14\u8BB0\u6309\u94AE",
  buttonsDesc: "\u9009\u62E9\u5728\u6BCF\u4E2A\u7B14\u8BB0\u9876\u90E8\u663E\u793A\u54EA\u4E9B\u6309\u94AE\uFF08\u79FB\u52A8\u7AEF\u5728\u201C\u22EF\u201D\u83DC\u5355\u4E2D\uFF09\u3002",
  copyLink: "\u590D\u5236\u94FE\u63A5",
  copyText: "\u590D\u5236\u6587\u672C",
  openBase: "\u6253\u5F00 Base",
  linkTitle: "\u590D\u5236\u7684\u94FE\u63A5",
  linkDesc: "\u590D\u5236\u5230\u526A\u8D34\u677F\u7684\u5F15\u7528\u5185\u5BB9\uFF0C\u4F8B\u5982\u53EF\u7C98\u8D34\u7ED9\u4F60\u7684 AI \u52A9\u624B\u3002",
  format: "\u683C\u5F0F",
  obsidianUrl: "Obsidian URL",
  vaultPath: "\u4ED3\u5E93\u5185\u8DEF\u5F84",
  systemPath: "\u7CFB\u7EDF\u8DEF\u5F84\uFF08\u684C\u9762\u7AEF\uFF09",
  basesTitle: "\u6309\u5143\u6570\u636E\u6253\u5F00 Base",
  basesDesc: "\u6BCF\u6761\u89C4\u5219\u8868\u793A\uFF1A\u5982\u679C\u7B14\u8BB0\u5E26\u6709\u8FD9\u4E9B\u6807\u7B7E\u6216\u5C5E\u6027\uFF0C\u5C31\u6253\u5F00\u6B64 Base\u3002",
  openBaseIn: "Base \u6253\u5F00\u4F4D\u7F6E",
  inNewTab: "\u5728\u65B0\u6807\u7B7E\u9875\u4E2D",
  inCurrentTab: "\u5728\u5F53\u524D\u6807\u7B7E\u9875\u4E2D",
  rules: "\u89C4\u5219",
  rulesHelp: "\u540C\u4E00\u5B57\u6BB5\u5185\uFF0C\u5339\u914D\u4EFB\u610F\u4E00\u4E2A\u503C\u5373\u53EF\u3002\u82E5\u6709\u591A\u6761\u89C4\u5219\u5339\u914D\uFF0C\u53EF\u4ECE\u5217\u8868\u4E2D\u9009\u62E9\u3002",
  noRules: "\u8FD8\u6CA1\u6709\u89C4\u5219\u3002",
  noRulesExample: "\u4F8B\u5982\uFF1A\u5E26\u6709 #youtube \u548C platform: shorts \u7684\u7B14\u8BB0\u6253\u5F00 Youtube Base\u3002",
  newRule: "\u65B0\u89C4\u5219",
  moveUp: "\u4E0A\u79FB",
  moveDown: "\u4E0B\u79FB",
  deleteRule: "\u5220\u9664\u89C4\u5219",
  removeValue: "\u79FB\u9664 {value}",
  tags: "\u6807\u7B7E",
  add: "\u6DFB\u52A0\u2026",
  chooseTag: "\u9009\u62E9\u6807\u7B7E\u2026",
  anyValue: "\u4EFB\u610F\u503C\uFF0C\u6216\u9009\u62E9\u2026",
  removeCriterion: "\u79FB\u9664\u6761\u4EF6 {key}",
  addProperty: "\u6DFB\u52A0\u5C5E\u6027\uFF08\u4F8B\u5982 platform\uFF09\u2026",
  mustMatch: "\u7B14\u8BB0\u9700\u6EE1\u8DB3",
  matchAll: "\u5168\u90E8\u6761\u4EF6",
  matchAny: "\u81F3\u5C11\u4E00\u4E2A",
  base: "Base",
  chooseBase: "\u9009\u62E9 Base\u2026",
  notFound: "{name}\uFF08\u672A\u627E\u5230\uFF09",
  view: "\u89C6\u56FE",
  defaultView: "\u9ED8\u8BA4\u89C6\u56FE",
  overlap: "\u4E0E\u89C4\u5219 {rules} \u5171\u7528 {shared}\uFF1A\u5C4A\u65F6\u9700\u8981\u9009\u62E9\u3002",
  addRule: "\u6DFB\u52A0\u89C4\u5219"
};
var translations = { en, fr, es, de, zh };
function t(key, vars = {}) {
  var _a;
  const text = ((_a = translations[(0, import_obsidian.getLanguage)()]) != null ? _a : en)[key];
  return text.replace(/\{(\w+)\}/g, (match, name) => {
    var _a2;
    return (_a2 = vars[name]) != null ? _a2 : match;
  });
}

// main.ts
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
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, tags: [], props: [], match: "all", basePath: "", view: "" };
}
function tagMatches(noteTag, ruleTag) {
  return noteTag === ruleTag || noteTag.startsWith(`${ruleTag}/`);
}
function normalizeValue(value) {
  return value.trim().replace(/^\[\[([^\]|]+)(?:\|[^\]]*)?\]\]$/, "$1").toLowerCase();
}
function toValues(raw) {
  if (Array.isArray(raw)) return raw.flatMap(toValues);
  if (typeof raw === "string" || typeof raw === "number" || typeof raw === "boolean") {
    const value = normalizeValue(String(raw));
    return value ? [value] : [];
  }
  return [];
}
function findKey(frontmatter, key) {
  return Object.keys(frontmatter).find((k) => k.toLowerCase() === key.toLowerCase());
}
function ruleMatches(rule, noteTags, frontmatter) {
  const checks = [];
  if (rule.tags.length) {
    checks.push(rule.tags.some((rt) => noteTags.some((nt) => tagMatches(nt, rt))));
  }
  for (const criterion of rule.props) {
    const key = findKey(frontmatter, criterion.key);
    const noteValues = key === void 0 ? [] : toValues(frontmatter[key]);
    checks.push(
      key !== void 0 && (criterion.values.length === 0 || criterion.values.some((v) => noteValues.includes(normalizeValue(v))))
    );
  }
  if (checks.length === 0) return false;
  return rule.match === "all" ? checks.every(Boolean) : checks.some(Boolean);
}
function rulesOverlap(a, b) {
  const shared = [];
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
    else if (a.match === "all" && b.match === "all") return [];
  }
  return [...new Set(shared)];
}
function describeCriteria(rule) {
  const parts = [];
  if (rule.tags.length) parts.push(rule.tags.map((t2) => `#${t2}`).join(t("or")));
  for (const p of rule.props) parts.push(p.values.length ? `${p.key} : ${p.values.join(t("or"))}` : p.key);
  return parts.join(rule.match === "all" ? t("and") : t("or"));
}
function sanitizeRules(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((r) => typeof r === "object" && r !== null).map((r) => ({
    id: typeof r.id === "string" ? r.id : newRule().id,
    tags: Array.isArray(r.tags) ? r.tags.filter((t2) => typeof t2 === "string").map(normalizeTag).filter(Boolean) : [],
    props: Array.isArray(r.props) ? r.props.filter(
      (p) => typeof p === "object" && p !== null && typeof p.key === "string" && Array.isArray(p.values)
    ).map((p) => ({ key: p.key, values: p.values.filter((v) => typeof v === "string") })) : [],
    match: r.match === "any" ? "any" : "all",
    basePath: typeof r.basePath === "string" ? r.basePath : "",
    view: typeof r.view === "string" ? r.view : ""
  }));
}
var NotePastePlugin = class extends import_obsidian2.Plugin {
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
    this.addSettingTab(new NotePasteSettingTab(this.app, this));
    this.addCommand({
      id: "copy-document-link",
      name: t("cmdCopyLink"),
      callback: () => {
        void this.copyActiveFileLink();
      }
    });
    this.addCommand({
      id: "duplicate-active-note",
      name: t("cmdDuplicate"),
      callback: () => {
        void this.duplicateActiveNote();
      }
    });
    this.addCommand({
      id: "open-base-for-note-tags",
      name: t("openNoteBase"),
      callback: () => {
        void this.openBaseForNote(this.app.workspace.getActiveFile());
      }
    });
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!(file instanceof import_obsidian2.TFile) || file.extension !== "md") return;
        menu.addItem(
          (item) => item.setTitle(t("openNoteBase")).setIcon("layout-dashboard").onClick(() => {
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
      if (view instanceof import_obsidian2.MarkdownView) this.updateHeaderActions(view);
    }
  }
  updateHeaderActions(view) {
    var _a;
    const actions = (_a = this.headerActions.get(view)) != null ? _a : {};
    if (this.settings.showLinkButton && !actions.link) {
      actions.link = this.addHeaderAction(view, "link", t("copyLinkAction"), () => {
        void this.copyFileLink(view.file);
      });
    } else if (!this.settings.showLinkButton && actions.link) {
      actions.link.remove();
      actions.link = void 0;
    }
    if (this.settings.showBaseButton && !actions.base) {
      actions.base = this.addHeaderAction(view, "layout-dashboard", t("openNoteBase"), () => {
        void this.openBaseForNote(view.file);
      });
    } else if (!this.settings.showBaseButton && actions.base) {
      actions.base.remove();
      actions.base = void 0;
    }
    if (this.settings.showDuplicateButton && !actions.duplicate) {
      actions.duplicate = this.addHeaderAction(view, "copy-plus", t("duplicateNote"), () => {
        void this.duplicateNote(view);
      });
    } else if (!this.settings.showDuplicateButton && actions.duplicate) {
      actions.duplicate.remove();
      actions.duplicate = void 0;
    }
    if (this.settings.showTextButton && !actions.text) {
      actions.text = this.addHeaderAction(view, "copy", t("copyTextAction"), () => {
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
      if (!(view instanceof import_obsidian2.MarkdownView)) continue;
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
    return [...new Set(((_a = (0, import_obsidian2.getAllTags)(cache)) != null ? _a : []).map(normalizeTag))];
  }
  getMatchingRules(file) {
    var _a, _b;
    const noteTags = this.getNoteTags(file);
    const frontmatter = (_b = (_a = this.app.metadataCache.getFileCache(file)) == null ? void 0 : _a.frontmatter) != null ? _b : {};
    return this.settings.rules.filter((rule) => rule.basePath && ruleMatches(rule, noteTags, frontmatter));
  }
  async openBaseForNote(file) {
    if (!file) {
      new import_obsidian2.Notice(t("noActiveNote"));
      return;
    }
    const matches = this.getMatchingRules(file);
    if (matches.length === 0) {
      new import_obsidian2.Notice(t("noRuleMatches"));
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
    if (!(base instanceof import_obsidian2.TFile)) {
      new import_obsidian2.Notice(t("baseNotFound", { path: rule.basePath }));
      return;
    }
    const linkText = rule.view ? `${base.path}#${rule.view}` : base.path;
    try {
      await this.app.workspace.openLinkText(linkText, "", this.settings.baseInNewTab);
    } catch (e) {
      new import_obsidian2.Notice(t("cannotOpenBase"));
    }
  }
  async getBaseViews(basePath) {
    var _a;
    const file = this.app.vault.getAbstractFileByPath(basePath);
    if (!(file instanceof import_obsidian2.TFile)) return [];
    try {
      const data = (0, import_obsidian2.parseYaml)(await this.app.vault.cachedRead(file));
      return ((_a = data == null ? void 0 : data.views) != null ? _a : []).map((v) => typeof (v == null ? void 0 : v.name) === "string" ? v.name : "").filter(Boolean);
    } catch (e) {
      return [];
    }
  }
  async copyActiveFileLink() {
    await this.copyFileLink(this.app.workspace.getActiveFile());
  }
  async duplicateActiveNote() {
    const view = this.app.workspace.getActiveViewOfType(import_obsidian2.MarkdownView);
    if (!view) {
      new import_obsidian2.Notice(t("openMarkdownToDuplicate"));
      return;
    }
    await this.duplicateNote(view);
  }
  async duplicateNote(view) {
    var _a, _b;
    const sourceFile = view.file;
    if (!sourceFile) {
      new import_obsidian2.Notice(t("nothingToDuplicate"));
      return;
    }
    const content = view.editor.getValue();
    let duplicateFile = null;
    let copyNumber = 1;
    try {
      while (!duplicateFile) {
        const copyLabel = copyNumber === 1 ? t("copyLabel") : `${t("copyLabel")} ${copyNumber}`;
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
      new import_obsidian2.Notice(t("duplicateFailed"));
      return;
    }
    try {
      await view.leaf.openFile(duplicateFile);
      new import_obsidian2.Notice(t("duplicated", { name: duplicateFile.basename }));
    } catch (e) {
      new import_obsidian2.Notice(t("duplicatedNotOpened", { name: duplicateFile.basename }));
    }
  }
  async copyFileLink(file) {
    if (!file) {
      new import_obsidian2.Notice(t("nothingToCopy"));
      return;
    }
    let link;
    try {
      link = this.createLink(file);
    } catch (error) {
      new import_obsidian2.Notice(error instanceof Error ? error.message : t("cannotCreateLink"));
      return;
    }
    await this.writeToClipboard(link, t("linkCopied"));
  }
  async copyFileText(view) {
    if (!view.file) {
      new import_obsidian2.Notice(t("nothingToCopy"));
      return;
    }
    await this.writeToClipboard(view.editor.getValue(), t("textCopied"));
  }
  async writeToClipboard(text, successMessage) {
    var _a;
    try {
      if (!((_a = navigator.clipboard) == null ? void 0 : _a.writeText)) {
        throw new Error(t("clipboardUnavailable"));
      }
      await navigator.clipboard.writeText(text);
      new import_obsidian2.Notice(successMessage);
    } catch (e) {
      new import_obsidian2.Notice(t("clipboardFailed"));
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
          throw new Error(t("noSystemPath"));
        }
        return adapter.getFullPath(file.path);
      }
    }
  }
};
var RulePickerModal = class extends import_obsidian2.SuggestModal {
  constructor(app, rules, onChoose) {
    super(app);
    this.rules = rules;
    this.onChoose = onChoose;
    this.setPlaceholder(t("pickerPlaceholder"));
  }
  getSuggestions(query) {
    const q = query.toLowerCase();
    return this.rules.filter((r) => `${r.basePath} ${r.view} ${describeCriteria(r)}`.toLowerCase().includes(q));
  }
  renderSuggestion(rule, el) {
    var _a, _b;
    const name = (_b = (_a = rule.basePath.split("/").pop()) == null ? void 0 : _a.replace(/\.base$/, "")) != null ? _b : rule.basePath;
    el.createDiv({ text: rule.view ? `${name} \u203A ${rule.view}` : name });
    el.createEl("small", { text: describeCriteria(rule) });
  }
  onChooseSuggestion(rule) {
    this.onChoose(rule);
  }
};
var ListSuggest = class extends import_obsidian2.AbstractInputSuggest {
  constructor(app, inputEl, getItems, onPick, prefix = "") {
    super(app, inputEl);
    this.inputEl = inputEl;
    this.getItems = getItems;
    this.onPick = onPick;
    this.prefix = prefix;
  }
  getSuggestions(query) {
    const q = query.trim().replace(/^#+/, "").toLowerCase();
    return this.getItems().filter((item) => item.toLowerCase().includes(q)).sort((a, b) => a.localeCompare(b)).slice(0, 50);
  }
  renderSuggestion(value, el) {
    el.setText(`${this.prefix}${value}`);
  }
  selectSuggestion(value) {
    this.inputEl.value = "";
    this.onPick(value);
    this.close();
  }
};
var NotePasteSettingTab = class extends import_obsidian2.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.savedEl = null;
    this.rulesEl = null;
    this.focusId = null;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass("np-settings");
    const hero = containerEl.createDiv({ cls: "np-hero" });
    (0, import_obsidian2.setIcon)(hero.createDiv({ cls: "np-hero-icon" }), "clipboard-paste");
    const heroText = hero.createDiv({ cls: "np-hero-text" });
    heroText.createDiv({ cls: "np-hero-title", text: "NotePaste" });
    this.savedEl = hero.createDiv({ cls: "np-saved" });
    (0, import_obsidian2.setIcon)(this.savedEl.createSpan(), "check");
    this.savedEl.createSpan({ text: t("saved") });
    const buttons = this.section(containerEl, "mouse-pointer-click", t("buttonsTitle"), t("buttonsDesc"));
    this.toggleRow(buttons, "link", t("copyLink"), this.plugin.settings.showLinkButton, (v) => {
      this.plugin.settings.showLinkButton = v;
    });
    this.toggleRow(buttons, "copy", t("copyText"), this.plugin.settings.showTextButton, (v) => {
      this.plugin.settings.showTextButton = v;
    });
    this.toggleRow(buttons, "copy-plus", t("duplicateNote"), this.plugin.settings.showDuplicateButton, (v) => {
      this.plugin.settings.showDuplicateButton = v;
    });
    this.toggleRow(buttons, "layout-dashboard", t("openBase"), this.plugin.settings.showBaseButton, (v) => {
      this.plugin.settings.showBaseButton = v;
    });
    const linkGroup = this.section(containerEl, "link-2", t("linkTitle"), t("linkDesc"));
    const linkRow = this.row(linkGroup, "link", t("format"));
    const linkSelect = linkRow.createEl("select", { cls: "dropdown" });
    const linkOptions = [
      ["obsidian-url", t("obsidianUrl")],
      ["vault-path", t("vaultPath")],
      ["absolute-path", t("systemPath")]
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
      t("basesTitle"),
      t("basesDesc")
    );
    const openControl = this.row(basesGroup, "external-link", t("openBaseIn"));
    this.segmented(
      openControl,
      [
        [true, t("inNewTab")],
        [false, t("inCurrentTab")]
      ],
      this.plugin.settings.baseInNewTab,
      (value) => {
        this.plugin.settings.baseInNewTab = value;
        void this.save();
      }
    );
    containerEl.createDiv({ cls: "np-subtitle", text: t("rules") });
    containerEl.createDiv({
      cls: "np-section-desc np-help",
      text: t("rulesHelp")
    });
    this.rulesEl = containerEl.createDiv({ cls: "np-rules" });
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
    const el = parent.createDiv({ cls: "np-section" });
    const head = el.createDiv({ cls: "np-section-head" });
    (0, import_obsidian2.setIcon)(head.createSpan({ cls: "np-section-icon" }), icon);
    head.createSpan({ text: title });
    el.createDiv({ cls: "np-section-desc", text: desc });
    return parent.createDiv({ cls: "np-group" });
  }
  row(parent, icon, label) {
    const row = parent.createDiv({ cls: "np-row" });
    void icon;
    row.createDiv({ cls: "np-row-label", text: label });
    return row.createDiv({ cls: "np-row-control" });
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
  segmented(parent, options, current, onPick) {
    const seg = parent.createDiv({ cls: "np-seg" });
    for (const [value, label] of options) {
      const button = seg.createEl("button", { text: label });
      button.toggleClass("is-active", value === current);
      button.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((el) => el.removeClass("is-active"));
        button.addClass("is-active");
        onPick(value);
      });
    }
  }
  iconButton(parent, icon, label, onClick, disabled = false) {
    const btn = parent.createEl("button", { cls: "np-icon-btn", attr: { "aria-label": label, title: label } });
    (0, import_obsidian2.setIcon)(btn, icon);
    if (disabled) btn.disabled = true;
    else btn.addEventListener("click", onClick);
  }
  renderRules() {
    const el = this.rulesEl;
    if (!el) return;
    el.empty();
    const rules = this.plugin.settings.rules;
    const rerender = (focusId = null) => {
      this.focusId = focusId;
      void this.save();
      this.renderRules();
    };
    if (rules.length === 0) {
      const empty = el.createDiv({ cls: "np-empty" });
      (0, import_obsidian2.setIcon)(empty.createDiv({ cls: "np-empty-icon" }), "layout-dashboard");
      empty.createDiv({ text: t("noRules") });
      empty.createEl("small", { text: t("noRulesExample") });
    }
    const baseFiles = this.app.vault.getFiles().filter((f) => f.extension === "base").sort((a, b) => a.path.localeCompare(b.path));
    rules.forEach((rule, index) => {
      var _a;
      const card = el.createDiv({ cls: "np-card" });
      const head = card.createDiv({ cls: "np-card-head" });
      head.createSpan({ cls: "np-badge", text: String(index + 1) });
      const baseName = rule.basePath ? ((_a = rule.basePath.split("/").pop()) != null ? _a : "").replace(/\.base$/, "") : "";
      head.createSpan({
        cls: "np-card-title",
        text: baseName ? rule.view ? `${baseName} \u203A ${rule.view}` : baseName : t("newRule")
      });
      const actions = head.createDiv({ cls: "np-card-actions" });
      this.iconButton(actions, "arrow-up", t("moveUp"), () => {
        [rules[index - 1], rules[index]] = [rules[index], rules[index - 1]];
        rerender();
      }, index === 0);
      this.iconButton(actions, "arrow-down", t("moveDown"), () => {
        [rules[index + 1], rules[index]] = [rules[index], rules[index + 1]];
        rerender();
      }, index === rules.length - 1);
      this.iconButton(actions, "trash-2", t("deleteRule"), () => {
        rules.splice(index, 1);
        rerender();
      });
      const criterionRow = (label, values, prefix, focusId, getItems, add2, remove, placeholder) => {
        const row = card.createDiv({ cls: "np-tags" });
        row.createSpan({ cls: "np-field-label", text: label });
        for (const value of values) {
          const chip = row.createEl("button", { cls: "np-chip", attr: { "aria-label": t("removeValue", { value }) } });
          chip.createSpan({ text: `${prefix}${value}` });
          (0, import_obsidian2.setIcon)(chip.createSpan({ cls: "np-chip-x" }), "x");
          chip.addEventListener("click", () => {
            remove(value);
            rerender();
          });
        }
        const input = row.createEl("input", { type: "text", cls: "np-tag-input", placeholder });
        new ListSuggest(this.app, input, () => getItems().filter((i) => !values.includes(i)), add2, prefix);
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") add2(input.value);
        });
        input.addEventListener("blur", () => {
          if (input.value.trim()) add2(input.value);
        });
        if (this.focusId === focusId) window.setTimeout(() => input.focus(), 0);
        return row;
      };
      criterionRow(
        t("tags"),
        rule.tags,
        "#",
        `${rule.id}:tags`,
        () => this.allTags(),
        (raw) => {
          const tag = normalizeTag(raw);
          if (!tag || rule.tags.includes(tag)) return;
          rule.tags.push(tag);
          rerender(`${rule.id}:tags`);
        },
        (tag) => {
          rule.tags = rule.tags.filter((t2) => t2 !== tag);
        },
        rule.tags.length ? t("add") : t("chooseTag")
      );
      rule.props.forEach((criterion, p) => {
        const focusId = `${rule.id}:prop:${criterion.key}`;
        const row = criterionRow(
          criterion.key,
          criterion.values,
          "",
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
          criterion.values.length ? t("add") : t("anyValue")
        );
        this.iconButton(row, "x", t("removeCriterion", { key: criterion.key }), () => {
          rule.props.splice(p, 1);
          rerender();
        });
      });
      const newProp = card.createDiv({ cls: "np-tags" });
      newProp.createSpan({ cls: "np-field-label", text: "+" });
      const keyInput = newProp.createEl("input", {
        type: "text",
        cls: "np-tag-input",
        placeholder: t("addProperty")
      });
      const addKey = (raw) => {
        var _a2;
        const key = raw.trim();
        if (!key) return;
        if (/^tags?$/i.test(key)) {
          this.focusId = `${rule.id}:tags`;
          this.renderRules();
          return;
        }
        const existing = rule.props.find((c) => c.key.toLowerCase() === key.toLowerCase());
        if (!existing) rule.props.push({ key, values: [] });
        rerender(`${rule.id}:prop:${(_a2 = existing == null ? void 0 : existing.key) != null ? _a2 : key}`);
      };
      new ListSuggest(
        this.app,
        keyInput,
        () => this.propertyKeys().filter((k) => !rule.props.some((c) => c.key === k)),
        addKey
      );
      keyInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") addKey(keyInput.value);
      });
      if (rule.props.length + (rule.tags.length ? 1 : 0) > 1) {
        const matchRow = card.createDiv({ cls: "np-match" });
        matchRow.createSpan({ cls: "np-field-label", text: t("mustMatch") });
        this.segmented(
          matchRow,
          [
            ["all", t("matchAll")],
            ["any", t("matchAny")]
          ],
          rule.match,
          (value) => {
            rule.match = value;
            rerender();
          }
        );
      }
      const pick = card.createDiv({ cls: "np-pick" });
      const baseWrap = pick.createDiv({ cls: "np-pick-item" });
      baseWrap.createSpan({ cls: "np-field-label", text: t("base") });
      const baseSelect = baseWrap.createEl("select", { cls: "dropdown" });
      baseSelect.createEl("option", { value: "", text: t("chooseBase") });
      for (const f of baseFiles) baseSelect.createEl("option", { value: f.path, text: f.path });
      if (rule.basePath && !baseFiles.some((f) => f.path === rule.basePath)) {
        baseSelect.createEl("option", { value: rule.basePath, text: t("notFound", { name: rule.basePath }) });
      }
      baseSelect.value = rule.basePath;
      const viewWrap = pick.createDiv({ cls: "np-pick-item" });
      viewWrap.createSpan({ cls: "np-field-label", text: t("view") });
      const viewSelect = viewWrap.createEl("select", { cls: "dropdown" });
      viewSelect.createEl("option", { value: "", text: t("defaultView") });
      viewSelect.disabled = !rule.basePath;
      void this.plugin.getBaseViews(rule.basePath).then((views) => {
        for (const v of views) viewSelect.createEl("option", { value: v, text: v });
        if (rule.view && !views.includes(rule.view)) {
          viewSelect.createEl("option", { value: rule.view, text: t("notFound", { name: rule.view }) });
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
        const warn = card.createDiv({ cls: "np-warning" });
        (0, import_obsidian2.setIcon)(warn.createSpan(), "triangle-alert");
        warn.createSpan({
          text: t("overlap", { shared: [...new Set(shared)].join(", "), rules: [...overlaps].join(", ") })
        });
      }
    });
    const add = el.createEl("button", { cls: "np-add mod-cta" });
    (0, import_obsidian2.setIcon)(add.createSpan(), "plus");
    add.createSpan({ text: t("addRule") });
    add.addEventListener("click", () => {
      const rule = newRule();
      rules.push(rule);
      rerender(`${rule.id}:tags`);
    });
  }
  allTags() {
    var _a, _b;
    const cache = this.app.metadataCache;
    return [...new Set(Object.keys((_b = (_a = cache.getTags) == null ? void 0 : _a.call(cache)) != null ? _b : {}).map(normalizeTag))];
  }
  frontmatters() {
    return this.app.vault.getMarkdownFiles().map((f) => {
      var _a;
      return (_a = this.app.metadataCache.getFileCache(f)) == null ? void 0 : _a.frontmatter;
    }).filter((fm) => fm !== void 0);
  }
  propertyKeys() {
    const keys = /* @__PURE__ */ new Map();
    for (const fm of this.frontmatters()) {
      for (const key of Object.keys(fm)) {
        if (!/^(tags?|position)$/i.test(key)) keys.set(key.toLowerCase(), key);
      }
    }
    return [...keys.values()];
  }
  propertyValues(property) {
    const values = /* @__PURE__ */ new Map();
    for (const fm of this.frontmatters()) {
      const key = findKey(fm, property);
      if (key === void 0) continue;
      for (const raw of [fm[key]].flat()) {
        if (typeof raw !== "string" && typeof raw !== "number" && typeof raw !== "boolean") continue;
        const text = String(raw).trim();
        if (text) values.set(normalizeValue(text), text);
      }
    }
    return [...values.values()];
  }
};
