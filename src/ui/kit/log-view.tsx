import { useState } from "react"
import { ScrollView, Text, View } from "react-native"

import { ChipGroup } from "./chip-group"
import { TextFieldRow } from "./form"
import { LEVEL_LABEL, LEVEL_TONE, levelChips, logText, summary, visibleLines } from "./log-view.shared"
import type { LogLevel, LogViewProps } from "./log-view.types"
import { ShareButton } from "./share-button"
import { radius, toneColor, toneContainer, useTheme } from "./theme"

/**
 * Log lines with time, source, a level label (a dot for info) and monospaced messages, scrolled to
 * the newest line; above them the line count with a share button, a search field and level chips.
 */
export function LogView({
  lines,
  height = 360,
  follow = true,
  wrap = true,
  showTime = true,
  filter = true,
  maxLines = 500,
  search = true,
  header = true,
}: LogViewProps) {
  const { colors } = useTheme()
  // No chip chosen shows every level; choosing chips narrows the log to them.
  const [only, setOnly] = useState<LogLevel[]>([])
  const [query, setQuery] = useState("")
  const chips = filter ? levelChips(lines) : []
  const shown = visibleLines(lines, only, maxLines, query)
  return (
    <View style={{ gap: 8 }}>
      {header ? (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{summary(lines)}</Text>
          <ShareButton item={logText(lines)} />
        </View>
      ) : null}
      {search ? <TextFieldRow label="Search log" onChangeText={setQuery} mono /> : null}
      {chips.length > 0 ? (
        <ChipGroup multiple chips={chips} selected={only} onChange={(keys) => setOnly(keys as LogLevel[])} />
      ) : null}
      <ScrollView
        ref={(node) => {
          if (node && follow) node.scrollToEnd({ animated: false })
        }}
        style={{ maxHeight: height, borderRadius: radius.xl, backgroundColor: colors.muted }}
        contentContainerStyle={{ padding: 6, gap: 1 }}
      >
        {shown.length === 0 ? (
          <Text style={{ padding: 8, fontSize: 13, color: colors.mutedForeground }}>No matching lines</Text>
        ) : (
          shown.map((line, i) => {
            const level = line.level ?? "info"
            const label = LEVEL_LABEL[level]
            const color = level === "info" ? colors.border : level === "debug" ? colors.mutedForeground : toneColor(colors, LEVEL_TONE[level])
            return (
              <View
                key={line.key ?? i}
                style={{
                  flexDirection: "row",
                  alignItems: "baseline",
                  gap: 8,
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 5,
                  backgroundColor: level === "error" ? toneContainer(colors, "danger") : "transparent",
                }}
              >
                {showTime && line.time ? (
                  <Text style={{ fontFamily: "monospace", fontSize: 11, color: colors.mutedForeground }}>{line.time}</Text>
                ) : null}
                {line.source ? (
                  <Text style={{ fontFamily: "monospace", fontSize: 11, color: colors.mutedForeground }}>{line.source}</Text>
                ) : null}
                {label ? (
                  <Text style={{ fontFamily: "monospace", fontSize: 11, fontWeight: "700", color }}>{label}</Text>
                ) : (
                  <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color }} />
                )}
                <Text
                  selectable
                  numberOfLines={wrap ? undefined : 1}
                  style={{ flex: 1, fontFamily: "monospace", fontSize: 12, color: level === "debug" ? colors.mutedForeground : colors.foreground }}
                >
                  {line.message}
                </Text>
              </View>
            )
          })
        )}
      </ScrollView>
    </View>
  )
}
