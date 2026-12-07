import { useState } from "react"
import { Pressable, Text, TextInput, View } from "react-native"

import { clampStep, defaultFormat } from "./form.shared"
import type {
  SelectRowProps,
  SliderRowProps,
  StepperRowProps,
  TextFieldRowProps,
} from "./form.types"
import { useTheme } from "./theme"

const KEYBOARD = {
  default: "default",
  email: "email-address",
  number: "decimal-pad",
  url: "url",
} as const

function useRowStyle() {
  const { colors } = useTheme()
  return {
    colors,
    row: { paddingHorizontal: 16, paddingVertical: 12, gap: 6 } as const,
    label: { fontSize: 15, color: colors.foreground } as const,
    value: { fontSize: 15, color: colors.mutedForeground, fontVariant: ["tabular-nums"] } as const,
  }
}

/** A text input row (React Native `TextInput`). */
export function TextFieldRow({
  label,
  defaultValue,
  onChangeText,
  onSubmit,
  secure,
  multiline,
  mono,
  autoFocus,
  keyboard = "default",
  disabled,
}: TextFieldRowProps) {
  const { colors, row } = useRowStyle()
  return (
    <View style={row}>
      <TextInput
        defaultValue={defaultValue}
        placeholder={label}
        placeholderTextColor={colors.mutedForeground}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit ? (e) => onSubmit(e.nativeEvent.text) : undefined}
        secureTextEntry={secure}
        multiline={multiline}
        autoFocus={autoFocus}
        editable={!disabled}
        keyboardType={KEYBOARD[keyboard]}
        autoCapitalize={secure || keyboard !== "default" ? "none" : "sentences"}
        accessibilityLabel={label}
        style={{
          fontSize: 15,
          color: colors.foreground,
          minHeight: multiline ? 72 : undefined,
          fontFamily: mono ? "monospace" : undefined,
        }}
      />
    </View>
  )
}

/** A row that shows the choice and opens the options under it. */
export function SelectRow<T extends string>({ label, value, options, onChange, disabled }: SelectRowProps<T>) {
  const { colors, row, label: labelStyle, value: valueStyle } = useRowStyle()
  const [open, setOpen] = useState(false)
  const current = options.find((o) => o.value === value)?.label ?? value
  return (
    <View style={row}>
      <Pressable
        disabled={disabled}
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current}`}
        style={{ flexDirection: "row", justifyContent: "space-between", opacity: disabled ? 0.4 : 1 }}
      >
        <Text style={labelStyle}>{label}</Text>
        <Text style={valueStyle}>{current} ▾</Text>
      </Pressable>
      {open
        ? options.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => {
                setOpen(false)
                onChange(option.value)
              }}
              accessibilityRole="menuitem"
              style={{ paddingVertical: 6 }}
            >
              <Text
                style={{
                  fontSize: 15,
                  color: option.value === value ? colors.foreground : colors.mutedForeground,
                  fontWeight: option.value === value ? "600" : "400",
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          ))
        : null}
    </View>
  )
}

/** A track with tap-to-set positions (the web has no native slider in React Native). */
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
  const { colors, row, label: labelStyle, value: valueStyle } = useRowStyle()
  const [width, setWidth] = useState(1)
  const share = (value - min) / (max - min || 1)
  return (
    <View style={row}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={labelStyle}>{label}</Text>
        <Text style={valueStyle}>{format(value)}</Text>
      </View>
      <Pressable
        disabled={disabled}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width || 1)}
        onPress={(e) => onChange(clampStep(min + (e.nativeEvent.locationX / width) * (max - min), min, max, step))}
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now: value, text: format(value) }}
        style={{ height: 24, justifyContent: "center" }}
      >
        <View style={{ height: 4, borderRadius: 2, backgroundColor: colors.muted }}>
          <View style={{ width: `${share * 100}%`, height: 4, borderRadius: 2, backgroundColor: colors.primary }} />
        </View>
      </Pressable>
    </View>
  )
}

/** The value with − and + buttons. */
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
  const { colors, row, label: labelStyle, value: valueStyle } = useRowStyle()
  const button = (text: string, next: number, enabled: boolean) => (
    <Pressable
      disabled={!enabled}
      onPress={() => onChange(clampStep(next, min, max, step))}
      accessibilityRole="button"
      accessibilityLabel={`${text === "−" ? "Decrease" : "Increase"} ${label}`}
      style={{
        width: 32,
        height: 28,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.muted,
        opacity: enabled ? 1 : 0.4,
      }}
    >
      <Text style={{ fontSize: 17, color: colors.foreground }}>{text}</Text>
    </Pressable>
  )
  return (
    <View style={[row, { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }]}>
      <Text style={labelStyle}>{label}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        {button("−", value - step, !disabled && value > min)}
        <Text style={valueStyle}>{format(value)}</Text>
        {button("+", value + step, !disabled && value < max)}
      </View>
    </View>
  )
}
