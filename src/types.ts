import { Email, Regex, Str } from '@cloudflare/itty-router-openapi';

export interface EmailDto {
  name: string;
  email: string;
  verifyEmail: string;
  phone: string;
  body: string;
  turnstileToken: string;
  dateSent: string;
}

export const EmailDetails = {
  // Also used as the email's sender name, so it can't contain line breaks or angle brackets.
  // biome-ignore lint/suspicious/noExplicitAny: itty-router-openapi types are incomplete
  name: new Regex({ pattern: /^[^\p{Control}<>]{2,70}$/u } as any),
  email: new Email({ example: 'john.appleseed@example.com', required: true }),
  verifyEmail: new Email({
    example: 'john.appleseed@example.com',
    required: true,
  }),
  // biome-ignore lint/suspicious/noExplicitAny: itty-router-openapi types are incomplete
  phone: new Regex({ pattern: /^[-\d\s+().]{4,20}$/ } as any),
  // Any text, line breaks included. Brevo escapes HTML in params when it fills in the template.
  // biome-ignore lint/suspicious/noExplicitAny: itty-router-openapi types are incomplete
  body: new Regex({ pattern: /^[\s\S]{4,1000}$/ } as any),
  turnstileToken: new Str({ example: 'abc123', required: false }),
};

export interface WebsiteDetails {
  websiteName: string;
  websiteOwnerName: string;
  recipientEmail: string;
  language: string;
  turnstileSecret: string;
  timeZone: string;
  brevo: string;
}

export interface SiteVerifyResponse {
  success: boolean;
  'error-codes': string[];
  challenge_ts: string;
  hostname: string;
}

export interface BrevoResponse {
  messageId: string;
}
