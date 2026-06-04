import { AuthApiError } from "@/lib/auth/api";

const FRIENDLY: Record<string, string> = {
  E_BAD_CREDENTIALS: "Invalid email or password.",
  E_EMAIL_TAKEN: "An account with this email already exists.",
  E_LOGIN_LOCKED: "Too many failed attempts. Try again later.",
  E_TOKEN_EXPIRED: "This link has expired. Request a new one.",
  E_USER_SUSPENDED: "Your account has been suspended.",
  E_VALIDATION: "Please check your input and try again.",
};

export function authErrorMessage(error: unknown): string {
  if (error instanceof AuthApiError) {
    return FRIENDLY[error.code] ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
