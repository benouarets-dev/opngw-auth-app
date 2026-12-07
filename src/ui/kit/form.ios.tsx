import {
  HStack,
  Picker,
  SecureField,
  Slider,
  Spacer,
  Stepper,
  Text,
  TextField,
  useNativeState,
  VStack,
} from "@expo/ui/swift-ui"
import {
  autocorrectionDisabled,
  disabled as disabledModifier,
  font,
  foregroundStyle,
  keyboardType,
  monospacedDigit,
  onSubmit as submitModifier,
  tag,
  textInputAutocapitalization,
} from "@expo/ui/swift-ui/modifiers"

import { clampStep, defaultFormat } from "./form.shared"
import type {
  SelectRowProps,
  SliderRowProps,
  StepperRowProps,
  TextFieldRowProps,
} from "./form.types"
import { SwiftUIRoot, system } from "./internal/apple"

const KEYBOARD = {
  default: "default",
  email: "email-address",
  number: "decimal-pad",
  url: "url",
} as const

/**
 * A SwiftUI `TextField` (or `SecureField`) row, Settings style: the label is the placeholder.
 * Email, URL and secure fields never auto-capitalize or autocorrect.
 */
export function TextFieldRow({
  label,
  defaultValue = "",
  onChangeText,
  onSubmit,
  secure,
  multiline,
  mono,
  autoFocus,
  keyboard = "default",
  disabled,
}: TextFieldRowProps) {
  const text = useNativeState(defaultValue)
  let current = defaultValue
  const change = (value: string) => {
    current = value
    onChangeText?.(value)
  }
  const plain = secure || keyboard !== "default"
  const modifiers = [
    keyboardType(KEYBOARD[keyboard]),
    ...(plain ? [textInputAutocapitalization("never"), autocorrectionDisabled()] : []),
    ...(mono ? [font({ design: "monospaced", textStyle: "body" })] : []),
    ...(onSubmit ? [submitModifier(() => onSubmit(current))] : []),
    ...(disabled ? [disabledModifier(true)] : []),
  ]
  return (
    <SwiftUIRoot>
      {secure ? (
        <SecureField
          text={text}
          placeholder={label}
          autoFocus={autoFocus}
          onTextChange={change}
          modifiers={modifiers}
        />
      ) : (
        <TextField
          text={text}
          placeholder={label}
          autoFocus={autoFocus}
          onTextChange={change}
          axis={multiline ? "vertical" : "horizontal"}
          modifiers={modifiers}
        />
      )}
    </SwiftUIRoot>
  )
}

/** A SwiftUI `Picker` in the menu style: the label leading, the choice trailing. */
export function SelectRow<T extends string>({
  label,
  value,
  options,
  onChange,
  icon,
  disabled,
}: SelectRowProps<T>) {
  return (
    <SwiftUIRoot>
      <Picker<string>
        label={label}
        systemImage={icon?.sf}
        selection={value}
        onSelectionChange={(v) => onChange(v as T)}
        modifiers={disabled ? [disabledModifier(true)] : []}
      >
        {options.map((option) => (
          <Text key={option.value} modifiers={[tag(option.value)]}>
            {option.label}
          </Text>
        ))}
      </Picker>
    </SwiftUIRoot>
  )
}

/** A SwiftUI `Slider` under its label, with the value trailing. */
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
  return (
    <SwiftUIRoot>
      <VStack alignment="leading" spacing={4}>
        <HStack>
          <Text>{label}</Text>
          <Spacer />
          <Text modifiers={[monospacedDigit(), foregroundStyle(system.secondaryLabel)]}>
            {format(value)}
          </Text>
        </HStack>
        <Slider
          value={value}
          min={min}
          max={max}
          step={step}
          onValueChange={(v) => onChange(clampStep(v, min, max, step))}
          modifiers={disabled ? [disabledModifier(true)] : []}
        />
      </VStack>
    </SwiftUIRoot>
  )
}

/** A SwiftUI `Stepper`: the label with the value, − and + trailing. */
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
  return (
    <SwiftUIRoot>
      <Stepper
        label={`${label}: ${format(value)}`}
        value={value}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => onChange(clampStep(v, min, max, step))}
        modifiers={disabled ? [disabledModifier(true)] : []}
      />
    </SwiftUIRoot>
  )
}
