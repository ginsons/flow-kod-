import {
  createActionSignature,
  dispatchInquiryNotifications,
  InquiryPayload,
  validateAndBuildInquiry,
} from '../../server/inquiryMailer.ts';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: Partial<InquiryPayload>;
  try {
    body = (await req.json()) as Partial<InquiryPayload>;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const validation = validateAndBuildInquiry(body);
  if (!validation.ok) {
    return new Response(JSON.stringify({ error: validation.error }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const baseUrl = new URL(req.url).origin;
  const dispatchResult = await dispatchInquiryNotifications(validation.record, baseUrl);
  const transferToken = createActionSignature(validation.record.referenceId, 'transfer');

  return new Response(
    JSON.stringify({
      success: true,
      inquiry: validation.record,
      clientInvoiceSent: dispatchResult.clientInvoiceSent,
      transferToken,
    }),
    {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
