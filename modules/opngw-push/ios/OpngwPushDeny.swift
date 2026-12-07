import ExpoModulesCore
import ExpoNotifications
import UIKit
import UserNotifications

// "Deny" on a sign-in notification, answered natively: the action does not open the app, so iOS
// wakes it in the background (also when it was not running) with a short time to run. JavaScript
// may not be loaded by then, so the request is sent here in a background task with the session
// from the keychain group shared with the notification extension (the plugin's options in the
// app's Info.plist). If it fails, a local notification asks to open the app.

private let denyAction = "mfa.deny"

enum OpngwPushDeny {
  /// Adds the delegate beside expo-notifications' own (it stays the notification center delegate).
  static func install() {
    NotificationCenterManager.shared.addDelegate(DenyDelegate.shared)
  }
}

final class DenyDelegate: NSObject, ExpoNotifications.NotificationDelegate {
  static let shared = DenyDelegate()

  func didReceive(_ response: UNNotificationResponse, completionHandler: @escaping () -> Void) -> Bool {
    guard response.actionIdentifier == denyAction else { return false }
    let info = response.notification.request.content.userInfo
    let body = info["body"] as? [String: Any]
    let origin = (info["origin"] as? String) ?? (body?["origin"] as? String)
    let challenge = (info["challenge"] as? String) ?? (body?["challenge"] as? String)
    guard let origin, let challenge else { return false }
    DenyDelegate.deny(origin: origin, challenge: challenge)
    // Not marked handled: the JavaScript listener still learns of it (and leaves Deny to this).
    return false
  }

  private static func deny(origin: String, challenge: String) {
    var task: UIBackgroundTaskIdentifier = .invalid
    let finish = {
      if task != .invalid {
        UIApplication.shared.endBackgroundTask(task)
        task = .invalid
      }
    }
    task = UIApplication.shared.beginBackgroundTask(withName: "deny-sign-in", expirationHandler: finish)

    guard
      let token = token(for: origin),
      let id = challenge.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed),
      let url = URL(string: "\(origin)/api/v1/app/mfa/challenges/\(id)/deny")
    else {
      couldNotDeny()
      finish()
      return
    }
    var request = URLRequest(url: url, timeoutInterval: 20)
    request.httpMethod = "POST"
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
    request.httpBody = try? JSONSerialization.data(withJSONObject: ["report": false])
    URLSession.shared.dataTask(with: request) { _, response, error in
      let status = (response as? HTTPURLResponse)?.statusCode ?? 0
      if error != nil || !(200..<300).contains(status) { couldNotDeny() }
      finish()
    }.resume()
  }

  private static func info(_ key: String) -> String? {
    guard let value = Bundle.main.object(forInfoDictionaryKey: key) as? String,
      !value.isEmpty, !value.contains("$(")
    else { return nil }
    return value
  }

  /// The session token for `origin` from the shared keychain item (one session or a list).
  private static func token(for origin: String) -> String? {
    guard let service = info("OpngwPushKeychainService"), let key = info("OpngwPushSessionKey")
    else { return nil }
    let account = Data(key.utf8)
    var query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: "\(service):no-auth",
      kSecAttrGeneric as String: account,
      kSecAttrAccount as String: account,
      kSecMatchLimit as String: kSecMatchLimitOne,
      kSecReturnData as String: true,
    ]
    if let group = info("OpngwPushKeychainGroup") { query[kSecAttrAccessGroup as String] = group }
    var result: AnyObject?
    guard SecItemCopyMatching(query as CFDictionary, &result) == errSecSuccess,
      let data = result as? Data,
      let json = try? JSONSerialization.jsonObject(with: data)
    else { return nil }
    let sessions: [[String: Any]] =
      (json as? [[String: Any]]) ?? ((json as? [String: Any]).map { [$0] } ?? [])
    let entry = sessions.first { ($0["origin"] as? String) == origin }
    guard let token = entry?["token"] as? String, !token.isEmpty else { return nil }
    return token
  }

  /// Tells the person the sign-in is still open, so they answer it in the app.
  private static func couldNotDeny() {
    let name =
      (Bundle.main.object(forInfoDictionaryKey: "CFBundleDisplayName") as? String)
      ?? (Bundle.main.object(forInfoDictionaryKey: "CFBundleName") as? String) ?? "the app"
    let content = UNMutableNotificationContent()
    content.title = "Couldn’t deny the sign-in"
    content.body = "Open \(name) to answer it."
    content.sound = .default
    let request = UNNotificationRequest(
      identifier: "deny-failed-\(UUID().uuidString)", content: content, trigger: nil)
    UNUserNotificationCenter.current().add(request)
  }
}
