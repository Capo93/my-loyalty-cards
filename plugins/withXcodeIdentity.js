// Config plugin locale: fa vedere in Xcode (target → General → Identity) i valori di app.json.
// Expo scrive versione, build e nome solo nell'Info.plist, mentre il pannello General legge le
// impostazioni di build (MARKETING_VERSION, CURRENT_PROJECT_VERSION, INFOPLIST_KEY_*), che il
// template lascia a 1.0 / 1 / vuoto. Qui si allineano, e l'Info.plist punta a quelle impostazioni.
const { withInfoPlist, withXcodeProject } = require('expo/config-plugins');

const quote = (value) => `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

function withXcodeIdentity(config) {
  const version = config.version ?? '1.0.0';
  const build = config.ios?.buildNumber ?? '1';
  const displayName = config.name;
  const category = config.ios?.infoPlist?.LSApplicationCategoryType;

  config = withXcodeProject(config, (cfg) => {
    const configurations = cfg.modResults.pbxXCBuildConfigurationSection();
    for (const entry of Object.values(configurations)) {
      const settings = entry?.buildSettings;
      // Solo le configurazioni del target dell'app (quelle con un Info.plist), non del progetto.
      if (!settings?.INFOPLIST_FILE) continue;
      settings.MARKETING_VERSION = quote(version);
      settings.CURRENT_PROJECT_VERSION = quote(build);
      if (displayName) settings.INFOPLIST_KEY_CFBundleDisplayName = quote(displayName);
      // App Category: Xcode la mostra da qui, l'Info.plist la riceve già da ios.infoPlist.
      if (category) settings.INFOPLIST_KEY_LSApplicationCategoryType = quote(category);
    }
    return cfg;
  });

  return withInfoPlist(config, (cfg) => {
    cfg.modResults.CFBundleShortVersionString = '$(MARKETING_VERSION)';
    cfg.modResults.CFBundleVersion = '$(CURRENT_PROJECT_VERSION)';
    return cfg;
  });
}

module.exports = withXcodeIdentity;
