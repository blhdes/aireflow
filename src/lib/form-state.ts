// What a form's Server Action returns to useActionState. Safe for client components.

export type FormState<Field extends string> = {
  /** What the user typed, so the form can be refilled after an error. */
  values?: Partial<Record<Field, string>>;
  errors?: Partial<Record<Field, string[]>>;
  /** Problem that isn't about a single field. */
  message?: string;
  /** Confirmation when the action worked and the page stays where it is. */
  success?: string;
};

export function readFormValues<Field extends string>(
  formData: FormData,
  fields: readonly Field[],
): Record<Field, string> {
  const entries = fields.map((field) => [field, String(formData.get(field) ?? "")] as const);
  return Object.fromEntries(entries) as Record<Field, string>;
}
