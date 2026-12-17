const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

/**
 * La logique des séances, les jetons de design et les traductions communes vivent dans
 * ../shared (partagés avec le frontend web) : Metro doit surveiller et résoudre ce dossier.
 * Il n'a aucune dépendance : React et React Native ne sont jamais dupliqués.
 */
const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

config.watchFolders = [path.resolve(projectRoot, '../shared')];
config.resolver.nodeModulesPaths = [path.resolve(projectRoot, 'node_modules')];
// pdf.js (assets/pdfjs/, MOB-09) : des ressources lues telles quelles, que Metro ne compile pas
config.resolver.assetExts.push('pdfjs');

// NativeWind lit les classes de global.css (avenant 2, réponse 22).
// 1 rem = 16 px, comme la charte et le site : NativeWind en met 14 par défaut, qui rendait les cibles de 48 px à 42 (lot 12)
module.exports = withNativeWind(config, { input: './global.css', inlineRem: 16 });
