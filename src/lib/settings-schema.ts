import { z } from "zod";

export const BIO_MAX_LENGTH = 160;
export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 60;

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (value === "") return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Enter a valid URL starting with http:// or https://." }
  );

export const settingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(
      NAME_MIN_LENGTH,
      `Display name must be at least ${NAME_MIN_LENGTH} characters.`
    )
    .max(
      NAME_MAX_LENGTH,
      `Display name must be ${NAME_MAX_LENGTH} characters or fewer.`
    ),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Enter a valid email address."),
  website: optionalHttpUrlSchema,
  bio: z
    .string()
    .max(BIO_MAX_LENGTH, `Bio must be ${BIO_MAX_LENGTH} characters or fewer.`),
  notifications: z.boolean(),
});

export type SettingsFormValues = z.infer<typeof settingsSchema>;
export type SettingsFieldErrors = Partial<
  Record<keyof SettingsFormValues, string>
>;

export function validateSettings(
  values: SettingsFormValues
):
  | { success: true; data: SettingsFormValues }
  | { success: false; errors: SettingsFieldErrors } {
  const result = settingsSchema.safeParse(values);
  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: SettingsFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof SettingsFormValues | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return { success: false, errors };
}
