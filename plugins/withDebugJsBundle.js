// Expo config plugin: put the JS bundle inside debug APKs too.
//
// By default a debug build loads its JavaScript from the Metro dev server.
// Without Metro it shows "Unable to load script".
// This plugin sets `debuggableVariants = []` in android/app/build.gradle.
// The debug APK then embeds the bundle and runs on a phone on its own.
// If Metro is running, the app still loads from Metro as usual.
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = 'debuggableVariants = []';

module.exports = function withDebugJsBundle(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('withDebugJsBundle supports only a Groovy app/build.gradle');
    }

    const contents = cfg.modResults.contents;
    if (contents.includes(MARKER)) {
      return cfg;
    }

    const anchor = 'react {\n';
    const at = contents.indexOf(anchor);
    if (at === -1) {
      throw new Error('withDebugJsBundle: react { } block not found in app/build.gradle');
    }

    const insertAt = at + anchor.length;
    cfg.modResults.contents =
      contents.slice(0, insertAt) +
      '    // Added by plugins/withDebugJsBundle.js: embed the JS bundle in debug builds.\n' +
      `    ${MARKER}\n` +
      contents.slice(insertAt);
    return cfg;
  });
};
