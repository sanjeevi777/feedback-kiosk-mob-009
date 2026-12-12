const path = require('path');

module.exports = function (api) {
  api.cache(true);
  const presetPath = require.resolve('babel-preset-expo', {
    paths: [__dirname, path.dirname(require.resolve('expo'))],
  });
  return {
    presets: [presetPath],
  };
};
