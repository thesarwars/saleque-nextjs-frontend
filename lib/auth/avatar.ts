/** First letter for avatar fallback: name, then email. */

export function getAvatarInitials(
  name?: string | null,
  email?: string | null
): string {
  const trimmedName = name?.trim();
  if (trimmedName) {
    return trimmedName.charAt(0).toUpperCase();
  }

  const trimmedEmail = email?.trim();
  if (trimmedEmail) {
    return trimmedEmail.charAt(0).toUpperCase();
  }

  return "?";
}
