import { Chart, ZStack } from "@expo/ui/swift-ui"
import { accessibilityElement, accessibilityLabel as a11yLabel, frame } from "@expo/ui/swift-ui/modifiers"

import { SwiftUIRoot, system, toneFill, toneSystemColor } from "./internal/apple"
import { describe, fitToHeight } from "./sparkline.shared"
import type { SparklineProps } from "./sparkline.types"

/**
 * Swift Charts without axes, scaled to the full height: a soft area in the tone's fill under a
 * 2 pt line, and a dot on the latest value (`line`, `area`); rounded bars with the latest one in
 * full colour (`bar`).
 */
export function Sparkline({ data, type = "line", tone = "neutral", height = 32, accessibilityLabel }: SparklineProps) {
  const color = tone === "neutral" ? system.blue : toneSystemColor(tone)
  const values = fitToHeight(data)
  const last = values.length - 1
  const points = values.map((y, x) => ({ x, y }))
  const size = [frame({ height })]
  const chart = (props: Parameters<typeof Chart>[0]) => (
    <Chart showGrid={false} animate style={{ height }} modifiers={size} {...props} />
  )
  return (
    <SwiftUIRoot>
      <ZStack modifiers={[...size, accessibilityElement("ignore"), a11yLabel(accessibilityLabel ?? describe(data))]}>
        {type === "bar" ? (
          chart({
            type: "bar",
            data: points.map((p) => ({ ...p, color: p.x === last ? color : toneFill(tone === "neutral" ? "info" : tone) })),
            barStyle: { cornerRadius: 2 },
          })
        ) : (
          <>
            {chart({ type: "area", data: points, areaStyle: { color: toneFill(tone === "neutral" ? "info" : tone) } })}
            {type === "line" || type === "area"
              ? chart({ type: "line", data: points, lineStyle: { color, width: 2 } })
              : null}
            {chart({
              type: "point",
              data: points.map((p) => ({ ...p, color: p.x === last ? color : "#00000000" })),
              pointStyle: { pointStyle: "circle", pointSize: 7 },
            })}
          </>
        )}
      </ZStack>
    </SwiftUIRoot>
  )
}
