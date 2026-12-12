import { parsePhoneNumberFromString } from "libphonenumber-js";

export function normalizeKenyanPhoneNumber(value: string): string | null {
  const phone = parsePhoneNumberFromString(value.trim(), "KE");
  if (!phone || phone.country !== "KE" || !phone.isValid()) return null;
  return phone.number;
}
