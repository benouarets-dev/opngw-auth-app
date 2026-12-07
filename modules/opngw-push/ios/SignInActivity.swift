import ActivityKit
import Foundation

// The Live Activity of an open sign-in request. Compiled into the module (to observe, report and
// end activities) and, as a copy written by app.plugin.js, into the widget extension that draws
// it. The server starts it with a push-to-start push whose "attributes-type" is this struct's
// name, so the name and the snake_case field names are a contract with the server:
//
//   attributes:    { "surface": "console" | "platform" | null, "host": "…" | null }
//   content-state: { "expires_at": <unix seconds>, "status": "pending" | "approved" | "denied" | "expired" }
//
// `expires_at` is kept as plain seconds: ActivityKit decodes the push with a default JSONDecoder,
// whose Date strategy counts from 2001, not 1970.
struct SignInActivity: ActivityAttributes {
  struct ContentState: Codable, Hashable {
    /// Unix seconds.
    var expires_at: Double
    /// `pending`, `approved`, `denied` or `expired`.
    var status: String

    enum CodingKeys: String, CodingKey {
      case expires_at
      case status
    }

    init(expires_at: Double, status: String) {
      self.expires_at = expires_at
      self.status = status
    }

    var expiresAt: Date { Date(timeIntervalSince1970: expires_at) }
    var isPending: Bool { status == "pending" }
  }

  /// `console`, `platform` or nil.
  var surface: String?
  /// The host the sign-in is for; nil in relay mode.
  var host: String?

  enum CodingKeys: String, CodingKey {
    case surface
    case host
  }
}
