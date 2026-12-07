import Foundation
import Security
import UserNotifications

// Notification Service Extension of modules/opngw-push (copied into the app by app.plugin.js).
//
// Pushes arrive content-free ("New activity", mutable-content: 1). This extension reads the app's
// session(s) from the shared keychain, asks each session's server for its open notifications
// (GET <origin><fetchPath>), shows the newest one in place of the generic alert and acknowledges
// it (POST <origin><ackPath>, best effort). On any failure or timeout the original content is
// delivered unchanged. Everything app-specific comes from this extension's Info.plist, which the
// config plugin writes; nothing here knows which app it is part of. Tokens and content are never
// logged.

private struct PushConfig {
  let keychainGroup: String?
  let keychainService: String
  let sessionKey: String
  /// `single` (one JSON object) or `list` (a JSON array of them).
  let sessionFormat: String
  let fetchPath: String
  let ackPath: String

  static func load(_ bundle: Bundle = .main) -> PushConfig? {
    let info = bundle.infoDictionary ?? [:]
    func string(_ key: String) -> String? {
      guard let value = info[key] as? String, !value.isEmpty else { return nil }
      return value
    }
    guard let service = string("OpngwPushKeychainService"), let key = string("OpngwPushSessionKey") else {
      return nil
    }
    // An unexpanded `$(AppIdentifierPrefix)…` means the build did not resolve it; searching without
    // a group still finds items in every group the extension is entitled to.
    let group = string("OpngwPushKeychainGroup").flatMap { $0.contains("$(") ? nil : $0 }
    return PushConfig(
      keychainGroup: group,
      keychainService: service,
      sessionKey: key,
      sessionFormat: string("OpngwPushSessionFormat") ?? "single",
      fetchPath: string("OpngwPushFetchPath") ?? "/api/v1/app/notifications",
      ackPath: string("OpngwPushAckPath") ?? "/api/v1/app/notifications/ack"
    )
  }
}

private struct PushSession {
  let origin: String
  let token: String
}

private struct ServerNotification {
  let id: String
  /// The id exactly as the server sent it (string or number), for the acknowledgement.
  let rawId: Any
  let title: String
  let body: String
  let category: String
  let data: [String: Any]
  let createdAt: Date?
  /// Position in the server's answer (newest first), the tie-breaker without `created_at`.
  let rank: Int
  let session: PushSession
}

class NotificationService: UNNotificationServiceExtension {
  /** Per request; the whole run stays well inside the system's ~30 s. */
  private static let requestTimeout: TimeInterval = 8
  private static let deadline: TimeInterval = 20

  private let lock = NSLock()
  private var contentHandler: ((UNNotificationContent) -> Void)?
  private var original: UNNotificationContent?
  private var bestAttempt: UNMutableNotificationContent?
  private var session: URLSession?

  override func didReceive(
    _ request: UNNotificationRequest,
    withContentHandler contentHandler: @escaping (UNNotificationContent) -> Void
  ) {
    lock.lock()
    self.contentHandler = contentHandler
    self.original = request.content
    self.bestAttempt = request.content.mutableCopy() as? UNMutableNotificationContent
    lock.unlock()

    guard let config = PushConfig.load() else { return deliverOriginal() }
    let sessions = NotificationService.readSessions(config)
    guard !sessions.isEmpty else { return deliverOriginal() }

    let configuration = URLSessionConfiguration.ephemeral
    configuration.timeoutIntervalForRequest = NotificationService.requestTimeout
    configuration.timeoutIntervalForResource = NotificationService.requestTimeout
    configuration.requestCachePolicy = .reloadIgnoringLocalCacheData
    configuration.httpCookieStorage = nil
    configuration.urlCache = nil
    let urlSession = URLSession(configuration: configuration)
    lock.lock()
    self.session = urlSession
    lock.unlock()

    // Overall deadline: whatever is ready by then (the generic content unless a notification was
    // chosen and only its acknowledgement is outstanding).
    DispatchQueue.global().asyncAfter(deadline: .now() + NotificationService.deadline) { [weak self] in
      self?.finish { $0.bestAttempt ?? $0.original }
    }

    let group = DispatchGroup()
    let results = NSLock()
    var found: [ServerNotification] = []
    for session in sessions {
      group.enter()
      NotificationService.fetch(session, config: config, using: urlSession) { notification in
        if let notification {
          results.lock()
          found.append(notification)
          results.unlock()
        }
        group.leave()
      }
    }

    group.notify(queue: .global()) { [weak self] in
      guard let self else { return }
      results.lock()
      let candidates = found
      results.unlock()
      guard let chosen = NotificationService.newest(candidates) else { return self.deliverOriginal() }
      self.prepare(chosen)
      NotificationService.acknowledge(chosen, config: config, using: urlSession) {
        self.finish { $0.bestAttempt ?? $0.original }
      }
    }
  }

  override func serviceExtensionTimeWillExpire() {
    lock.lock()
    let handler = contentHandler
    let content = bestAttempt ?? original
    contentHandler = nil
    session?.invalidateAndCancel()
    lock.unlock()
    if let handler, let content { handler(content) }
  }

  // MARK: - Delivery (exactly once)

  private func deliverOriginal() {
    finish { $0.original }
  }

  /// Makes `bestAttempt` the server's notification; delivered once acknowledged (or at expiry).
  private func prepare(_ notification: ServerNotification) {
    lock.lock()
    defer { lock.unlock() }
    guard contentHandler != nil,
      let content = original?.mutableCopy() as? UNMutableNotificationContent
    else { return }
    content.title = notification.title
    content.body = notification.body
    content.categoryIdentifier = notification.category
    var fields: [String: Any] = notification.data
    fields["kind"] = notification.category
    fields["notification"] = notification.id
    fields["origin"] = notification.session.origin
    var info = content.userInfo
    for (key, value) in fields { info[key] = value }
    // expo-notifications hands a remote push's `userInfo["body"]` to JS as `content.data`; the same
    // fields go there too, so apps using it see them.
    var body = info["body"] as? [String: Any] ?? [:]
    for (key, value) in fields { body[key] = value }
    info["body"] = body
    content.userInfo = info
    bestAttempt = content
  }

  private func finish(_ make: (NotificationService) -> UNNotificationContent?) {
    lock.lock()
    guard let handler = contentHandler else {
      lock.unlock()
      return
    }
    contentHandler = nil
    let content = make(self)
    session?.finishTasksAndInvalidate()
    lock.unlock()
    if let content { handler(content) }
  }

  // MARK: - Keychain

  /// The item expo-secure-store writes for `setItemAsync(key, value, { keychainService, accessGroup })`.
  private static func readSessions(_ config: PushConfig) -> [PushSession] {
    let account = Data(config.sessionKey.utf8)
    var query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: "\(config.keychainService):no-auth",
      kSecAttrGeneric as String: account,
      kSecAttrAccount as String: account,
      kSecMatchLimit as String: kSecMatchLimitOne,
      kSecReturnData as String: true,
    ]
    if let group = config.keychainGroup { query[kSecAttrAccessGroup as String] = group }

    var result: AnyObject?
    guard
      SecItemCopyMatching(query as CFDictionary, &result) == errSecSuccess,
      let data = result as? Data,
      let json = try? JSONSerialization.jsonObject(with: data)
    else { return [] }

    let entries: [[String: Any]]
    if config.sessionFormat == "list" {
      entries = (json as? [[String: Any]]) ?? []
    } else {
      entries = (json as? [String: Any]).map { [$0] } ?? []
    }
    return entries.compactMap { entry in
      guard
        let origin = entry["origin"] as? String,
        let token = entry["token"] as? String, !token.isEmpty,
        let url = URL(string: origin), let scheme = url.scheme?.lowercased(),
        scheme == "https" || scheme == "http", url.host != nil
      else { return nil }
      var trimmed = origin
      while trimmed.hasSuffix("/") { trimmed.removeLast() }
      return PushSession(origin: trimmed, token: token)
    }
  }

  // MARK: - Server

  private static func request(_ session: PushSession, path: String) -> URLRequest? {
    guard let url = URL(string: session.origin + (path.hasPrefix("/") ? path : "/" + path)) else { return nil }
    var request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: requestTimeout)
    request.setValue("Bearer \(session.token)", forHTTPHeaderField: "Authorization")
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    return request
  }

  /// The newest open notification of one session, or nil.
  private static func fetch(
    _ session: PushSession,
    config: PushConfig,
    using urlSession: URLSession,
    completion: @escaping (ServerNotification?) -> Void
  ) {
    guard var request = request(session, path: config.fetchPath) else { return completion(nil) }
    request.httpMethod = "GET"
    urlSession.dataTask(with: request) { data, response, error in
      guard
        error == nil,
        let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode),
        let data,
        let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
        let list = json["notifications"] as? [[String: Any]]
      else { return completion(nil) }
      for (rank, item) in list.enumerated() {
        if let notification = parse(item, rank: rank, session: session) { return completion(notification) }
      }
      completion(nil)
    }.resume()
  }

  private static func parse(_ item: [String: Any], rank: Int, session: PushSession) -> ServerNotification? {
    let id: String
    if let text = item["id"] as? String, !text.isEmpty {
      id = text
    } else if let number = item["id"] as? NSNumber {
      id = number.stringValue
    } else {
      return nil
    }
    guard let title = item["title"] as? String, let body = item["body"] as? String else { return nil }
    let category = (item["category"] as? String) ?? ""
    let data = (sanitize(item["data"]) as? [String: Any]) ?? [:]
    let createdAt = (item["created_at"] as? String).flatMap(parseDate)
    return ServerNotification(
      id: id, rawId: item["id"] as Any, title: title, body: body, category: category, data: data,
      createdAt: createdAt, rank: rank, session: session
    )
  }

  /// Newest by `created_at`; without dates, the server's own order (first answer wins).
  private static func newest(_ candidates: [ServerNotification]) -> ServerNotification? {
    candidates.max { a, b in
      switch (a.createdAt, b.createdAt) {
      case let (x?, y?) where x != y: return x < y
      case (nil, _?): return true
      case (_?, nil): return false
      default: return a.rank > b.rank
      }
    }
  }

  /// Best effort: whatever the answer, `done` runs once.
  private static func acknowledge(
    _ notification: ServerNotification,
    config: PushConfig,
    using urlSession: URLSession,
    done: @escaping () -> Void
  ) {
    guard
      var request = request(notification.session, path: config.ackPath),
      let body = try? JSONSerialization.data(withJSONObject: ["ids": [notification.rawId]])
    else { return done() }
    request.httpMethod = "POST"
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    request.httpBody = body
    urlSession.dataTask(with: request) { _, _, _ in done() }.resume()
  }

  // MARK: - Helpers

  private static func parseDate(_ text: String) -> Date? {
    let fractional = ISO8601DateFormatter()
    fractional.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
    if let date = fractional.date(from: text) { return date }
    return ISO8601DateFormatter().date(from: text)
  }

  /// JSON as property-list values: userInfo must not carry NSNull.
  private static func sanitize(_ value: Any?) -> Any? {
    switch value {
    case let dictionary as [String: Any]:
      return dictionary.reduce(into: [String: Any]()) { result, entry in
        if let clean = sanitize(entry.value) { result[entry.key] = clean }
      }
    case let array as [Any]:
      return array.compactMap { sanitize($0) }
    case is NSNull, nil:
      return nil
    default:
      return value
    }
  }
}
