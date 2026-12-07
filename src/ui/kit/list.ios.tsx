import {
  Button,
  ContextMenu,
  Divider,
  HStack,
  Host,
  Image,
  List,
  Section,
  Spacer,
  SwipeActions,
  Text,
  Toggle,
  VStack,
} from "@expo/ui/swift-ui"
import {
  accessibilityElement,
  accessibilityHint as a11yHint,
  accessibilityLabel as a11yLabel,
  background,
  buttonStyle,
  contentShape,
  disabled as disabledModifier,
  font,
  foregroundStyle,
  frame,
  labelsHidden,
  lineLimit,
  listStyle,
  monospacedDigit,
  navigationTitle,
  opacity,
  padding,
  refreshable,
  scrollEdgeEffectStyle,
  shapes,
  truncationMode,
  tint,
} from "@expo/ui/swift-ui/modifiers"
import { badge as badgeModifier } from "@expo/ui/swift-ui/modifiers"
import { Children, Fragment, isValidElement, type ReactElement } from "react"

import { SwiftUIRoot, system } from "./internal/apple"
import { Avatar } from "./avatar.ios"
import { NativeTreeProvider, useNativeTree } from "./internal/tree"
import type { ListRowProps, ListScreenProps, ListSectionProps, RowAction } from "./list.types"

/** Leading inset of the separators: the text column of a row with or without an icon. */
const TEXT_INSET = 16
const ICON_TEXT_INSET = 60

/**
 * A SwiftUI `List` in the inset grouped style filling the screen: native scrolling with the soft
 * scroll edge effect under the Liquid Glass navigation bar, pull to refresh through `refreshable`.
 */
export function ListScreen({ children, onRefresh, title, style }: ListScreenProps) {
  return (
    <Host style={[{ flex: 1 }, style]}>
      <NativeTreeProvider tree="swiftui">
        <List
          modifiers={[
            listStyle("insetGrouped"),
            scrollEdgeEffectStyle("soft", "top"),
            ...(onRefresh
              ? [
                  refreshable(async () => {
                    await onRefresh()
                  }),
                ]
              : []),
            ...(title ? [navigationTitle(title)] : []),
          ]}
        >
          {children}
        </List>
      </NativeTreeProvider>
    </Host>
  )
}

/**
 * A SwiftUI `Section` of a `ListScreen`, with the system's section header and a secondary
 * footnote footer. Outside a `ListScreen` (a sheet, a gallery) it draws the same inset grouped
 * card without a list: no scrolling, no cell highlight.
 */
export function ListSection({ title, footer, children }: ListSectionProps) {
  const tree = useNativeTree()
  if (tree === "swiftui") {
    return (
      <Section
        title={title}
        footer={
          footer ? (
            <Text modifiers={[foregroundStyle(system.secondaryLabel)]}>{footer}</Text>
          ) : undefined
        }
      >
        {children}
      </Section>
    )
  }
  const rows = Children.toArray(children)
  return (
    <Host matchContents={{ vertical: true }}>
      <NativeTreeProvider tree="swiftui">
        <VStack alignment="leading" spacing={7}>
          {title ? (
            <Text
              modifiers={[
                font({ textStyle: "footnote" }),
                foregroundStyle(system.secondaryLabel),
                padding({ horizontal: 20 }),
              ]}
            >
              {title}
            </Text>
          ) : null}
          <VStack
            alignment="leading"
            spacing={0}
            modifiers={[
              background(
                system.secondaryGroupedBackground,
                shapes.roundedRectangle({ cornerRadius: 26, roundedCornerStyle: "continuous" })
              ),
            ]}
          >
            {rows.map((row, index) => (
              <Fragment key={index}>
                {index > 0 ? (
                  <Divider
                    modifiers={[
                      padding({
                        leading:
                          isValidElement<ListRowProps>(row) && row.props.icon
                            ? ICON_TEXT_INSET
                            : TEXT_INSET,
                      }),
                    ]}
                  />
                ) : null}
                <VStack
                  modifiers={[
                    frame({ minHeight: 44, maxWidth: Infinity, alignment: "leading" }),
                    padding({ horizontal: 16, vertical: 11 }),
                  ]}
                >
                  {row}
                </VStack>
              </Fragment>
            ))}
          </VStack>
          {footer ? (
            <Text
              modifiers={[
                font({ textStyle: "footnote" }),
                foregroundStyle(system.secondaryLabel),
                padding({ horizontal: 20 }),
              ]}
            >
              {footer}
            </Text>
          ) : null}
        </VStack>
      </NativeTreeProvider>
    </Host>
  )
}

function RowIcon({
  icon,
  color,
  tile,
}: {
  icon: NonNullable<ListRowProps["icon"]>
  color: ListRowProps["iconColor"]
  tile?: boolean
}) {
  if (tile) {
    // Settings: a white glyph on a 29 pt continuous rounded square in the row's colour.
    return (
      <Image
        systemName={icon.sf}
        size={16}
        color={system.white}
        modifiers={[
          frame({ width: 29, height: 29 }),
          background(
            color ?? system.blue,
            shapes.roundedRectangle({ cornerRadius: 7, roundedCornerStyle: "continuous" })
          ),
        ]}
      />
    )
  }
  // A fixed column keeps the titles of rows with different symbols aligned.
  return (
    <Image
      systemName={icon.sf}
      modifiers={[
        font({ textStyle: "body" }),
        foregroundStyle(color ?? system.blue),
        frame({ width: 29 }),
      ]}
    />
  )
}

/**
 * A Settings-style row: an SF Symbol (plain or on a tinted tile), title and subtitle in Dynamic
 * Type text styles, a trailing value in the secondary label colour, a disclosure chevron or a
 * SwiftUI `Toggle`. Pressable rows are plain-style SwiftUI buttons, so the list highlights them.
 */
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
  accessibilityHint,
  menu,
  swipeActions,
}: ListRowProps) {
  const hasSwitch = switchValue !== undefined
  const a11y = [
    ...(accessibilityLabel ? [a11yLabel(accessibilityLabel)] : []),
    ...(accessibilityHint ? [a11yHint(accessibilityHint)] : []),
  ]
  if (hasSwitch && !iconTile && !value) {
    // The system Toggle row: its label (title, subtitle, symbol) and switch read as one control.
    return (
      <SwiftUIRoot>
        <Toggle
          isOn={switchValue}
          onIsOnChange={onSwitchChange}
          systemImage={icon?.sf}
          modifiers={[disabledModifier(!!disabled), ...a11y]}
        >
          <Text modifiers={destructive ? [foregroundStyle(system.red)] : []}>{title}</Text>
          {subtitle ? <Text>{subtitle}</Text> : null}
        </Toggle>
      </SwiftUIRoot>
    )
  }
  const content = (
    <HStack
      spacing={12}
      modifiers={[
        contentShape(shapes.rectangle()),
        // The list's own badge: a gray capsule on the trailing edge, like Mail's counts.
        ...(badge !== undefined && badge !== "" ? [badgeModifier(String(badge))] : []),
        ...(disabled ? [opacity(0.4)] : []),
        ...(onPress || hasSwitch ? [] : [accessibilityElement("combine"), ...a11y]),
      ]}
    >
      {avatar ? (
        <Avatar name={avatar} size={32} />
      ) : icon ? (
        <RowIcon
          icon={icon}
          color={iconColor ?? (destructive && !iconTile ? system.red : undefined)}
          tile={iconTile}
        />
      ) : null}
      <VStack alignment="leading" spacing={2}>
        <Text
          modifiers={[
            font(
              mono
                ? { design: "monospaced", textStyle: "subheadline" }
                : { textStyle: "body" }
            ),
            lineLimit(1),
            ...(mono ? [truncationMode("middle")] : []),
            foregroundStyle(destructive ? system.red : system.label),
          ]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            modifiers={[
              font({ textStyle: "footnote" }),
              foregroundStyle(system.secondaryLabel),
              lineLimit(2),
            ]}
          >
            {subtitle}
          </Text>
        ) : null}
      </VStack>
      <Spacer minLength={8} />
      {value ? (
        <Text
          modifiers={[
            font({ textStyle: "body" }),
            monospacedDigit(),
            lineLimit(1),
            foregroundStyle(valueColor ?? system.secondaryLabel),
          ]}
        >
          {value}
        </Text>
      ) : null}
      {hasSwitch ? (
        <Toggle
          label={title}
          isOn={switchValue}
          onIsOnChange={onSwitchChange}
          modifiers={[labelsHidden(), disabledModifier(!!disabled), ...a11y]}
        />
      ) : chevron ? (
        <Image
          systemName="chevron.right"
          modifiers={[
            font({ textStyle: "footnote", weight: "semibold" }),
            foregroundStyle(system.tertiaryLabel),
          ]}
        />
      ) : null}
    </HStack>
  )
  const row =
    onPress && !hasSwitch ? (
      <Button
        onPress={onPress}
        role={destructive ? "destructive" : "default"}
        modifiers={[buttonStyle("plain"), disabledModifier(!!disabled), ...a11y]}
      >
        {content}
      </Button>
    ) : (
      content
    )
  return <SwiftUIRoot>{withActions(row, menu, swipeActions)}</SwiftUIRoot>
}

/** A SwiftUI button for a row action (role destructive: red, and the system's placement). */
function ActionButton({ action, tinted }: { action: RowAction; tinted?: boolean }) {
  return (
    <Button
      label={action.label}
      systemImage={action.icon?.sf}
      role={action.destructive ? "destructive" : "default"}
      onPress={action.onPress}
      modifiers={tinted && !action.destructive ? [tint(system.blue)] : []}
    />
  )
}

/** Wraps a row in its context menu and swipe actions, when it has any. */
function withActions(row: ReactElement, menu?: RowAction[], swipe?: RowAction[]) {
  let out = row
  if (menu && menu.length > 0) {
    const ordered = [...menu.filter((a) => !a.destructive), ...menu.filter((a) => a.destructive)]
    out = (
      <ContextMenu>
        <ContextMenu.Items>
          {ordered.map((action) => (
            <ActionButton key={action.label} action={action} />
          ))}
        </ContextMenu.Items>
        <ContextMenu.Trigger>{out}</ContextMenu.Trigger>
      </ContextMenu>
    )
  }
  if (swipe && swipe.length > 0) {
    out = (
      <SwipeActions>
        {out}
        <SwipeActions.Actions edge="trailing">
          {swipe.map((action) => (
            <ActionButton key={action.label} action={action} tinted />
          ))}
        </SwipeActions.Actions>
      </SwipeActions>
    )
  }
  return out
}
