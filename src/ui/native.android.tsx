import {
  Box,
  Card,
  CircularProgressIndicator,
  Column,
  Host,
  LazyColumn,
  PullToRefreshBox,
  RNHostView,
  Row as ComposeRow,
  Text,
} from '@expo/ui/jetpack-compose';
import {
  fillMaxSize,
  fillMaxWidth,
  padding,
  paddingAll,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import { useState } from 'react';
import { View } from 'react-native';

import { CodeBlock, Gauge, ListRow, MetricRow } from './kit';
import { NativeTreeProvider } from './kit/internal/tree';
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

/** A Material 3 lazy column with pull to refresh. */
export function Screen({ children, onRefresh }: ScreenProps) {
  const [refreshing, setRefreshing] = useState(false);
  const list = (
    <LazyColumn
      contentPadding={{ start: 16, top: 8, end: 16, bottom: 24 }}
      verticalArrangement={{ spacedBy: 16 }}>
      {children}
    </LazyColumn>
  );
  return (
    <Host style={{ flex: 1 }}>
      {/* Kit components inside render into this Compose tree instead of opening their own Host. */}
      <NativeTreeProvider tree="compose">
        {onRefresh ? (
          <PullToRefreshBox
            isRefreshing={refreshing}
            contentAlignment="topCenter"
            onRefresh={async () => {
              setRefreshing(true);
              try {
                await onRefresh();
              } finally {
                setRefreshing(false);
              }
            }}>
            {list}
          </PullToRefreshBox>
        ) : (
          list
        )}
      </NativeTreeProvider>
    </Host>
  );
}

export function Section({ title, footer, children }: SectionProps) {
  return (
    <Column verticalArrangement={{ spacedBy: 6 }}>
      {title ? (
        <Text style={{ typography: 'titleSmall' }} modifiers={[padding(4, 0, 4, 0)]}>
          {title}
        </Text>
      ) : null}
      <Card modifiers={[fillMaxWidth()]}>
        <Column>{children}</Column>
      </Card>
      {footer ? (
        <Text style={{ typography: 'bodySmall' }} modifiers={[padding(4, 0, 4, 0)]}>
          {footer}
        </Text>
      ) : null}
    </Column>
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
  return (
    <ListRow
      title={title}
      icon={icon ? { sf: icon.sf, md: icon.md } : undefined}
      switchValue={value}
      onSwitchChange={onChange}
      disabled={disabled}
    />
  );
}

/** Key figures as tonal Material cards. */
/** Gauges as stat cards on Android (the value and its share). */
/** Capacity rings (the kit's Gauge), side by side; the tone follows how full a ring is. */
export function Gauges({ items }: GaugesProps) {
  return (
    <ComposeRow modifiers={[fillMaxWidth()]}>
      {items.map((item) => (
        <Box key={item.label} contentAlignment="center" modifiers={[weight(1)]}>
          <Gauge
            value={item.value}
            valueLabel={item.display}
            label={item.label.toUpperCase()}
            tone={item.value >= 0.9 ? 'danger' : item.value >= 0.75 ? 'warning' : 'neutral'}
          />
        </Box>
      ))}
    </ComposeRow>
  );
}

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

/** Bars drawn with React Native views (Compose has no chart component). */
export function Chart({ data, type = 'area', color = '#3e63dd', height = 160 }: ChartProps) {
  if (type === 'donut') {
    // A stacked share bar: Compose has no pie chart in @expo/ui.
    const total = Math.max(
      1,
      data.reduce((sum, p) => sum + p.y, 0)
    );
    return (
      <RNHostView matchContents={{ vertical: true }} modifiers={[paddingAll(12)]}>
        <View
          style={{ height: 14, flexDirection: 'row', borderRadius: 7, overflow: 'hidden', gap: 2 }}>
          {data.map((p) => (
            <View
              key={String(p.x)}
              style={{ flex: p.y / total, backgroundColor: p.color ?? color }}
            />
          ))}
        </View>
      </RNHostView>
    );
  }
  const max = Math.max(1, ...data.map((p) => p.y));
  return (
    <RNHostView matchContents={{ vertical: true }} modifiers={[paddingAll(12)]}>
      <View style={{ height, flexDirection: 'row', alignItems: 'flex-end', gap: 1 }}>
        {data.map((p) => (
          <View
            key={String(p.x)}
            style={{
              flex: 1,
              height: Math.max(1, (p.y / max) * height),
              backgroundColor: p.color ?? color,
              borderTopLeftRadius: 2,
              borderTopRightRadius: 2,
              opacity: 0.85,
            }}
          />
        ))}
      </View>
    </RNHostView>
  );
}

export { Empty } from './empty';

export function Loading() {
  return (
    <Host style={{ flex: 1 }}>
      <Box contentAlignment="center" modifiers={[fillMaxSize()]}>
        <CircularProgressIndicator />
      </Box>
    </Host>
  );
}

/** Monospaced text (logs, values, errors): the kit's CodeBlock, selectable and shareable. */
export function TextBlock({ text }: TextBlockProps) {
  return <CodeBlock code={text} />;
}
