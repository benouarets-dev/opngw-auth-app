import { Children, Fragment, useState } from "react"
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native"

import { Avatar } from "./avatar"
import { SymbolIcon } from "./internal/symbol"
import type { ListRowProps, ListScreenProps, ListSectionProps } from "./list.types"
import { useTheme } from "./theme"

const MONO = Platform.select({ ios: "Menlo", android: "monospace", default: "ui-monospace, monospace" })

/** A scrolling screen of sections built from React Native views, with pull to refresh. */
export function ListScreen({ children, onRefresh, title, style }: ListScreenProps) {
  const { colors } = useTheme()
  const [refreshing, setRefreshing] = useState(false)
  const refresh = async () => {
    if (!onRefresh) return
    setRefreshing(true)
    try {
      await onRefresh()
    } finally {
      setRefreshing(false)
    }
  }
  return (
    <ScrollView
      style={[{ flex: 1, backgroundColor: colors.background }, style]}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 24 }}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} />
        ) : undefined
      }
    >
      {title ? (
        <Text
          accessibilityRole="header"
          style={{ fontSize: 24, fontWeight: "600", color: colors.foreground }}
        >
          {title}
        </Text>
      ) : null}
      {children}
    </ScrollView>
  )
}

/** A bordered group of rows built from React Native views. */
export function ListSection({ title, footer, children }: ListSectionProps) {
  const { colors, radius } = useTheme()
  const rows = Children.toArray(children)
  return (
    <View style={{ gap: 6 }}>
      {title ? (
        <Text
          accessibilityRole="header"
          style={{ color: colors.mutedForeground, fontSize: 13, fontWeight: "500" }}
        >
          {title}
        </Text>
      ) : null}
      <View
        style={{
          borderRadius: radius.xl,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          backgroundColor: colors.card,
          overflow: "hidden",
        }}
      >
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? (
              <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />
            ) : null}
            {row}
          </Fragment>
        ))}
      </View>
      {footer ? (
        <Text style={{ color: colors.mutedForeground, fontSize: 13 }}>{footer}</Text>
      ) : null}
    </View>
  )
}

/** A settings row built from React Native views. */
export function ListRow({
  title,
  subtitle,
  value,
  badge,
  avatar,
  valueColor,
  icon,
  iconColor,
  iconTile,
  mono,
  chevron,
  onPress,
  switchValue,
  onSwitchChange,
  destructive,
  disabled,
  accessibilityLabel,
  accessibilityHint,
}: ListRowProps) {
  const { colors } = useTheme()
  const hasSwitch = switchValue !== undefined
  const press = hasSwitch ? () => onSwitchChange?.(!switchValue) : onPress
  return (
    <Pressable
      onPress={press}
      disabled={disabled || !press}
      accessibilityRole={hasSwitch ? "switch" : onPress ? "button" : undefined}
      accessibilityLabel={accessibilityLabel ?? [title, value].filter(Boolean).join(", ")}
      accessibilityHint={accessibilityHint}
      accessibilityState={{
        disabled: !!disabled,
        ...(hasSwitch ? { checked: switchValue } : {}),
      }}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: 48,
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: pressed ? colors.accent : "transparent",
        opacity: disabled ? 0.5 : 1,
      })}
    >
      {avatar ? (
        <Avatar name={avatar} size={32} />
      ) : icon && iconTile ? (
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 7,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: iconColor ?? colors.primary,
          }}
        >
          <SymbolIcon icon={icon} size={16} color={colors.primaryForeground} />
        </View>
      ) : icon ? (
        <SymbolIcon
          icon={icon}
          size={18}
          color={iconColor ?? (destructive ? colors.destructive : colors.foreground)}
        />
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 15,
            fontFamily: mono ? MONO : undefined,
            color: destructive ? colors.destructive : colors.foreground,
          }}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={2} style={{ fontSize: 13, color: colors.mutedForeground }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {badge !== undefined && badge !== "" ? (
        <View style={{ minWidth: 22, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 11, backgroundColor: colors.muted, alignItems: "center" }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: colors.mutedForeground }}>{String(badge)}</Text>
        </View>
      ) : null}
      {value ? (
        <Text style={{ fontSize: 15, color: valueColor ?? colors.mutedForeground }}>{value}</Text>
      ) : null}
      {hasSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          disabled={disabled}
          accessible={false}
        />
      ) : chevron ? (
        <SymbolIcon
          icon={{ sf: "chevron.right", md: "chevron_right" }}
          size={16}
          color={colors.mutedForeground}
        />
      ) : null}
    </Pressable>
  )
}
