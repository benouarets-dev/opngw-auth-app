// Config plugin of modules/opngw-push: the shared keychain group and app group of the main app,
// and a Notification Service Extension that replaces content-free pushes with the real content
// from the app's own server (ios-extension/NotificationService.swift).
//
// Self-contained (no import from the app) so the module can be copied unchanged into another app;
// everything app-specific comes from the options:
//
//   ['./modules/opngw-push/app.plugin.js', {
//     appGroup: 'group.com.opngw.app',         // App Group of the app and the extension
//     keychainAccessGroup: 'com.opngw.shared', // keychain group, without the team prefix
//     keychainService: 'opngw.shared',         // expo-secure-store `keychainService` of the session
//     sessionKey: 'opngw.session',             // expo-secure-store key of the session
//     sessionFormat: 'single',                 // 'single' {origin, token, …} | 'list' [{origin, token, …}]
//     fetchPath: '/api/v1/app/notifications',
//     ackPath: '/api/v1/app/notifications/ack',
//     extensionName: 'OpngwNotificationService',
//   }]
//
// Idempotent: a second prebuild on an existing ios/ finds the target (by name) and only refreshes
// its build settings and files.

const fs = require('fs');
const path = require('path');
const {
  withEntitlementsPlist,
  withInfoPlist,
  withXcodeProject,
  createRunOncePlugin,
} = require('@expo/config-plugins');
const plist = require('@expo/plist').default ?? require('@expo/plist');

const SOURCE = path.join(__dirname, 'ios-extension', 'NotificationService.swift');
const EMBED_PHASE = 'Embed Foundation Extensions';
const PLUGINS_SUBFOLDER = 13;

function resolveOptions(options = {}) {
  const resolved = {
    appGroup: options.appGroup,
    keychainAccessGroup: options.keychainAccessGroup,
    keychainService: options.keychainService,
    sessionKey: options.sessionKey,
    sessionFormat: options.sessionFormat ?? 'single',
    fetchPath: options.fetchPath ?? '/api/v1/app/notifications',
    ackPath: options.ackPath ?? '/api/v1/app/notifications/ack',
    extensionName: options.extensionName ?? 'OpngwNotificationService',
  };
  for (const key of ['appGroup', 'keychainAccessGroup', 'keychainService', 'sessionKey']) {
    if (typeof resolved[key] !== 'string' || resolved[key].length === 0) {
      throw new Error(`opngw-push: the option "${key}" is required`);
    }
  }
  if (!['single', 'list'].includes(resolved.sessionFormat)) {
    throw new Error('opngw-push: sessionFormat must be "single" or "list"');
  }
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(resolved.extensionName)) {
    throw new Error('opngw-push: extensionName must be a plain identifier');
  }
  return resolved;
}

const keychainGroup = (options) => `$(AppIdentifierPrefix)${options.keychainAccessGroup}`;

function addUnique(list, value) {
  const array = Array.isArray(list) ? [...list] : [];
  if (!array.includes(value)) array.push(value);
  return array;
}

// --- Main app ---------------------------------------------------------------------------------

function withAppEntitlements(config, options) {
  return withEntitlementsPlist(config, (mod) => {
    mod.modResults['com.apple.security.application-groups'] = addUnique(
      mod.modResults['com.apple.security.application-groups'],
      options.appGroup
    );
    // The app's own group first: the first entry is where keychain items without an explicit
    // access group go, and those (every other secure-store item) stay private to the app.
    const own = `$(AppIdentifierPrefix)${mod.ios?.bundleIdentifier}`;
    let groups = Array.isArray(mod.modResults['keychain-access-groups'])
      ? [...mod.modResults['keychain-access-groups']]
      : [];
    if (mod.ios?.bundleIdentifier && !groups.includes(own)) groups = [own, ...groups];
    mod.modResults['keychain-access-groups'] = addUnique(groups, keychainGroup(options));
    return mod;
  });
}

function withAppInfoPlist(config, options) {
  return withInfoPlist(config, (mod) => {
    mod.modResults.OpngwPushKeychainGroup = keychainGroup(options);
    mod.modResults.OpngwPushAppGroup = options.appGroup;
    // For answering "Deny" natively while the app does not run (OpngwPushDeny.swift).
    mod.modResults.OpngwPushKeychainService = options.keychainService;
    mod.modResults.OpngwPushSessionKey = options.sessionKey;
    mod.modResults.OpngwPushSessionFormat = options.sessionFormat;
    return mod;
  });
}

// --- Extension files --------------------------------------------------------------------------

function writeExtensionFiles(projectRoot, config, options) {
  const dir = path.join(projectRoot, options.extensionName);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(SOURCE, path.join(dir, 'NotificationService.swift'));

  const info = {
    CFBundleDevelopmentRegion: '$(DEVELOPMENT_LANGUAGE)',
    CFBundleDisplayName: options.extensionName,
    CFBundleExecutable: '$(EXECUTABLE_NAME)',
    CFBundleIdentifier: '$(PRODUCT_BUNDLE_IDENTIFIER)',
    CFBundleInfoDictionaryVersion: '6.0',
    CFBundleName: '$(PRODUCT_NAME)',
    CFBundlePackageType: '$(PRODUCT_BUNDLE_PACKAGE_TYPE)',
    // The app's own version: App Store Connect rejects an extension whose version differs.
    CFBundleShortVersionString: config.version ?? '1.0.0',
    CFBundleVersion: String(config.ios?.buildNumber ?? '1'),
    NSExtension: {
      NSExtensionPointIdentifier: 'com.apple.usernotifications.service',
      NSExtensionPrincipalClass: '$(PRODUCT_MODULE_NAME).NotificationService',
    },
    OpngwPushKeychainGroup: keychainGroup(options),
    OpngwPushAppGroup: options.appGroup,
    OpngwPushKeychainService: options.keychainService,
    OpngwPushSessionKey: options.sessionKey,
    OpngwPushSessionFormat: options.sessionFormat,
    OpngwPushFetchPath: options.fetchPath,
    OpngwPushAckPath: options.ackPath,
  };
  fs.writeFileSync(path.join(dir, 'Info.plist'), plist.build(info));

  const entitlements = {
    'com.apple.security.application-groups': [options.appGroup],
    'keychain-access-groups': [keychainGroup(options)],
  };
  fs.writeFileSync(path.join(dir, `${options.extensionName}.entitlements`), plist.build(entitlements));
}

// --- Xcode project ----------------------------------------------------------------------------

const unquote = (value) => (typeof value === 'string' ? value.replace(/^"(.*)"$/, '$1') : value);
const isComment = (key) => key.endsWith('_comment');

function section(project, name) {
  const objects = project.hash.project.objects;
  if (!objects[name]) objects[name] = {};
  return objects[name];
}

function findTarget(project, predicate) {
  const targets = section(project, 'PBXNativeTarget');
  for (const uuid of Object.keys(targets)) {
    if (isComment(uuid)) continue;
    if (predicate(targets[uuid])) return { uuid, target: targets[uuid] };
  }
  return null;
}

function buildConfigurations(project, listUuid) {
  const list = section(project, 'XCConfigurationList')[listUuid];
  const configs = section(project, 'XCBuildConfiguration');
  return (list?.buildConfigurations ?? []).map((ref) => configs[ref.value]).filter(Boolean);
}

function extensionBuildSettings(config, options, mainSettings, debug) {
  const team = config.ios?.appleTeamId;
  const bundleId = `${config.ios?.bundleIdentifier}.${options.extensionName}`;
  return {
    APPLICATION_EXTENSION_API_ONLY: 'YES',
    CLANG_ENABLE_MODULES: 'YES',
    CODE_SIGN_ENTITLEMENTS: `"${options.extensionName}/${options.extensionName}.entitlements"`,
    CODE_SIGN_STYLE: 'Automatic',
    CURRENT_PROJECT_VERSION: mainSettings.CURRENT_PROJECT_VERSION ?? '1',
    DEBUG_INFORMATION_FORMAT: debug ? 'dwarf' : '"dwarf-with-dsym"',
    ...(team ? { DEVELOPMENT_TEAM: team } : {}),
    GENERATE_INFOPLIST_FILE: 'NO',
    INFOPLIST_FILE: `"${options.extensionName}/Info.plist"`,
    IPHONEOS_DEPLOYMENT_TARGET:
      mainSettings.IPHONEOS_DEPLOYMENT_TARGET ?? config.ios?.deploymentTarget ?? '15.1',
    LD_RUNPATH_SEARCH_PATHS:
      '"$(inherited) @executable_path/Frameworks @executable_path/../../Frameworks"',
    MARKETING_VERSION: mainSettings.MARKETING_VERSION ?? config.version ?? '1.0',
    PRODUCT_BUNDLE_IDENTIFIER: `"${bundleId}"`,
    PRODUCT_NAME: '"$(TARGET_NAME)"',
    SDKROOT: 'iphoneos',
    SKIP_INSTALL: 'YES',
    SWIFT_EMIT_LOC_STRINGS: 'YES',
    SWIFT_OPTIMIZATION_LEVEL: debug ? '"-Onone"' : '"-O"',
    ...(debug ? { SWIFT_ACTIVE_COMPILATION_CONDITIONS: 'DEBUG' } : { SWIFT_COMPILATION_MODE: 'wholemodule' }),
    SWIFT_VERSION: '5.0',
    TARGETED_DEVICE_FAMILY: mainSettings.TARGETED_DEVICE_FAMILY ?? '"1,2"',
  };
}

function addFileReference(project, filePath, fileType) {
  const uuid = project.generateUuid();
  const refs = section(project, 'PBXFileReference');
  refs[uuid] = {
    isa: 'PBXFileReference',
    lastKnownFileType: fileType,
    path: `"${filePath}"`,
    sourceTree: '"<group>"',
  };
  refs[`${uuid}_comment`] = filePath;
  return uuid;
}

function addBuildFile(project, fileRef, comment, settings) {
  const uuid = project.generateUuid();
  const files = section(project, 'PBXBuildFile');
  files[uuid] = { isa: 'PBXBuildFile', fileRef, fileRef_comment: comment, ...(settings ? { settings } : {}) };
  files[`${uuid}_comment`] = comment;
  return uuid;
}

function addPhase(project, isa, name, files, extra = {}) {
  const uuid = project.generateUuid();
  const phases = section(project, isa);
  phases[uuid] = {
    isa,
    buildActionMask: 2147483647,
    files,
    runOnlyForDeploymentPostprocessing: 0,
    ...extra,
  };
  phases[`${uuid}_comment`] = name;
  return uuid;
}

function createExtensionTarget(project, config, options, main, mainSettings) {
  const name = options.extensionName;

  // Files and their group.
  const swiftRef = addFileReference(project, 'NotificationService.swift', 'sourcecode.swift');
  const plistRef = addFileReference(project, 'Info.plist', 'text.plist.xml');
  const entitlementsRef = addFileReference(project, `${name}.entitlements`, 'text.plist.entitlements');
  const groupUuid = project.generateUuid();
  const groups = section(project, 'PBXGroup');
  groups[groupUuid] = {
    isa: 'PBXGroup',
    children: [
      { value: swiftRef, comment: 'NotificationService.swift' },
      { value: plistRef, comment: 'Info.plist' },
      { value: entitlementsRef, comment: `${name}.entitlements` },
    ],
    path: name,
    sourceTree: '"<group>"',
  };
  groups[`${groupUuid}_comment`] = name;
  const mainGroup = groups[project.getFirstProject().firstProject.mainGroup];
  mainGroup.children.push({ value: groupUuid, comment: name });

  // Product.
  const productRef = project.generateUuid();
  section(project, 'PBXFileReference')[productRef] = {
    isa: 'PBXFileReference',
    explicitFileType: '"wrapper.app-extension"',
    includeInIndex: 0,
    path: `${name}.appex`,
    sourceTree: 'BUILT_PRODUCTS_DIR',
  };
  section(project, 'PBXFileReference')[`${productRef}_comment`] = `${name}.appex`;
  const productsGroupUuid = project.getFirstProject().firstProject.productRefGroup;
  groups[productsGroupUuid]?.children.push({ value: productRef, comment: `${name}.appex` });

  // Build phases.
  const sourcesPhase = addPhase(project, 'PBXSourcesBuildPhase', 'Sources', [
    {
      value: addBuildFile(project, swiftRef, 'NotificationService.swift', undefined),
      comment: 'NotificationService.swift in Sources',
    },
  ]);
  const frameworksPhase = addPhase(project, 'PBXFrameworksBuildPhase', 'Frameworks', []);
  const resourcesPhase = addPhase(project, 'PBXResourcesBuildPhase', 'Resources', []);

  // Configurations.
  const configs = section(project, 'XCBuildConfiguration');
  const configList = { isa: 'XCConfigurationList', buildConfigurations: [], defaultConfigurationIsVisible: 0, defaultConfigurationName: 'Release' };
  for (const configName of ['Debug', 'Release']) {
    const uuid = project.generateUuid();
    configs[uuid] = {
      isa: 'XCBuildConfiguration',
      buildSettings: extensionBuildSettings(config, options, mainSettings, configName === 'Debug'),
      name: configName,
    };
    configs[`${uuid}_comment`] = configName;
    configList.buildConfigurations.push({ value: uuid, comment: configName });
  }
  const configListUuid = project.generateUuid();
  section(project, 'XCConfigurationList')[configListUuid] = configList;
  section(project, 'XCConfigurationList')[`${configListUuid}_comment`] =
    `Build configuration list for PBXNativeTarget "${name}"`;

  // Target.
  const targetUuid = project.generateUuid();
  const targets = section(project, 'PBXNativeTarget');
  targets[targetUuid] = {
    isa: 'PBXNativeTarget',
    buildConfigurationList: configListUuid,
    buildConfigurationList_comment: `Build configuration list for PBXNativeTarget "${name}"`,
    buildPhases: [
      { value: sourcesPhase, comment: 'Sources' },
      { value: frameworksPhase, comment: 'Frameworks' },
      { value: resourcesPhase, comment: 'Resources' },
    ],
    buildRules: [],
    dependencies: [],
    name,
    productName: name,
    productReference: productRef,
    productReference_comment: `${name}.appex`,
    productType: '"com.apple.product-type.app-extension"',
  };
  targets[`${targetUuid}_comment`] = name;

  const projectObject = project.getFirstProject().firstProject;
  projectObject.targets.push({ value: targetUuid, comment: name });
  projectObject.attributes = projectObject.attributes ?? {};
  projectObject.attributes.TargetAttributes = projectObject.attributes.TargetAttributes ?? {};
  projectObject.attributes.TargetAttributes[targetUuid] = {
    CreatedOnToolsVersion: '16.0',
    ...(config.ios?.appleTeamId ? { DevelopmentTeam: config.ios.appleTeamId } : {}),
    ProvisioningStyle: 'Automatic',
  };

  // Dependency of the app on the extension.
  section(project, 'PBXTargetDependency');
  section(project, 'PBXContainerItemProxy');
  project.addTargetDependency(main.uuid, [targetUuid]);

  return { uuid: targetUuid, productRef };
}

/** The app's "Embed Foundation Extensions" phase (created when missing) holds the .appex once. */
function ensureEmbedded(project, main, productRef, name) {
  const phases = section(project, 'PBXCopyFilesBuildPhase');
  const buildFiles = section(project, 'PBXBuildFile');
  let phaseUuid = main.target.buildPhases
    .map((ref) => ref.value)
    .find((uuid) => phases[uuid] && Number(phases[uuid].dstSubfolderSpec) === PLUGINS_SUBFOLDER);
  if (!phaseUuid) {
    phaseUuid = addPhase(project, 'PBXCopyFilesBuildPhase', EMBED_PHASE, [], {
      dstPath: '""',
      dstSubfolderSpec: PLUGINS_SUBFOLDER,
      name: `"${EMBED_PHASE}"`,
    });
    main.target.buildPhases.push({ value: phaseUuid, comment: EMBED_PHASE });
  }
  const phase = phases[phaseUuid];
  const present = phase.files.some((ref) => buildFiles[ref.value]?.fileRef === productRef);
  if (!present) {
    const buildFile = addBuildFile(project, productRef, `${name}.appex`, {
      ATTRIBUTES: ['RemoveHeadersOnCopy'],
    });
    phase.files.push({ value: buildFile, comment: `${name}.appex in ${phases[`${phaseUuid}_comment`] ?? EMBED_PHASE}` });
  }
}

function withExtensionTarget(config, options) {
  return withXcodeProject(config, (mod) => {
    const project = mod.modResults;
    writeExtensionFiles(mod.modRequest.platformProjectRoot, mod, options);

    const main = findTarget(
      project,
      (target) => unquote(target.productType) === 'com.apple.product-type.application'
    );
    if (!main) throw new Error('opngw-push: no application target in the Xcode project');
    const mainConfigs = buildConfigurations(project, main.target.buildConfigurationList);
    const mainSettings = (mainConfigs.find((c) => c.name === 'Release') ?? mainConfigs[0])?.buildSettings ?? {};

    let extension = findTarget(project, (target) => unquote(target.name) === options.extensionName);
    if (extension) {
      // Refresh the settings (team, deployment target, bundle id may have changed).
      for (const buildConfig of buildConfigurations(project, extension.target.buildConfigurationList)) {
        buildConfig.buildSettings = extensionBuildSettings(
          mod,
          options,
          mainSettings,
          buildConfig.name === 'Debug'
        );
      }
      extension = { uuid: extension.uuid, productRef: extension.target.productReference };
      const dependencies = section(project, 'PBXTargetDependency');
      const linked = main.target.dependencies.some(
        (ref) => dependencies[ref.value]?.target === extension.uuid
      );
      if (!linked) project.addTargetDependency(main.uuid, [extension.uuid]);
    } else {
      extension = createExtensionTarget(project, mod, options, main, mainSettings);
    }
    ensureEmbedded(project, main, extension.productRef, options.extensionName);
    return mod;
  });
}

/** Lets EAS Build provision the extension's App ID and profile alongside the app's. */
function withEasAppExtension(config, options) {
  const bundleIdentifier = `${config.ios?.bundleIdentifier}.${options.extensionName}`;
  const extra = (config.extra = config.extra ?? {});
  const eas = (extra.eas = extra.eas ?? {});
  const build = (eas.build = eas.build ?? {});
  const experimental = (build.experimental = build.experimental ?? {});
  const ios = (experimental.ios = experimental.ios ?? {});
  const extensions = (ios.appExtensions = ios.appExtensions ?? []);
  if (!extensions.some((entry) => entry.targetName === options.extensionName)) {
    extensions.push({
      targetName: options.extensionName,
      bundleIdentifier,
      entitlements: {
        'com.apple.security.application-groups': [options.appGroup],
        'keychain-access-groups': [keychainGroup(options)],
      },
    });
  }
  return config;
}

function withOpngwPush(config, rawOptions) {
  const options = resolveOptions(rawOptions);
  config = withEasAppExtension(config, options);
  config = withAppEntitlements(config, options);
  config = withAppInfoPlist(config, options);
  config = withExtensionTarget(config, options);
  return config;
}

module.exports = createRunOncePlugin(withOpngwPush, 'opngw-push', '1.0.0');
