import ActivityKit
import Foundation

// Live Activities of sign-in requests (SignInActivity.swift). The server starts them with a
// push-to-start push (iOS 17.2+) and ends them with an "end" push; the app only
//   - observes the push-to-start token and hands it to JavaScript (registered with the server),
//   - observes started activities and their update tokens (reported per challenge),
//   - ends them itself once it knows the request is answered or expired.
// Tokens are never logged.

extension Data {
  var opngwHex: String { map { String(format: "%02x", $0) }.joined() }
}

final class LiveActivityCenter: @unchecked Sendable {
  static let shared = LiveActivityCenter()

  /// Receives the events; set when the module is created.
  weak var module: OpngwPushModule?

  private let lock = NSLock()
  private var started = false
  private var observed = Set<String>()
  private var startToken: String?

  /// Starts observing once per process (tokens arrive only while someone listens).
  func start() {
    lock.lock()
    if started {
      lock.unlock()
      return
    }
    started = true
    lock.unlock()

    if #available(iOS 17.2, *) {
      Task { [weak self] in
        for await data in Activity<SignInActivity>.pushToStartTokenUpdates {
          let hex = data.opngwHex
          self?.setStartToken(hex)
          self?.send("onLiveActivityToken", ["token": hex])
        }
      }
    }
    for activity in Activity<SignInActivity>.activities { observe(activity) }
    Task { [weak self] in
      for await activity in Activity<SignInActivity>.activityUpdates {
        self?.observe(activity)
      }
    }
  }

  /// The latest push-to-start token as hex (iOS 17.2+), or nil.
  func liveActivityToken() -> String? {
    guard #available(iOS 17.2, *) else { return nil }
    lock.lock()
    let known = startToken
    lock.unlock()
    return known ?? Activity<SignInActivity>.pushToStartToken?.opngwHex
  }

  /// The running activities: `[{ activityId, pushToken?, status, expiresAt }]` (expiresAt in unix seconds).
  func activities() -> [[String: Any]] {
    Activity<SignInActivity>.activities.map { activity in
      var entry: [String: Any] = [
        "activityId": activity.id,
        "status": activity.content.state.status,
        "expiresAt": activity.content.state.expires_at,
        "active": activity.activityState == .active || activity.activityState == .stale,
      ]
      if let token = activity.pushToken { entry["pushToken"] = token.opngwHex }
      return entry
    }
  }

  /**
   Ends the activities with the final `status`; only those whose `expires_at` passed when
   `onlyExpired`. Answered requests leave the screen at once, others when the system decides.
   Returns how many were ended.
   */
  func endAll(status: String, onlyExpired: Bool) async -> Int {
    let now = Date().timeIntervalSince1970
    var count = 0
    for activity in Activity<SignInActivity>.activities {
      guard activity.activityState == .active || activity.activityState == .stale else { continue }
      let state = activity.content.state
      if onlyExpired && state.expires_at > now { continue }
      let final = SignInActivity.ContentState(expires_at: state.expires_at, status: status)
      let answered = status == "approved" || status == "denied"
      await activity.end(
        ActivityContent(state: final, staleDate: nil),
        dismissalPolicy: answered ? .immediate : .default
      )
      count += 1
    }
    return count
  }

  private func setStartToken(_ hex: String) {
    lock.lock()
    startToken = hex
    lock.unlock()
  }

  private func observe(_ activity: Activity<SignInActivity>) {
    lock.lock()
    let fresh = observed.insert(activity.id).inserted
    lock.unlock()
    guard fresh else { return }

    var payload: [String: Any] = ["activityId": activity.id]
    if let token = activity.pushToken { payload["pushToken"] = token.opngwHex }
    send("onActivityStarted", payload)

    let id = activity.id
    Task { [weak self] in
      for await data in activity.pushTokenUpdates {
        self?.send("onActivityToken", ["activityId": id, "token": data.opngwHex])
      }
    }
  }

  private func send(_ event: String, _ body: [String: Any]) {
    DispatchQueue.main.async { [weak self] in
      self?.module?.sendEvent(event, body)
    }
  }
}
