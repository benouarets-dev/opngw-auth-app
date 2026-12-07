import { SelectRow, TextFieldRow } from './kit';
import type { FieldProps, PickerRowProps } from './form.types';

// The app's form rows on the kit's: a SwiftUI TextField / Picker on iOS, a Material TextField /
// dropdown on Android. Multiline fields (values, keys, certificates) are monospaced.

export function Field({ label, initial, onChange, secure, autoFocus, multiline }: FieldProps) {
  return (
    <TextFieldRow
      label={label}
      defaultValue={initial}
      onChangeText={onChange}
      secure={secure}
      autoFocus={autoFocus}
      multiline={multiline}
      mono={multiline}
    />
  );
}

export function PickerRow<T extends string>({
  label,
  value,
  options,
  onChange,
}: PickerRowProps<T>) {
  return <SelectRow label={label} value={value} options={options} onChange={onChange} />;
}
