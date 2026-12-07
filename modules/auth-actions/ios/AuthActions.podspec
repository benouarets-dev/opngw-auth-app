Pod::Spec.new do |s|
  s.name           = 'AuthActions'
  s.version        = '1.0.0'
  s.summary        = 'Authenticator: answers "Deny" on a sign-in notification natively, also when the app was not running'
  s.description    = s.summary
  s.license        = 'AGPL-3.0-only'
  s.author         = 'opngw'
  s.homepage       = 'https://opngw.com'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.dependency 'ExpoNotifications'

  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '**/*.swift'
end
