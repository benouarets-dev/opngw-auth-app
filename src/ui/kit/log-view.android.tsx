import { Box, Column, LazyColumn, Row, Text } from "@expo/ui/jetpack-compose"
import { background, clip, fillMaxWidth, height as heightModifier, padding, Shapes, size, weight } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"

import { ChipGroup } from "./chip-group.android"
import { TextFieldRow } from "./form.android"
import { ComposeRoot } from "./internal/compose"
import { NativeTreeProvider } from "./internal/tree"
import { LEVEL_LABEL, LEVEL_TONE, levelChips, logText, summary, visibleLines } from "./log-view.shared"
import type { LogLevel, LogViewProps } from "./log-view.types"
import { ShareButton } from "./share-button.android"
import { m3Shape, toneColor, toneContainer, useTheme } from "./theme"

/**
 * Log lines in a Compose `LazyColumn`: time, source, a level label (a dot for info) and the
 * monospaced message, error lines tinted; when following, the newest line is on top (the lazy
 * list here has no bottom anchor). Above it the line count with a share button, a search field
 * and level chips.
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
  const ordered = follow ? [...shown].reverse() : shown
  return (
    <ComposeRoot>
      <NativeTreeProvider tree="compose">
        <Column verticalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
          {header ? (
            <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
              <Text style={{ typography: "labelMedium" }} color={colors.mutedForeground} modifiers={[weight(1)]}>
                {summary(lines)}
              </Text>
              <ShareButton item={logText(lines)} />
            </Row>
          ) : null}
          {search ? <TextFieldRow label="Search log" onChangeText={setQuery} mono /> : null}
          {chips.length > 0 ? (
            <ChipGroup multiple chips={chips} selected={only} onChange={(keys) => setOnly(keys as LogLevel[])} />
          ) : null}
          <Box modifiers={[fillMaxWidth(), heightModifier(height), clip(Shapes.RoundedCorner(m3Shape.medium)), background(colors.muted)]}>
            <LazyColumn contentPadding={{ start: 6, top: 6, end: 6, bottom: 6 }} verticalArrangement={{ spacedBy: 1 }}>
              {ordered.length === 0 ? (
                <Text style={{ typography: "bodySmall" }} color={colors.mutedForeground} modifiers={[padding(8, 8, 8, 8)]}>
                  No matching lines
                </Text>
              ) : (
                ordered.map((line, i) => {
                  const level = line.level ?? "info"
                  const label = LEVEL_LABEL[level]
                  const color = level === "info" ? colors.border : level === "debug" ? colors.mutedForeground : toneColor(colors, LEVEL_TONE[level])
                  return (
                    <Row
                      key={line.key ?? i}
                      horizontalArrangement={{ spacedBy: 8 }}
                      modifiers={[
                        fillMaxWidth(),
                        ...(level === "error" ? [clip(Shapes.RoundedCorner(5)), background(toneContainer(colors, "danger"))] : []),
                        padding(6, 2, 6, 2),
                      ]}
                    >
                      {showTime && line.time ? (
                        <Text style={{ fontFamily: "monospace", fontSize: 11 }} color={colors.mutedForeground}>
                          {line.time}
                        </Text>
                      ) : null}
                      {line.source ? (
                        <Text style={{ fontFamily: "monospace", fontSize: 11 }} color={colors.mutedForeground}>
                          {line.source}
                        </Text>
                      ) : null}
                      {label ? (
                        <Text style={{ fontFamily: "monospace", fontSize: 11, fontWeight: "700" }} color={color}>
                          {label}
                        </Text>
                      ) : (
                        <Box modifiers={[padding(0, 6, 0, 0), size(5, 5), clip(Shapes.Circle), background(color)]} />
                      )}
                      <Text
                        style={{ fontFamily: "monospace", fontSize: 12 }}
                        color={level === "debug" ? colors.mutedForeground : colors.foreground}
                        maxLines={wrap ? undefined : 1}
                        modifiers={[weight(1)]}
                      >
                        {line.message}
                      </Text>
                    </Row>
                  )
                })
              )}
            </LazyColumn>
          </Box>
        </Column>
      </NativeTreeProvider>
    </ComposeRoot>
  )
}
