import type { ReactNode } from "react";
import type { InputProps } from "@flowops/ui";

export type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

export type EmailFieldProps = Omit<InputProps, "type" | "className">;
export type PasswordFieldProps = Omit<InputProps, "type" | "className">;
