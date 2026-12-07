import ExpoModulesCore
import UIKit
import UserNotifications

// APNs push without Expo's push service: the raw device token with the APNs environment of this
// build, notification categories with their actions, and (once the app answers notifications
// itself) taps and foreground notifications as events. The server sends straight to APNs.

/** Hands the device token from the app delegate to whoever asked for it. */
final class PushTokenCenter {
  static let shared = PushTokenCenter()
  private let lock = NSLock()
  private var waiting: [Promise] = []

  func wait(_ promise: Promise) {
    lock.lock()
    waiting.append(promise)
    lock.unlock()
  }

  private func drain() -> [Promise] {
    lock.lock()
    defer { lock.unlock() }
    let all = waiting
    waiting.removeAll()
    return all
  }

  func didRegister(_ token: Data) {
    let hex = token.map { String(format: "%02x", $0) }.joined()
    let payload: [String: Any] = [
      "token": hex,
      "environment": PushTokenCenter.environment(),
      "bundleId": Bundle.main.bundleIdentifier ?? "",
    ]
    drain().forEach { $0.resolve(payload) }
  }

  func didFail(_ error: Error) {
    drain().forEach { $0.reject("ERR_APNS_REGISTRATION", error.localizedDescription) }
  }

  /**
   `sandbox` or `production`: the `aps-environment` of the embedded provisioning profile
   (development builds), `production` without one (App Store and TestFlight).
   */
  static func environment() -> String {
    guard
      let url = Bundle.main.url(forResource: "embedded", withExtension: "mobileprovision"),
      let data = try? Data(contentsOf: url),
      let text = String(data: data, encoding: .isoLatin1),
      let start = text.range(of: "<?xml"),
      let end = text.range(of: "</plist>"),
      let plist = try? PropertyListSerialization.propertyList(
        from: Data(text[start.lowerBound..<end.upperBound].utf8), format: nil
      ) as? [String: Any],
      let entitlements = plist["Entitlements"] as? [String: Any],
      let aps = entitlements["aps-environment"] as? String
    else { return "production" }
    return aps == "development" ? "sandbox" : "production"
  }
}

public class OpngwPushAppDelegateSubscriber: ExpoAppDelegateSubscriber {
  public func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    OpngwPushDeny.install()
    return true
  }

  public func application(
    _ application: UIApplication,
    didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data
  ) {
    PushTokenCenter.shared.didRegister(deviceToken)
  }

  public func application(
    _ application: UIApplication,
    didFailToRegisterForRemoteNotificationsWithError error: any Error
  ) {
    PushTokenCenter.shared.didFail(error)
  }
}

public class OpngwPushModule: Module {
  private var delegate: NotificationDelegate?

  public func definition() -> ModuleDefinition {
    Name("OpngwPush")

    Events(
      "onResponse", "onNotification",
      "onLiveActivityToken", "onActivityStarted", "onActivityToken"
    )

    OnCreate {
      LiveActivityCenter.shared.module = self
      LiveActivityCenter.shared.start()
    }

    /// `$(AppIdentifierPrefix)<keychainAccessGroup>` as resolved at build time (app.plugin.js), or null.
    Constant("sharedKeychainGroup") { () -> String? in
      OpngwPushModule.infoString("OpngwPushKeychainGroup")
    }

    /// The App Group shared with the Notification Service Extension, or null.
    Constant("appGroup") { () -> String? in
      OpngwPushModule.infoString("OpngwPushAppGroup")
    }

    /// `granted`, `denied`, `provisional` or `notDetermined`.
    AsyncFunction("getStatusAsync") { (promise: Promise) in
      UNUserNotificationCenter.current().getNotificationSettings { settings in
        promise.resolve(OpngwPushModule.status(settings.authorizationStatus))
      }
    }

    /// Asks for alerts, sounds and badges; resolves the resulting status.
    AsyncFunction("requestAsync") { (promise: Promise) in
      UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { _, _ in
        UNUserNotificationCenter.current().getNotificationSettings { settings in
          promise.resolve(OpngwPushModule.status(settings.authorizationStatus))
        }
      }
    }

    /// Registers with APNs; resolves `{ token, environment, bundleId }`.
    AsyncFunction("registerAsync") { (promise: Promise) in
      PushTokenCenter.shared.wait(promise)
      DispatchQueue.main.async {
        UIApplication.shared.registerForRemoteNotifications()
      }
    }

    AsyncFunction("unregisterAsync") {
      await MainActor.run { UIApplication.shared.unregisterForRemoteNotifications() }
    }

    /// Replaces the app's categories: `[{ id, actions: [{ id, title, destructive?, authenticationRequired?, foreground? }] }]`.
    Function("setCategories") { (categories: [[String: Any]]) in
      let made: [UNNotificationCategory] = categories.compactMap { category in
        guard let id = category["id"] as? String else { return nil }
        let actions: [UNNotificationAction] = ((category["actions"] as? [[String: Any]]) ?? []).compactMap { action in
          guard let actionId = action["id"] as? String, let title = action["title"] as? String else { return nil }
          var options: UNNotificationActionOptions = []
          if action["destructive"] as? Bool == true { options.insert(.destructive) }
          if action["authenticationRequired"] as? Bool == true { options.insert(.authenticationRequired) }
          if action["foreground"] as? Bool == true { options.insert(.foreground) }
          return UNNotificationAction(identifier: actionId, title: title, options: options)
        }
        return UNNotificationCategory(identifier: id, actions: actions, intentIdentifiers: [])
      }
      UNUserNotificationCenter.current().setNotificationCategories(Set(made))
    }

    /// The latest push-to-start token of sign-in Live Activities as hex (iOS 17.2+), or null.
    AsyncFunction("liveActivityToken") { () -> String? in
      LiveActivityCenter.shared.liveActivityToken()
    }

    /// The running sign-in Live Activities: `[{ activityId, pushToken?, status, expiresAt, active }]`.
    Function("liveActivities") { () -> [[String: Any]] in
      LiveActivityCenter.shared.activities()
    }

    /// Ends every sign-in Live Activity with the final `status`; resolves how many.
    AsyncFunction("endAll") { (status: String) async -> Int in
      await LiveActivityCenter.shared.endAll(status: status, onlyExpired: false)
    }

    /// Ends the sign-in Live Activities whose request expired; resolves how many.
    AsyncFunction("endExpired") { () async -> Int in
      await LiveActivityCenter.shared.endAll(status: "expired", onlyExpired: true)
    }

    /**
     Makes this module the notification center's delegate, so taps and foreground notifications
     arrive as `onResponse` and `onNotification`. Not called while expo-notifications is installed,
     which is the delegate then.
     */
    Function("handleNotifications") {
      let delegate = NotificationDelegate(module: self)
      self.delegate = delegate
      UNUserNotificationCenter.current().delegate = delegate
    }
  }

  /// A non-empty Info.plist string whose build settings were expanded, else nil.
  static func infoString(_ key: String) -> String? {
    guard let value = Bundle.main.object(forInfoDictionaryKey: key) as? String,
      !value.isEmpty, !value.contains("$(")
    else { return nil }
    return value
  }

  static func status(_ status: UNAuthorizationStatus) -> String {
    switch status {
    case .authorized, .ephemeral: return "granted"
    case .provisional: return "provisional"
    case .denied: return "denied"
    default: return "notDetermined"
    }
  }

  static func payload(_ notification: UNNotification) -> [String: Any] {
    let content = notification.request.content
    return [
      "id": notification.request.identifier,
      "category": content.categoryIdentifier,
      "title": content.title,
      "body": content.body,
      "data": content.userInfo.reduce(into: [String: Any]()) { result, entry in
        if let key = entry.key as? String, key != "aps" { result[key] = entry.value }
      },
    ]
  }
}

final class NotificationDelegate: NSObject, UNUserNotificationCenterDelegate {
  weak var module: OpngwPushModule?

  init(module: OpngwPushModule) {
    self.module = module
  }

  func userNotificationCenter(
    _ center: UNUserNotificationCenter,
    willPresent notification: UNNotification,
    withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
  ) {
    module?.sendEvent("onNotification", OpngwPushModule.payload(notification))
    completionHandler([.banner, .list])
  }

  func userNotificationCenter(
    _ center: UNUserNotificationCenter,
    didReceive response: UNNotificationResponse,
    withCompletionHandler completionHandler: @escaping () -> Void
  ) {
    var payload = OpngwPushModule.payload(response.notification)
    payload["action"] = response.actionIdentifier == UNNotificationDefaultActionIdentifier
      ? "default" : response.actionIdentifier
    module?.sendEvent("onResponse", payload)
    completionHandler()
  }
}
