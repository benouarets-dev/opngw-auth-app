import ActivityKit
import SwiftUI
import WidgetKit

// Widget extension of modules/opngw-push (copied into the app by app.plugin.js, together with
// ../ios/SignInActivity.swift): the Lock Screen and Dynamic Island views of an open sign-in
// request. Nothing here knows which app it belongs to; the link a tap opens comes from this
// extension's Info.plist (OpngwLiveActivityURL), which the plugin writes.

@main
struct OpngwLiveActivityBundle: WidgetBundle {
  var body: some Widget {
    SignInActivityWidget()
  }
}

struct SignInActivityWidget: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: SignInActivity.self) { context in
      SignInLockScreenView(context: context)
        .widgetURL(SignInStyle.url)
        .activityBackgroundTint(nil)
    } dynamicIsland: { context in
      let style = SignInStyle(context: context)
      return DynamicIsland {
        DynamicIslandExpandedRegion(.leading) {
          SignInShield(style: style)
            .font(.title2)
            .padding(.leading, 4)
        }
        DynamicIslandExpandedRegion(.trailing) {
          SignInCountdown(style: style)
            .font(.title3)
            .padding(.trailing, 4)
        }
        DynamicIslandExpandedRegion(.center) {
          VStack(spacing: 2) {
            Text("Sign-in request")
              .font(.headline)
              .lineLimit(1)
            if let host = style.host {
              Text(host)
                .font(.caption)
                .foregroundStyle(.secondary)
                .lineLimit(1)
                .truncationMode(.middle)
            }
          }
        }
        DynamicIslandExpandedRegion(.bottom) {
          Text(style.isOpen ? "Open to answer" : style.statusText)
            .font(.subheadline)
            .foregroundStyle(style.isOpen ? Color.secondary : style.accent)
        }
      } compactLeading: {
        SignInShield(style: style)
      } compactTrailing: {
        SignInCountdown(style: style, compact: true)
      } minimal: {
        SignInShield(style: style)
      }
      .widgetURL(SignInStyle.url)
      .keylineTint(style.accent)
    }
  }
}

/// What the views draw for one state of the activity.
struct SignInStyle {
  let state: SignInActivity.ContentState
  let host: String?
  let isStale: Bool

  init(context: ActivityViewContext<SignInActivity>) {
    state = context.state
    host = context.attributes.host.flatMap { $0.isEmpty ? nil : $0 }
    isStale = context.isStale
  }

  /// A pending request that has not run out.
  var isOpen: Bool { state.isPending && !isStale && state.expiresAt > Date() }

  /// The final status (a pending request past its time counts as expired).
  var finalStatus: String { state.isPending ? "expired" : state.status }

  var statusText: String {
    switch finalStatus {
    case "approved": return "Approved"
    case "denied": return "Denied"
    default: return "Expired"
    }
  }

  var accent: Color {
    if isOpen { return .accentColor }
    switch finalStatus {
    case "approved": return .green
    case "denied": return .red
    default: return .secondary
    }
  }

  var symbol: String {
    if isOpen { return "shield.lefthalf.filled" }
    switch finalStatus {
    case "approved": return "checkmark.shield.fill"
    case "denied": return "xmark.shield.fill"
    default: return "shield.slash"
    }
  }

  /// Opens the app, which opens the waiting request itself.
  static let url: URL? = {
    guard let value = Bundle.main.object(forInfoDictionaryKey: "OpngwLiveActivityURL") as? String,
      !value.isEmpty
    else { return nil }
    return URL(string: value)
  }()
}

struct SignInShield: View {
  let style: SignInStyle

  var body: some View {
    Image(systemName: style.symbol)
      .foregroundStyle(style.accent)
      .accessibilityLabel("Sign-in request")
  }
}

/// The time left, counting down; the final status once it is over.
struct SignInCountdown: View {
  let style: SignInStyle
  var compact = false

  var body: some View {
    if style.isOpen {
      Text(timerInterval: Date()...max(Date(), style.state.expiresAt), countsDown: true)
        .monospacedDigit()
        .multilineTextAlignment(.trailing)
        .foregroundStyle(style.accent)
        .frame(width: compact ? 40 : 56, alignment: .trailing)
    } else if compact {
      Image(systemName: style.finalStatus == "approved" ? "checkmark" : "xmark")
        .foregroundStyle(style.accent)
    } else {
      Text(style.statusText)
        .foregroundStyle(style.accent)
    }
  }
}

struct SignInLockScreenView: View {
  let context: ActivityViewContext<SignInActivity>

  var body: some View {
    let style = SignInStyle(context: context)
    HStack(alignment: .center, spacing: 12) {
      SignInShield(style: style)
        .font(.title)
      VStack(alignment: .leading, spacing: 2) {
        Text("Sign-in request")
          .font(.headline)
          .lineLimit(1)
        if let host = style.host {
          Text(host)
            .font(.subheadline)
            .foregroundStyle(.secondary)
            .lineLimit(1)
            .truncationMode(.middle)
        }
        if style.isOpen {
          Text("Open to answer")
            .font(.caption)
            .foregroundStyle(.secondary)
        }
      }
      Spacer(minLength: 8)
      if style.isOpen {
        Text(timerInterval: Date()...max(Date(), style.state.expiresAt), countsDown: true)
          .font(.title2.weight(.semibold))
          .monospacedDigit()
          .multilineTextAlignment(.trailing)
          .foregroundStyle(style.accent)
          .frame(width: 72, alignment: .trailing)
      } else {
        Text(style.statusText)
          .font(.headline)
          .foregroundStyle(style.accent)
      }
    }
    .padding(16)
  }
}
