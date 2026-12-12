import {
  reportTransferConfirmed,
  verifyActionSignature,
} from '../../server/inquiryMailer.ts';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: { referenceId?: string; transferToken?: string };
  try {
    body = (await req.json()) as { referenceId?: string; transferToken?: string };
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { referenceId, transferToken } = body;
  if (
    !referenceId ||
    !transferToken ||
    !verifyActionSignature(referenceId, 'transfer', transferToken)
  ) {
    return new Response(JSON.stringify({ error: 'Invalid transfer token' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const baseUrl = new URL(req.url).origin;
  const result = await reportTransferConfirmed(referenceId, baseUrl);
  return new Response(
    JSON.stringify({
      ok: true,
      paymentStatus: result.record?.paymentStatus || 'pending_verification',
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
