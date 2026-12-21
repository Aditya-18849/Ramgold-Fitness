import { business } from "./business";
import type { Draft } from "@/components/membership/EnquiryProvider";

export type Errors = Partial<Record<keyof Draft, string>>;

/** Accepts Indian mobile numbers with or without +91, 91 or a leading 0. */
export function normalisePhone(raw: string) {
  const digits = raw.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function validate(d: Draft): Errors {
  const e: Errors = {};
  if (d.name.trim().length < 2) e.name = "Enter your full name.";
  if (!d.phone.trim()) e.phone = "Enter your phone number.";
  else if (!normalisePhone(d.phone)) e.phone = "Enter a 10-digit Indian mobile number.";
  if (!d.interest) e.interest = "Choose what you would like to ask about.";
  if (d.message.length > 600) e.message = "Keep your message under 600 characters.";
  return e;
}

export function compose(d: Draft) {
  return [
    `Hello ${business.name}, I would like to enquire about membership.`,
    "",
    `Name: ${d.name.trim()}`,
    `Phone: +91 ${normalisePhone(d.phone)}`,
    `Interest: ${d.interest}`,
    ...(d.message.trim() ? [`Message: ${d.message.trim()}`] : []),
  ].join("\n");
}

export const whatsappUrl = (text: string) => `https://wa.me/${business.whatsapp.number}?text=${encodeURIComponent(text)}`;
