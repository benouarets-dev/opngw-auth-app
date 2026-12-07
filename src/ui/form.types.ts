// Form rows for sheets that create or change something (the console's forms): a text field,
// a secure field and a picker, each one row of a Section.

export interface FieldProps {
  /** Shown as the placeholder (iOS Settings style) and the label on Android. */
  label: string;
  /** The value the field starts with (e.g. an existing KV value). */
  initial?: string;
  onChange: (value: string) => void;
  secure?: boolean;
  autoFocus?: boolean;
  /** Several lines (e.g. a secret's value). */
  multiline?: boolean;
}

export interface PickerRowProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}
