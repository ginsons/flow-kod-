import {
  markInquiryAsPaid,
  verifyActionSignature,
} from '../../server/inquiryMailer.ts';

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const ref = url.searchParams.get('ref') || '';
  const sig = url.searchParams.get('sig') || '';

  if (!ref || !sig || !verifyActionSignature(ref, 'paid', sig)) {
    return new Response(
      '<!doctype html><html lang="lv"><body style="font-family:sans-serif;padding:40px;color:#0F172A;"><h2>Nederīga vai bojāta apstiprinājuma saite.</h2></body></html>',
      { status: 403, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  const updated = markInquiryAsPaid(ref);
  const invoiceLabel = (updated ? updated.invoice.invoiceNumber : ref).replace(/[<>&"']/g, '');

  return new Response(
    `<!doctype html><html lang="lv"><head><meta charset="utf-8"><title>Apmaksa apstiprināta</title></head><body style="font-family:sans-serif;padding:40px;background:#F7F8FA;color:#0F172A;"><div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #E4E7EC;border-radius:12px;padding:28px;"><p style="color:#15803D;font-weight:700;font-size:13px;margin:0 0 8px;">STATUSS ATJAUNOTS</p><h1 style="font-size:22px;margin:0 0 12px;">Rēķins ${invoiceLabel} atzīmēts kā APMAKSĀTS</h1><p style="color:#475467;font-size:14px;line-height:1.6;margin:0;">Paldies! Automātiskie atgādinājumi par šo pasūtījumu ir apturēti.</p></div></body></html>`,
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}
