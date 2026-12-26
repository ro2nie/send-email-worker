import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker from './index';

const env = {
  example: JSON.stringify({
    websiteName: 'example.com',
    websiteOwnerName: 'Owner',
    language: 'en-GB',
    recipientEmail: 'owner@example.com',
    turnstileSecret: 'secret',
    timeZone: 'UTC',
    brevo: 'brevo-api-key',
  }),
};

const validEmail = {
  name: 'Test Person',
  email: 'test@example.com',
  verifyEmail: 'test@example.com',
  phone: '07700 900000',
  body: 'Hello there',
  turnstileToken: 'token',
};

const send = (fields: Partial<typeof validEmail>): Promise<Response> =>
  worker.fetch(
    new Request('https://worker.example/example/api/send/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...validEmail, ...fields }),
    }),
    env,
    {},
  );

describe('POST /:websiteName/api/send/', () => {
  // Stands in for both Turnstile and Brevo, so no test can send a real email.
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockImplementation(async () =>
      Response.json({ success: true, messageId: '123' }),
    );
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it.each([
    "We'd like to book",
    'We’d like to book',
    'Is it £200 (plus 20%) for 20+ people & a dog?',
    'Arriving 12/07/2027; reply to me@example.com',
    'First paragraph\n\nSecond "paragraph" 😊',
    'a'.repeat(1000),
  ])('should send the message %j unchanged', async (body) => {
    const response = await send({ body });

    expect(response.status).toBe(200);
    const brevoRequest = JSON.parse(fetchMock.mock.lastCall?.[1].body);
    expect(brevoRequest.params.customerEmailBody).toBe(body);
  });

  it.each([
    "Mary O'Brien",
    'Anne-Marie Jones',
    'Dr. Siân Christopher Montgomery',
    'Tom & Jane, 1st Newtown Scouts',
  ])('should accept the name %j', async (name) => {
    expect((await send({ name })).status).toBe(200);
  });

  it.each(['(01588) 620450', '+44 7700 900000', '01588-620450'])(
    'should accept the phone number %j',
    async (phone) => {
      expect((await send({ phone })).status).toBe(200);
    },
  );

  it.each([
    { body: 'Hey' },
    { body: 'a'.repeat(1001) },
    { name: 'A' },
    { name: 'a'.repeat(71) },
    { name: 'Test\nPerson' },
    { name: 'Test <test@example.com>' },
    { phone: 'not a number' },
  ])('should reject %j', async (fields) => {
    expect((await send(fields)).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
