import {
  Badge,
  Box,
  Column,
  DropdownMenu,
  DropdownMenuItem,
  Host,
  LazyColumn,
  ListItem,
  PullToRefreshBox,
  Row,
  Switch,
  Text,
} from "@expo/ui/jetpack-compose"
import {
  alpha,
  background,
  clickable,
  clip,
  combinedClickable,
  fillMaxSize,
  fillMaxWidth,
  padding,
  semantics,
  Shapes,
  size,
} from "@expo/ui/jetpack-compose/modifiers"
import { Children, useState } from "react"

import { Avatar } from "./avatar.android"
import { ComposeSymbol } from "./internal/compose"
import { NativeTreeProvider, useNativeTree } from "./internal/tree"
import type { ListRowProps, ListScreenProps, ListSectionProps, RowAction } from "./list.types"
import { m3Shape, useTheme } from "./theme"

const OUTER = m3Shape.largeIncreased
const INNER = m3Shape.extraSmall

/**
 * A Material 3 Expressive segmented list: every row is its own rounded
 * container, 2 dp apart, with large outer and small inner corners.
 */
/**
 * A screen of sections in one Compose tree: a `LazyColumn` with the sections 24 dp apart, in a
 * Material 3 `PullToRefreshBox` when `onRefresh` is set.
 */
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
  const column = (
    <LazyColumn
      verticalArrangement={{ spacedBy: 24 }}
      contentPadding={{ start: 16, top: 8, end: 16, bottom: 32 }}
      modifiers={[fillMaxSize()]}
    >
      {title ? (
        <Text style={{ typography: "headlineMedium" }} color={colors.foreground}>
          {title}
        </Text>
      ) : null}
      {children}
    </LazyColumn>
  )
  return (
    <Host style={[{ flex: 1 }, style]}>
      <NativeTreeProvider tree="compose">
        {onRefresh ? (
          <PullToRefreshBox
            isRefreshing={refreshing}
            onRefresh={() => void refresh()}
            modifiers={[fillMaxSize()]}
          >
            {column}
          </PullToRefreshBox>
        ) : (
          column
        )}
      </NativeTreeProvider>
    </Host>
  )
}

export function ListSection({ title, footer, children }: ListSectionProps) {
  const { colors } = useTheme()
  const tree = useNativeTree()
  const rows = Children.toArray(children)
  const last = rows.length - 1
  const section = (
    <Column verticalArrangement={{ spacedBy: 2 }} modifiers={[fillMaxWidth()]}>
      {title ? (
        <Text
          style={{ typography: "titleSmall" }}
          color={colors.foreground}
          modifiers={[padding(16, 0, 16, 8)]}
        >
          {title}
        </Text>
      ) : null}
      {rows.map((row, index) => (
        <Box
          key={index}
          modifiers={[
            fillMaxWidth(),
            clip(
              Shapes.RoundedCorner({
                topStart: index === 0 ? OUTER : INNER,
                topEnd: index === 0 ? OUTER : INNER,
                bottomStart: index === last ? OUTER : INNER,
                bottomEnd: index === last ? OUTER : INNER,
              })
            ),
            background(colors.secondary),
          ]}
        >
          {row}
        </Box>
      ))}
      {footer ? (
        <Text
          style={{ typography: "bodySmall" }}
          color={colors.mutedForeground}
          modifiers={[padding(16, 6, 16, 0)]}
        >
          {footer}
        </Text>
      ) : null}
    </Column>
  )
  if (tree === "compose") return section
  return (
    <Host matchContents={{ vertical: true }} style={{ width: "100%" }}>
      <NativeTreeProvider tree="compose">{section}</NativeTreeProvider>
    </Host>
  )
}

/** A Material 3 list item (Jetpack Compose) with a value, chevron or switch. */
export function ListRow({
  title,
  subtitle,
  value,
  valueColor,
  badge,
  avatar,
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
  menu,
  swipeActions,
}: ListRowProps) {
  const { colors } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const hasSwitch = switchValue !== undefined
  const press = hasSwitch ? () => onSwitchChange?.(!switchValue) : onPress
  // Swipe actions have no Material equivalent in a list row: they join the long-press menu.
  const actions = [...(menu ?? []), ...(swipeActions ?? [])]
  const item = (
    <ListItem
      colors={{ containerColor: "transparent" }}
      modifiers={[
        ...(actions.length > 0 && !disabled
          ? [combinedClickable({ onClick: press, onLongClick: () => setMenuOpen(true) })]
          : press && !disabled
            ? [clickable(press)]
            : []),
        ...(disabled ? [alpha(0.38)] : []),
        ...(accessibilityLabel
          ? [semantics({ contentDescription: accessibilityLabel })]
          : []),
      ]}
    >
      <ListItem.HeadlineContent>
        <Text
          maxLines={1}
          overflow="ellipsis"
          style={mono ? { fontFamily: "monospace" } : undefined}
          color={destructive ? colors.destructive : colors.foreground}
        >
          {title}
        </Text>
      </ListItem.HeadlineContent>
      {subtitle ? (
        <ListItem.SupportingContent>
          <Text maxLines={2} overflow="ellipsis" color={colors.mutedForeground}>
            {subtitle}
          </Text>
        </ListItem.SupportingContent>
      ) : null}
      {avatar ? (
        <ListItem.LeadingContent>
          <Avatar name={avatar} size={40} />
        </ListItem.LeadingContent>
      ) : icon ? (
        <ListItem.LeadingContent>
          {iconTile ? (
            <Box
              contentAlignment="center"
              modifiers={[
                size(40, 40),
                clip(Shapes.RoundedCorner(12)),
                background(iconColor ?? colors.primary),
              ]}
            >
              <ComposeSymbol icon={icon} size={22} color={colors.primaryForeground} />
            </Box>
          ) : (
            <ComposeSymbol
              icon={icon}
              size={24}
              color={iconColor ?? (destructive ? colors.destructive : colors.foreground)}
            />
          )}
        </ListItem.LeadingContent>
      ) : null}
      {value || chevron || hasSwitch || badge !== undefined ? (
        <ListItem.TrailingContent>
          <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center">
            {badge !== undefined && badge !== "" ? (
              <Badge containerColor={colors.primary} contentColor={colors.primaryForeground}>
                <Text>{String(badge)}</Text>
              </Badge>
            ) : null}
            {value ? (
              <Text
                style={{ typography: "labelLarge" }}
                color={valueColor ?? colors.mutedForeground}
              >
                {value}
              </Text>
            ) : null}
            {hasSwitch ? (
              <Switch
                value={switchValue}
                enabled={!disabled}
                onCheckedChange={onSwitchChange}
              />
            ) : chevron ? (
              <ComposeSymbol
                icon={{ sf: "chevron.right", md: "chevron_right" }}
                size={20}
                color={colors.mutedForeground}
              />
            ) : null}
          </Row>
        </ListItem.TrailingContent>
      ) : null}
    </ListItem>
  )
  if (actions.length === 0) return item
  return (
    <DropdownMenu expanded={menuOpen} onDismissRequest={() => setMenuOpen(false)}>
      <DropdownMenu.Trigger>{item}</DropdownMenu.Trigger>
      <DropdownMenu.Items>
        {actions.map((action) => (
          <MenuAction
            key={action.label}
            action={action}
            color={action.destructive ? colors.destructive : colors.foreground}
            onDone={() => setMenuOpen(false)}
          />
        ))}
      </DropdownMenu.Items>
    </DropdownMenu>
  )
}

/** A Material menu item for a row action. */
function MenuAction({
  action,
  color,
  onDone,
}: {
  action: RowAction
  color: string
  onDone: () => void
}) {
  return (
    <DropdownMenuItem
      onClick={() => {
        onDone()
        action.onPress()
      }}
      elementColors={{ textColor: color, leadingIconColor: color }}
    >
      <DropdownMenuItem.Text>
        <Text color={color}>{action.label}</Text>
      </DropdownMenuItem.Text>
      {action.icon ? (
        <DropdownMenuItem.LeadingIcon>
          <ComposeSymbol icon={action.icon} size={20} color={color} />
        </DropdownMenuItem.LeadingIcon>
      ) : null}
    </DropdownMenuItem>
  )
}
