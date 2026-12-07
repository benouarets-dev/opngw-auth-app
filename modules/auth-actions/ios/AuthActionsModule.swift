import ExpoModulesCore
import ExpoNotifications
import UIKit
import UserNotifications

// "Deny" on a sign-in notification, answered natively: the action does not open the app, so iOS
// wakes it in the background (also when it was not running) with a short time to run. JavaScript
// may not be loaded by then and expo-notifications completes the response at once, so the request
// is sent here with a background task, using the connection from the keychain group the app shares
// with its notification extension. If it fails, a local notification asks to open the app.

/// The keychain item the app writes its connections to (src/lib/opngw.ts, app.json plugin options).
private let keychainService = "auth.shared"
private let sessionKey = "auth.opngw"
private let denyAction = "mfa.deny"

public class AuthActionsModule: Module {
  public func definition() -> ModuleDefinition {
    Name("AuthActions")
  }
}

public class AuthActionsAppDelegateSubscriber: ExpoAppDelegateSubscriber {
  public func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    NotificationCenterManager.shared.addDelegate(DenyDelegate.shared)
    return true
  }
}

final class DenyDelegate: NSObject, NotificationDelegate {
  static let shared = DenyDelegate()

  func didReceive(_ response: UNNotificationResponse, completionHandler: @escaping () -> Void) -> Bool {
    guard response.actionIdentifier == denyAction else { return false }
    let info = response.notification.request.content.userInfo
    let body = info["body"] as? [String: Any]
    let origin = (info["origin"] as? String) ?? (body?["origin"] as? String)
    let challenge = (info["challenge"] as? String) ?? (body?["challenge"] as? String)
    guard let origin, let challenge else { return false }
    DenyDelegate.deny(origin: origin, challenge: challenge)
    // Not marked handled: the JavaScript listener still learns of it (and leaves it to us).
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
      let session = session(for: origin),
      let id = challenge.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed),
      let url = URL(string: "\(session.api)/app/mfa/challenges/\(id)/deny")
    else {
      couldNotDeny()
      finish()
      return
    }
    var request = URLRequest(url: url, timeoutInterval: 20)
    request.httpMethod = "POST"
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    request.setValue("Bearer \(session.token)", forHTTPHeaderField: "Authorization")
    request.httpBody = try? JSONSerialization.data(withJSONObject: ["report": false])
    URLSession.shared.dataTask(with: request) { _, response, error in
      let status = (response as? HTTPURLResponse)?.statusCode ?? 0
      if error != nil || !(200..<300).contains(status) { couldNotDeny() }
      finish()
    }.resume()
  }

  /// The connection of `origin` from the shared keychain: its API (with /api/v1) and token.
  private static func session(for origin: String) -> (api: String, token: String)? {
    let account = Data(sessionKey.utf8)
    var query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: "\(keychainService):no-auth",
      kSecAttrGeneric as String: account,
      kSecAttrAccount as String: account,
      kSecMatchLimit as String: kSecMatchLimitOne,
      kSecReturnData as String: true,
    ]
    if let group = Bundle.main.object(forInfoDictionaryKey: "OpngwPushKeychainGroup") as? String,
      !group.isEmpty, !group.contains("$(")
    {
      query[kSecAttrAccessGroup as String] = group
    }
    var result: AnyObject?
    guard
      SecItemCopyMatching(query as CFDictionary, &result) == errSecSuccess,
      let data = result as? Data,
      let list = (try? JSONSerialization.jsonObject(with: data)) as? [[String: Any]],
      let entry = list.first(where: { ($0["origin"] as? String) == origin }),
      let token = entry["token"] as? String, !token.isEmpty
    else { return nil }
    let api = (entry["api"] as? String) ?? "\(origin)/api/v1"
    return (api, token)
  }

  /// Tells the person the sign-in is still open, so they answer it in the app.
  private static func couldNotDeny() {
    let content = UNMutableNotificationContent()
    content.title = "Couldn’t deny the sign-in"
    content.body = "Open Authenticator to answer it."
    content.sound = .default
    let request = UNNotificationRequest(
      identifier: "deny-failed-\(UUID().uuidString)", content: content, trigger: nil)
    UNUserNotificationCenter.current().add(request)
  }
}
