import {
  AbandonedInquiryPayload,
  dispatchAbandonedDraftAlert,
} from '../../server/inquiryMailer.ts';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let payload: AbandonedInquiryPayload = {};
  try {
    const text = await req.text();
    payload = text ? (JSON.parse(text) as AbandonedInquiryPayload) : {};
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const result = await dispatchAbandonedDraftAlert(payload);
  return new Response(JSON.stringify({ ok: true, ...result }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
