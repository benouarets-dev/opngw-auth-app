import { AnimatedVisibility, Column, EnterTransition, ExitTransition, ListItem, Text } from "@expo/ui/jetpack-compose"
import { clickable, fillMaxWidth, semantics } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"

import type { DisclosureProps } from "./disclosure.types"
import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import { useTheme } from "./theme"

/** A list item that expands its content with Material's expand/shrink transition. */
export function Disclosure({ title, children, defaultExpanded = false, onExpandedChange }: DisclosureProps) {
  const { colors } = useTheme()
  const [expanded, setExpanded] = useState(defaultExpanded)
  const toggle = () => {
    setExpanded(!expanded)
    onExpandedChange?.(!expanded)
  }
  return (
    <ComposeRoot>
      <Column modifiers={[fillMaxWidth()]}>
        <ListItem
          colors={{ containerColor: "transparent" }}
          modifiers={[
            clickable(toggle),
            semantics({ contentDescription: `${title}, ${expanded ? "expanded" : "collapsed"}` }),
          ]}
        >
          <ListItem.HeadlineContent>
            <Text color={colors.foreground}>{title}</Text>
          </ListItem.HeadlineContent>
          <ListItem.TrailingContent>
            <ComposeSymbol
              icon={expanded ? { sf: "chevron.up", md: "expand_less" } : { sf: "chevron.down", md: "expand_more" }}
              size={22}
              color={colors.mutedForeground}
            />
          </ListItem.TrailingContent>
        </ListItem>
        <AnimatedVisibility
          visible={expanded}
          enterTransition={EnterTransition.expandVertically()}
          exitTransition={ExitTransition.shrinkVertically()}
        >
          <Column modifiers={[fillMaxWidth()]}>{children}</Column>
        </AnimatedVisibility>
      </Column>
    </ComposeRoot>
  )
}
