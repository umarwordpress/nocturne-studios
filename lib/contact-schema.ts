export type ContactPayload = {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactPayload, string>>;

export const emptyContact: ContactPayload = {
  firstName: "",
  lastName: "",
  email: "",
  company: "",
  service: "",
  budget: "",
  message: "",
};

// Deliberately permissive: one @, a dot in the domain, no spaces. Anything
// stricter rejects real addresses.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Shared by the form and the API route so the browser and the server can never
 * disagree about what counts as valid.
 */
export function validateContact(input: Partial<ContactPayload>): ContactErrors {
  const errors: ContactErrors = {};

  if (!input.firstName?.trim()) {
    errors.firstName = "First name is required.";
  } else if (input.firstName.trim().length > 80) {
    errors.firstName = "That name is too long.";
  }

  if (!input.lastName?.trim()) {
    errors.lastName = "Last name is required.";
  } else if (input.lastName.trim().length > 80) {
    errors.lastName = "That name is too long.";
  }

  if (!input.email?.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL.test(input.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (input.company && input.company.length > 120) {
    errors.company = "That company name is too long.";
  }

  if (!input.service?.trim()) {
    errors.service = "Pick the service you need.";
  }

  const message = input.message?.trim() ?? "";
  if (!message) {
    errors.message = "Tell us a little about your project.";
  } else if (message.length < 20) {
    errors.message = "A few more details would help — 20 characters minimum.";
  } else if (message.length > 4000) {
    errors.message = "Please keep it under 4000 characters.";
  }

  return errors;
}

export const MESSAGE_MAX = 4000;
