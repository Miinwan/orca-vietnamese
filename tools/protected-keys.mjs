// Protected keys in Orca 1.4.315: a language pack may not replace these strings.
// Mirrors shared/plugins/artifacts/plugin-language-pack-artifact.js,
// shared/plugins/languages/plugin-protected-copy.js and
// shared/plugins/languages/plugin-translatable-chrome.js in the Orca install.
// tools/protected-copy-keys.json is a verbatim copy of
// shared/plugins/languages/protected-copy-keys.json from the same install.
// When Orca changes either list, update these files and rebuild.
import fs from 'node:fs'

const PROTECTED_ROOT = 'auto.components.settings.'
const PROTECTED_MODULE = /^plugin/i
const PLURAL_SUFFIX = /_(?:zero|one|two|few|many|other)$/

// Security surfaces, destructive confirmations and native message boxes.
// A key is protected when it, its plural base or any parent is listed.
const protectedCopy = JSON.parse(fs.readFileSync(new URL('./protected-copy-keys.json', import.meta.url), 'utf8'))
export const PROTECTED_COPY_KEYS = new Set(protectedCopy.keys)
export const PROTECTED_COPY_PREFIXES = protectedCopy.prefixes

// Exceptions Orca allows inside auto.components.settings.plugin*.
export const TRANSLATABLE_PLUGIN_CHROME = new Set([
  'auto.components.settings.PluginsSettingsSection.title',
  'auto.components.settings.PluginsSettingsSection.systemLabel',
  'auto.components.settings.PluginsSettingsSection.install',
  'auto.components.settings.PluginsSettingsSection.loading',
  'auto.components.settings.PluginsSettingsSection.empty',
  'auto.components.settings.PluginsSettingsSection.emptyTitle',
  'auto.components.settings.PluginsSettingsSection.noInstalledResults',
  'auto.components.settings.PluginsSettingsSection.noInstalledResultsTitle',
  'auto.components.settings.PluginMarketplaceBrowser.manageSources',
  'auto.components.settings.PluginMarketplaceBrowser.addSource',
  'auto.components.settings.PluginMarketplaceBrowser.refresh',
  'auto.components.settings.PluginMarketplaceBrowser.refreshing',
  'auto.components.settings.PluginMarketplaceBrowser.loading',
  'auto.components.settings.PluginMarketplaceBrowser.tryAgain',
  'auto.components.settings.PluginMarketplaceBrowser.clearSearch',
  'auto.components.settings.PluginMarketplaceBrowser.empty',
  'auto.components.settings.PluginMarketplaceBrowser.emptyTitle',
  'auto.components.settings.PluginMarketplaceBrowser.noInstalled',
  'auto.components.settings.PluginMarketplaceBrowser.noInstalledTitle',
  'auto.components.settings.PluginMarketplaceBrowser.noResults',
  'auto.components.settings.PluginMarketplaceBrowser.noResultsTitle',
  'auto.components.settings.PluginMarketplaceBrowser.noSourcesTitle',
  'auto.components.settings.PluginDevelopmentSection.title',
  'auto.components.settings.PluginDevelopmentSection.add',
  'auto.components.settings.PluginDevelopmentSection.remove',
  'auto.components.settings.PluginDevelopmentSection.pathLabel',
  'auto.components.settings.PluginDevelopmentSection.pathRequired',
  'auto.components.settings.PluginDevelopmentSection.placeholder',
  'auto.components.settings.PluginManager.allInstalledTitle',
  'auto.components.settings.PluginManager.browseAll',
  'auto.components.settings.PluginManager.catalogLoading',
  'auto.components.settings.PluginManager.noResultsTitle',
  'auto.components.settings.PluginManager.noneInstalledTitle',
  'auto.components.settings.PluginManager.resultCount',
  'auto.components.settings.PluginManager.resultCountOne',
  'auto.components.settings.PluginManager.showInstalled',
  'auto.components.settings.PluginManager.shownOf',
  'auto.components.settings.PluginManager.sources',
  'auto.components.settings.PluginManager.updatesTitle',
  'auto.components.settings.PluginManager.results',
  'auto.components.settings.PluginManager.allPlugins',
  'auto.components.settings.PluginFilterPopover.catalog',
  'auto.components.settings.PluginFilterPopover.catalogLabel',
  'auto.components.settings.PluginFilterPopover.clear',
  'auto.components.settings.PluginFilterPopover.kind',
  'auto.components.settings.PluginListEmptyStates.clearBoth',
  'auto.components.settings.PluginListEmptyStates.noFilterMatches',
  'auto.components.settings.PluginAddMenu.add',
  'auto.components.settings.PluginAddMenu.sources',
  'auto.components.settings.PluginSettingsMenu.label',
  'auto.components.settings.PluginSettingsMenu.development',
  'auto.components.settings.PluginDevelopmentSection.dialogTitle',
  'auto.components.settings.PluginManagerRows.details',
  'auto.components.settings.PluginDetailPage.back',
  'auto.components.settings.PluginDetailPage.backToPlugin',
  'auto.components.settings.PluginDetailPage.info',
  'auto.components.settings.PluginDetailPage.version',
  'auto.components.settings.PluginDetailPage.latest',
  'auto.components.settings.PluginDetailPage.categories',
  'auto.components.settings.PluginDetailInfo.installs',
  'auto.components.settings.PluginDetailInfo.license',
  'auto.components.settings.PluginDetailInfo.previous',
  'auto.components.settings.PluginDetailInfo.updated',
  'auto.components.settings.PluginDetailInfo.whatsNew',
  'auto.components.settings.PluginPageHero.screenshots',
  'auto.components.settings.PluginPageHero.openScreenshot',
  'auto.components.settings.PluginPageHero.position',
  'auto.components.settings.PluginPageHero.previous',
  'auto.components.settings.PluginPageHero.next',
  'auto.components.settings.PluginSettingsSection.title',
  'auto.components.settings.PluginDetailSections.typeAppTheme',
  'auto.components.settings.PluginDetailSections.typeIconTheme',
  'auto.components.settings.PluginDetailSections.typeLanguagePack',
  'auto.components.settings.PluginDetailSections.typeSyntax',
  'auto.components.settings.PluginDetailSections.typeTerminalTheme',
  'auto.components.settings.PluginDetailSections.changeShortcuts',
  'auto.components.settings.pluginContributions.dark',
  'auto.components.settings.pluginContributions.light',
  'auto.components.settings.pluginContributions.font',
  'auto.components.settings.PluginDetailSections.logs',
  'auto.components.settings.PluginSettingsRow.viewLogs',
  'auto.components.settings.PluginSettingsRow.loadingLogs',
  'auto.components.settings.PluginSettingsRow.noLogs',
  'auto.components.settings.PluginSettingsRow.logCount',
  'auto.components.settings.PluginContributionActionCommand.seeLogs',
  'auto.components.settings.plugins.search.title',
  'auto.components.settings.plugins.search.description',
  'auto.components.settings.plugins.search.install',
  'auto.components.settings.plugins.search.permissions',
  'auto.components.settings.plugins.search.logs',
  'auto.components.settings.plugins.search.development',
  'auto.components.settings.plugins.search.aliases'
])

function isProtectedCopy(key) {
  if (PROTECTED_COPY_PREFIXES.some(prefix => key.startsWith(prefix))) return true
  for (let candidate = key; candidate;) {
    if (PROTECTED_COPY_KEYS.has(candidate) || PROTECTED_COPY_KEYS.has(candidate.replace(PLURAL_SUFFIX, ''))) return true
    const parent = candidate.lastIndexOf('.')
    candidate = parent === -1 ? '' : candidate.slice(0, parent)
  }
  return false
}

export function isProtectedKey(key) {
  if (isProtectedCopy(key)) return true
  if (!key.startsWith(PROTECTED_ROOT)) return false
  if (TRANSLATABLE_PLUGIN_CHROME.has(key)) return false
  return PROTECTED_MODULE.test(key.slice(PROTECTED_ROOT.length))
}
