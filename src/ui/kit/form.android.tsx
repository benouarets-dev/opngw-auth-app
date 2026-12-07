import {
  Column,
  DropdownMenu,
  DropdownMenuItem,
  IconButton,
  ListItem,
  Row,
  Slider,
  Text,
  TextField,
  useNativeState,
} from "@expo/ui/jetpack-compose"
import { alpha, clickable, fillMaxWidth, padding, semantics } from "@expo/ui/jetpack-compose/modifiers"
import { useState } from "react"

import { clampStep, defaultFormat } from "./form.shared"
import type {
  SelectRowProps,
  SliderRowProps,
  StepperRowProps,
  TextFieldRowProps,
} from "./form.types"
import { ComposeRoot, ComposeSymbol } from "./internal/compose"
import { useTheme } from "./theme"

const KEYBOARD = { default: "text", email: "email", number: "decimal", url: "uri" } as const

/** A Material 3 filled `TextField` with a floating label. */
export function TextFieldRow({
  label,
  defaultValue = "",
  onChangeText,
  onSubmit,
  secure,
  multiline,
  mono,
  keyboard = "default",
  disabled,
}: TextFieldRowProps) {
  const value = useNativeState(defaultValue)
  return (
    <ComposeRoot>
      <TextField
        value={value}
        onValueChange={onChangeText}
        singleLine={!multiline}
        minLines={multiline ? 3 : undefined}
        enabled={!disabled}
        visualTransformation={secure ? "password" : "none"}
        textStyle={mono ? { fontFamily: "monospace" } : undefined}
        keyboardOptions={{
          keyboardType: secure ? "password" : KEYBOARD[keyboard],
          imeAction: onSubmit && !multiline ? "done" : "default",
        }}
        keyboardActions={onSubmit ? { onDone: onSubmit } : undefined}
        modifiers={[fillMaxWidth(), padding(12, 6, 12, 6)]}
      >
        <TextField.Label>
          <Text>{label}</Text>
        </TextField.Label>
      </TextField>
    </ComposeRoot>
  )
}

/** A list item showing the choice; a tap opens a Material `DropdownMenu` of the options. */
export function SelectRow<T extends string>({
  label,
  value,
  options,
  onChange,
  icon,
  disabled,
}: SelectRowProps<T>) {
  const { colors } = useTheme()
  const [open, setOpen] = useState(false)
  const current = options.find((o) => o.value === value)?.label ?? value
  return (
    <ComposeRoot>
      <DropdownMenu expanded={open} onDismissRequest={() => setOpen(false)}>
        <DropdownMenu.Trigger>
          <ListItem
            colors={{ containerColor: "transparent" }}
            modifiers={[
              ...(disabled ? [alpha(0.38)] : [clickable(() => setOpen(true))]),
              semantics({ contentDescription: `${label}: ${current}` }),
            ]}
          >
            <ListItem.HeadlineContent>
              <Text color={colors.foreground}>{label}</Text>
            </ListItem.HeadlineContent>
            {icon ? (
              <ListItem.LeadingContent>
                <ComposeSymbol icon={icon} size={24} color={colors.foreground} />
              </ListItem.LeadingContent>
            ) : null}
            <ListItem.TrailingContent>
              <Row horizontalArrangement={{ spacedBy: 4 }} verticalAlignment="center">
                <Text style={{ typography: "labelLarge" }} color={colors.mutedForeground}>
                  {current}
                </Text>
                <ComposeSymbol
                  icon={{ sf: "chevron.up.chevron.down", md: "arrow_drop_down" }}
                  size={20}
                  color={colors.mutedForeground}
                />
              </Row>
            </ListItem.TrailingContent>
          </ListItem>
        </DropdownMenu.Trigger>
        <DropdownMenu.Items>
          {options.map((option) => (
            <DropdownMenuItem
              key={option.value}
              onClick={() => {
                setOpen(false)
                onChange(option.value)
              }}
            >
              <DropdownMenuItem.Text>
                <Text>{option.label}</Text>
              </DropdownMenuItem.Text>
              {option.value === value ? (
                <DropdownMenuItem.LeadingIcon>
                  <ComposeSymbol icon={{ sf: "checkmark", md: "check" }} size={20} color={colors.foreground} />
                </DropdownMenuItem.LeadingIcon>
              ) : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenu.Items>
      </DropdownMenu>
    </ComposeRoot>
  )
}

/** A Material 3 `Slider` under its label, with the value trailing. */
export function SliderRow({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step,
  format = defaultFormat,
  disabled,
}: SliderRowProps) {
  const { colors } = useTheme()
  // Compose counts the stops between the ends.
  const steps = step ? Math.max(0, Math.round((max - min) / step) - 1) : 0
  return (
    <ComposeRoot>
      <Column modifiers={[fillMaxWidth(), padding(16, 10, 16, 4)]}>
        <Row modifiers={[fillMaxWidth()]} horizontalArrangement="spaceBetween">
          <Text color={colors.foreground}>{label}</Text>
          <Text style={{ typography: "labelLarge" }} color={colors.mutedForeground}>
            {format(value)}
          </Text>
        </Row>
        <Slider
          value={value}
          min={min}
          max={max}
          steps={steps}
          enabled={!disabled}
          onValueChange={(v) => onChange(clampStep(v, min, max, step))}
          modifiers={[fillMaxWidth()]}
        />
      </Column>
    </ComposeRoot>
  )
}

/** A list item with the value and Material − and + icon buttons trailing. */
export function StepperRow({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  format = defaultFormat,
  disabled,
}: StepperRowProps) {
  const { colors } = useTheme()
  const set = (next: number) => onChange(clampStep(next, min, max, step))
  return (
    <ComposeRoot>
      <ListItem colors={{ containerColor: "transparent" }} modifiers={disabled ? [alpha(0.38)] : []}>
        <ListItem.HeadlineContent>
          <Text color={colors.foreground}>{label}</Text>
        </ListItem.HeadlineContent>
        <ListItem.TrailingContent>
          <Row horizontalArrangement={{ spacedBy: 4 }} verticalAlignment="center">
            <IconButton
              onClick={() => set(value - step)}
              enabled={!disabled && value > min}
              modifiers={[semantics({ contentDescription: `Decrease ${label}` })]}
            >
              <ComposeSymbol icon={{ sf: "minus", md: "remove" }} size={22} color={colors.foreground} />
            </IconButton>
            <Text style={{ typography: "titleMedium" }} color={colors.foreground}>
              {format(value)}
            </Text>
            <IconButton
              onClick={() => set(value + step)}
              enabled={!disabled && value < max}
              modifiers={[semantics({ contentDescription: `Increase ${label}` })]}
            >
              <ComposeSymbol icon={{ sf: "plus", md: "add" }} size={22} color={colors.foreground} />
            </IconButton>
          </Row>
        </ListItem.TrailingContent>
      </ListItem>
    </ComposeRoot>
  )
}
