module.exports = function (api) {
  api.cache(true);
  return {
    // Expo SDK 58 : babel-preset-expo branche seul le plugin Reanimated/Worklets.
    // NativeWind (avenant 2, réponse 22) : className sur les composants React Native.
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
