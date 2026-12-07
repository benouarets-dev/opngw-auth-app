Pod::Spec.new do |s|
  s.name           = 'OpngwPush'
  s.version        = '1.0.0'
  s.summary        = 'APNs push for the opngw app: the raw device token, categories and taps, without Expo push'
  s.description    = s.summary
  s.license        = 'AGPL-3.0-only'
  s.author         = 'opngw'
  s.homepage       = 'https://opngw.com'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  # Answers "Deny" on a sign-in notification beside expo-notifications' own delegate.
  s.dependency 'ExpoNotifications'

  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '**/*.swift'
end
