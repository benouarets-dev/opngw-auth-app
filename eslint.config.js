// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // src/ui/kit is vendored from opngw-ui (scripts/sync-native-ui.sh) and linted there.
    ignores: ['dist/*', 'src/ui/kit/**'],
  },
]);
