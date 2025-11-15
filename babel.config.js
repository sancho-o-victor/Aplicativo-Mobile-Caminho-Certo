module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Plugin obrigatório do Reanimated 4
      'react-native-reanimated/plugin',
    ],
  };
};
