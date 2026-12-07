import {
  Circle,
  HStack,
  Image,
  LazyVStack,
  ScrollView,
  Spacer,
  Text,
  TextField,
  useNativeState,
  VStack,
} from "@expo/ui/swift-ui"
import {
  autocorrectionDisabled,
  background,
  defaultScrollAnchor,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  padding,
  shapes,
  textInputAutocapitalization,
  textSelection,
} from "@expo/ui/swift-ui/modifiers"
import { useState } from "react"
import { PlatformColor } from "react-native"

import { ChipGroup } from "./chip-group.ios"
import { SwiftUIRoot, system, toneFill, toneSystemColor } from "./internal/apple"
import { LEVEL_LABEL, LEVEL_TONE, levelChips, logText, summary, visibleLines } from "./log-view.shared"
import type { LogEntry, LogLevel, LogViewProps } from "./log-view.types"
import { ShareButton } from "./share-button.ios"

const FILL = PlatformColor("tertiarySystemFill")
const MONO_SMALL = font({ design: "monospaced", textStyle: "caption2" })

function Line({ line, wrap, showTime }: { line: LogEntry; wrap: boolean; showTime: boolean }) {
  const level = line.level ?? "info"
  const label = LEVEL_LABEL[level]
  const color = level === "info" ? system.tertiaryLabel : level === "debug" ? system.secondaryLabel : toneSystemColor(LEVEL_TONE[level])
  return (
    <HStack
      alignment="firstTextBaseline"
      spacing={8}
      modifiers={[
        padding({ horizontal: 6, vertical: 2 }),
        ...(level === "error" ? [background(toneFill("danger"), shapes.roundedRectangle({ cornerRadius: 5 }))] : []),
      ]}
    >
      {showTime && line.time ? <Text modifiers={[MONO_SMALL, foregroundStyle(system.secondaryLabel)]}>{line.time}</Text> : null}
      {line.source ? <Text modifiers={[MONO_SMALL, foregroundStyle(system.tertiaryLabel)]}>{line.source}</Text> : null}
      {label ? (
        <Text modifiers={[font({ design: "monospaced", textStyle: "caption2", weight: "bold" }), foregroundStyle(color)]}>{label}</Text>
      ) : (
        <Circle modifiers={[frame({ width: 5, height: 5 }), foregroundStyle(color)]} />
      )}
      <Text
        modifiers={[
          font({ design: "monospaced", textStyle: "caption" }),
          foregroundStyle(level === "debug" ? system.secondaryLabel : system.label),
          textSelection(true),
          ...(wrap ? [] : [lineLimit(1)]),
        ]}
      >
        {line.message}
      </Text>
      {/* Rows take the full width, so a tinted row is tinted edge to edge. */}
      <Spacer minLength={0} />
    </HStack>
  )
}

/**
 * Log lines in a SwiftUI `LazyVStack` that opens at the newest line: time, source, a level label
 * (or a quiet dot for info) and the monospaced, selectable message; error lines tinted. Above it
 * the line count with a share button, a search field and level chips.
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
  // No chip chosen shows every level; choosing chips narrows the log to them.
  const [only, setOnly] = useState<LogLevel[]>([])
  const [query, setQuery] = useState("")
  const text = useNativeState("")
  const chips = filter ? levelChips(lines) : []
  const shown = visibleLines(lines, only, maxLines, query)
  return (
    <SwiftUIRoot>
      <VStack alignment="leading" spacing={8}>
        {header ? (
          <HStack>
            <Text modifiers={[font({ textStyle: "footnote" }), foregroundStyle(system.secondaryLabel)]}>{summary(lines)}</Text>
            <Spacer />
            <ShareButton item={logText(lines)} />
          </HStack>
        ) : null}
        {search ? (
          <HStack spacing={6} modifiers={[padding({ horizontal: 10, vertical: 7 }), background(FILL, shapes.capsule())]}>
            <Image systemName="magnifyingglass" modifiers={[font({ textStyle: "footnote" }), foregroundStyle(system.secondaryLabel)]} />
            <TextField
              text={text}
              placeholder="Search log"
              onTextChange={setQuery}
              modifiers={[font({ design: "monospaced", textStyle: "footnote" }), textInputAutocapitalization("never"), autocorrectionDisabled()]}
            />
          </HStack>
        ) : null}
        {chips.length > 0 ? (
          <ChipGroup multiple chips={chips} selected={only} onChange={(keys) => setOnly(keys as LogLevel[])} />
        ) : null}
        <ScrollView
          axes="vertical"
          modifiers={[
            frame({ maxHeight: height }),
            defaultScrollAnchor(follow ? "bottom" : "top"),
            background(FILL, shapes.roundedRectangle({ cornerRadius: 12 })),
          ]}
        >
          <LazyVStack alignment="leading" spacing={1} modifiers={[padding({ all: 6 })]}>
            {shown.length === 0 ? (
              <Text modifiers={[font({ textStyle: "footnote" }), foregroundStyle(system.secondaryLabel), padding({ all: 8 })]}>
                No matching lines
              </Text>
            ) : (
              shown.map((line, i) => <Line key={line.key ?? i} line={line} wrap={wrap} showTime={showTime} />)
            )}
          </LazyVStack>
        </ScrollView>
      </VStack>
    </SwiftUIRoot>
  )
}
