import {
  DEFAULT_DEPOSIT_PAYMENT_URL,
  findStoredInquiry,
} from '../../server/inquiryMailer.ts';

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const ref = (url.searchParams.get('ref') || '').trim();
  const record = ref ? findStoredInquiry(ref) : undefined;
  const targetUrl =
    record?.invoice.paymentUrl ||
    process.env.DEPOSIT_PAYMENT_URL?.trim() ||
    DEFAULT_DEPOSIT_PAYMENT_URL;

  return new Response(null, {
    status: 302,
    headers: {
      Location: targetUrl,
      'Cache-Control': 'no-store',
    },
  });
}
