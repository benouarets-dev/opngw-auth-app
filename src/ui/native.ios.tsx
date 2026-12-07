import {
  Chart as SwiftChart,
  Gauge,
  HStack,
  Host,
  ProgressView,
  Text,
  VStack,
  Toggle,
} from '@expo/ui/swift-ui';
import {
  background,
  font,
  foregroundStyle,
  frame,
  gaugeStyle,
  lineLimit,
  minimumScaleFactor,
  monospacedDigit,
  multilineTextAlignment,
  padding,
  shapes,
  tint,
  disabled as disabledModifier,
} from '@expo/ui/swift-ui/modifiers';
import { PlatformColor } from 'react-native';

import { CodeBlock, ListRow, ListScreen, ListSection, MetricRow } from './kit';
import { SwiftUIRoot } from './kit/internal/apple';
import type {
  ChartProps,
  GaugesProps,
  RowProps,
  ScreenProps,
  SectionProps,
  StatsProps,
  TextBlockProps,
  ToggleRowProps,
} from './types';

// The iOS screens are the opngw kit's SwiftUI components (src/ui/kit, vendored from opngw-ui):
// a SwiftUI List in the inset grouped style, Sections, rows with SF Symbols and Toggles, tiles
// on a quiet system fill. Charts and gauges are SwiftUI here.

// Tiles and gauges sit on a plain fill: Liquid Glass stays for controls (bars, buttons, toasts).
const tileFill = background(
  PlatformColor('tertiarySystemFill'),
  shapes.roundedRectangle({ cornerRadius: 14 })
);

const secondary = foregroundStyle({ type: 'hierarchical', style: 'secondary' });

/** A grouped SwiftUI list filling the screen, under the native (Liquid Glass) navigation bar. */
export function Screen({ children, onRefresh }: ScreenProps) {
  return <ListScreen onRefresh={onRefresh}>{children}</ListScreen>;
}

export function Section({ title, footer, children }: SectionProps) {
  return (
    <ListSection title={title} footer={footer}>
      {children}
    </ListSection>
  );
}

export function Row({
  title,
  subtitle,
  value,
  valueColor,
  icon,
  avatar,
  badge,
  tile,
  onPress,
  chevron,
  destructive,
  mono,
  menu,
  swipeActions,
}: RowProps) {
  return (
    <ListRow
      menu={menu}
      swipeActions={swipeActions}
      title={title}
      subtitle={subtitle}
      value={value}
      valueColor={valueColor}
      icon={icon ? { sf: icon.sf, md: icon.md } : undefined}
      iconColor={icon?.color}
      iconTile={tile}
      avatar={avatar}
      badge={badge}
      onPress={onPress}
      chevron={chevron}
      destructive={destructive}
      mono={mono}
    />
  );
}

export function ToggleRow({ title, value, onChange, disabled, icon }: ToggleRowProps) {
  if (icon) {
    // The system's Toggle(title, systemImage:): the symbol sits like the other rows' icons. (The
    // kit's switch row gives the Toggle its own label, which drops the symbol.)
    return (
      <SwiftUIRoot>
        <Toggle
          label={title}
          systemImage={icon.sf}
          isOn={value}
          onIsOnChange={onChange}
          modifiers={[disabledModifier(!!disabled)]}
        />
      </SwiftUIRoot>
    );
  }
  return (
    <ListRow title={title} switchValue={value} onSwitchChange={onChange} disabled={disabled} />
  );
}

/** Circular capacity gauges (Apple Watch style rings) on quiet tiles. */
export function Gauges({ items }: GaugesProps) {
  return (
    <HStack spacing={10}>
      {items.map((item) => (
        <VStack
          key={item.label}
          spacing={8}
          modifiers={[frame({ maxWidth: Infinity }), padding({ all: 12 }), tileFill]}>
          <Gauge
            value={Math.max(0, Math.min(1, item.value))}
            currentValueLabel={
              <Text modifiers={[font({ size: 13, weight: 'bold' }), monospacedDigit()]}>
                {item.display}
              </Text>
            }
            modifiers={[
              gaugeStyle('circularCapacity'),
              ...(item.color ? [tint(item.color)] : []),
              frame({ width: 64, height: 64 }),
            ]}
          />
          {/* Up to two lines, centred, shrinking a little before truncating ("No client errors"). */}
          <Text
            modifiers={[
              secondary,
              font({ textStyle: 'caption', weight: 'medium' }),
              lineLimit(2),
              multilineTextAlignment('center'),
              minimumScaleFactor(0.8),
            ]}>
            {item.label}
          </Text>
        </VStack>
      ))}
    </HStack>
  );
}

/** Key figures as the kit's tiles, side by side in one list row. */
export function Stats({ items }: StatsProps) {
  return (
    <MetricRow
      items={items.map((item) => ({
        label: item.label.toUpperCase(),
        value: item.value,
        valueColor: item.color,
        trend: item.trend,
        deltaTone: item.color ? ('danger' as const) : undefined,
      }))}
    />
  );
}

/** Swift Charts: area/line for time series, rounded bars for counts, a donut for shares. */
export function Chart({
  data,
  type = 'area',
  color = '#0a84ff',
  height = 180,
  reference,
}: ChartProps) {
  const points = data.map((p) => ({ x: p.x, y: p.y, color: p.color }));
  return (
    <VStack modifiers={[frame({ height }), padding({ vertical: 6 })]}>
      <SwiftChart
        type={type === 'donut' ? 'pie' : type}
        animate
        // Grid lines only behind lines and areas: bars read on their own, like the module's charts.
        showGrid={type === 'line' || type === 'area'}
        data={points}
        areaStyle={{ color }}
        lineStyle={{ color, width: 2 }}
        barStyle={{ cornerRadius: 5 }}
        pieStyle={{ innerRadius: 0.62, angularInset: 2, cornerRadius: 5, opacity: 1 }}
        referenceLines={
          reference !== undefined && data.length > 0 ? [{ x: data[0].x, y: reference }] : undefined
        }
        ruleStyle={{ color: '#8e8e93', lineWidth: 1, dashArray: [4, 4] }}
        style={{ height }}
      />
    </VStack>
  );
}

export { Empty } from './empty';

export function Loading() {
  return (
    <Host style={{ flex: 1 }}>
      <ProgressView />
    </Host>
  );
}

/** Monospaced text (logs, values, errors): the kit's CodeBlock, selectable and shareable. */
export function TextBlock({ text }: TextBlockProps) {
  return <CodeBlock code={text} />;
}
