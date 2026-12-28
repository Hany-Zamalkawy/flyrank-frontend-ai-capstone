"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import type { AuthMode } from "@/types/auth";
import {
  type AuthFieldErrors,
  type AuthFormValues,
  validateAuthInput,
} from "./authModel";

export function useAuthViewModel() {
  const router = useRouter();
  const { login, register } = useAuth();

  const [mode, setMode] = useState<AuthMode>("login");
  const [values, setValues] = useState<AuthFormValues>({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [loading, setLoading] = useState(false);

  const updateField = useCallback(
    <K extends keyof AuthFormValues>(field: K, value: AuthFormValues[K]) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        if (!prev[field] && !prev.form) return prev;
        const next = { ...prev };
        delete next[field];
        delete next.form;
        return next;
      });
    },
    []
  );

  const toggleMode = useCallback(() => {
    setMode((prev) => (prev === "login" ? "register" : "login"));
    setErrors({});
  }, []);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (loading) return;

      const validation = validateAuthInput(values, mode);
      if (!validation.success) {
        setErrors(validation.errors);
        return;
      }

      setLoading(true);
      setErrors({});

      try {
        if (mode === "login") {
          login(validation.data.email, validation.data.password);
        } else {
          register(
            validation.data.email,
            validation.data.password,
            validation.data.name
          );
        }
        router.push("/books");
      } catch (err) {
        setErrors({
          form:
            err instanceof Error
              ? err.message
              : "Authentication failed. Please try again.",
        });
      } finally {
        setLoading(false);
      }
    },
    [loading, login, mode, register, router, values]
  );

  return {
    mode,
    values,
    errors,
    loading,
    updateField,
    toggleMode,
    handleSubmit,
  };
}
