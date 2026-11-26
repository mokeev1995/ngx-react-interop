/** The validation errors Signal Forms hands to a control's `errors` input. */
export type FormErrors = readonly { readonly kind: string; readonly message?: string }[];

/**
 * Props that show Signal Forms errors on a React field (MUI `TextField` and similar): `error` and
 * `helperText` with the first error's message (or its kind). Pass `touched` to hide errors until
 * the user has interacted with the field.
 *
 * @example
 * ```ts
 * injectReactComponent(TextField, {
 *   props: () => formErrorProps(this.errors(), { touched: this.touched() }),
 * });
 * ```
 */
export function formErrorProps(
  errors: FormErrors,
  options: { readonly touched?: boolean } = {},
): { error: boolean; helperText: string | undefined } {
  const first = options.touched === false ? undefined : errors[0];
  return { error: !!first, helperText: first ? (first.message ?? first.kind) : undefined };
}
