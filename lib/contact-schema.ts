export const roleOptions = ["Creator", "Brand", "Agency", "Other"] as const;

export type ContactPayload = {
  name: string;
  email: string;
  role: string;
  company: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactPayload, string>>;

export const emptyContact: ContactPayload = {
  name: "",
  email: "",
  role: "",
  company: "",
  message: "",
};

export const MESSAGE_MAX = 4000;

// Deliberately permissive: one @, a dot in the domain, no spaces. Anything
// stricter rejects real addresses.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Shared by the form and the API route so the browser and the server can never
 * disagree about what counts as valid.
 */
export function validateContact(input: Partial<ContactPayload>): ContactErrors {
  const errors: ContactErrors = {};
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const name = str(input.name);
  if (!name) errors.name = "Name is required.";
  else if (name.length > 120) errors.name = "That name is too long.";

  const email = str(input.email);
  if (!email) errors.email = "Email is required.";
  else if (email.length > 254 || !EMAIL.test(email)) errors.email = "Enter a valid email address.";

  if (!(roleOptions as readonly string[]).includes(str(input.role))) {
    errors.role = "Tell us who you are.";
  }

  if (str(input.company).length > 160) errors.company = "That company name is too long.";

  const message = str(input.message);
  if (!message) errors.message = "Tell us what you need.";
  else if (message.length < 20) errors.message = "A few more details would help (20 characters minimum).";
  else if (message.length > MESSAGE_MAX) errors.message = `Please keep it under ${MESSAGE_MAX} characters.`;

  return errors;
}
