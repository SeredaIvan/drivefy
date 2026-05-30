/**
 * Capitalizes the first letter of a string.
 */
export const capitalize = (value?: string): string | undefined => {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
};
