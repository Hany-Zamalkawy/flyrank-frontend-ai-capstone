import { z } from "zod";
import type { AuthMode } from "@/types/auth";

export const authSchema = z.object({
  name: z.string().trim().max(60, "Name must be 60 characters or fewer.").optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email address is required.")
    .email("Enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters."),
});

export interface AuthFormValues {
  name: string;
  email: string;
  password: string;
}

export type AuthFieldErrors = Partial<Record<keyof AuthFormValues | "form", string>>;

export function validateAuthInput(
  values: AuthFormValues,
  mode: AuthMode
): { success: true; data: AuthFormValues } | { success: false; errors: AuthFieldErrors } {
  const result = authSchema.safeParse(values);
  if (!result.success) {
    const errors: AuthFieldErrors = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0] as keyof AuthFormValues | undefined;
      if (key && !errors[key]) {
        errors[key] = issue.message;
      }
    }
    return { success: false, errors };
  }

  if (mode === "register" && values.name.trim().length > 0 && values.name.trim().length < 2) {
    return {
      success: false,
      errors: { name: "Name must be at least 2 characters." },
    };
  }

  return {
    success: true,
    data: {
      name: result.data.name ?? "",
      email: result.data.email,
      password: result.data.password,
    },
  };
}
