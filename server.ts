import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  AbandonedInquiryPayload,
  createActionSignature,
  DEFAULT_DEPOSIT_PAYMENT_URL,
  dispatchAbandonedDraftAlert,
  dispatchInquiryNotifications,
  findStoredInquiry,
  getEmailProviderStatus,
  InquiryPayload,
  markInquiryAsPaid,
  processDueUnpaidReminders,
  reportTransferConfirmed,
  validateAndBuildInquiry,
  verifyActionSignature,
} from './server/inquiryMailer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getRequestBaseUrl(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));
  app.use(express.text({ type: 'text/plain', limit: '256kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, email: getEmailProviderStatus() });
  });

  app.get('/api/pay-deposit', (req, res) => {
    const ref = String(req.query.ref || '').trim();
    const record = ref ? findStoredInquiry(ref) : undefined;
    const targetUrl =
      record?.invoice.paymentUrl ||
      process.env.DEPOSIT_PAYMENT_URL?.trim() ||
      DEFAULT_DEPOSIT_PAYMENT_URL;
    res.redirect(302, targetUrl);
  });

  app.post('/api/inquiries', async (req, res) => {
    const validation = validateAndBuildInquiry(req.body as Partial<InquiryPayload>);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { record } = validation;
    const baseUrl = getRequestBaseUrl(req);
    const dispatchResult = await dispatchInquiryNotifications(record, baseUrl);
    const transferToken = createActionSignature(record.referenceId, 'transfer');

    res.status(201).json({
      success: true,
      inquiry: record,
      clientInvoiceSent: dispatchResult.clientInvoiceSent,
      transferToken,
    });
  });

  app.post('/api/abandoned-inquiry', async (req, res) => {
    let payload: AbandonedInquiryPayload = {};
    if (typeof req.body === 'string') {
      try {
        payload = JSON.parse(req.body) as AbandonedInquiryPayload;
      } catch {
        res.status(400).json({ error: 'Invalid JSON payload' });
        return;
      }
    } else if (req.body && typeof req.body === 'object') {
      payload = req.body as AbandonedInquiryPayload;
    }

    const result = await dispatchAbandonedDraftAlert(payload);
    res.status(200).json({ ok: true, ...result });
  });

  app.post('/api/confirm-transfer', async (req, res) => {
    const { referenceId, transferToken } = (req.body || {}) as {
      referenceId?: string;
      transferToken?: string;
    };

    if (!referenceId || !transferToken || !verifyActionSignature(referenceId, 'transfer', transferToken)) {
      res.status(403).json({ error: 'Nederīga pasūtījuma atslēga.' });
      return;
    }

    const baseUrl = getRequestBaseUrl(req);
    const result = await reportTransferConfirmed(referenceId, baseUrl);
    res.status(200).json({
      ok: true,
      paymentStatus: result.record?.paymentStatus || 'pending_verification',
    });
  });

  app.get('/api/mark-paid', (req, res) => {
    const ref = String(req.query.ref || '');
    const sig = String(req.query.sig || '');

    if (!ref || !sig || !verifyActionSignature(ref, 'paid', sig)) {
      res
        .status(403)
        .send(
          '<!doctype html><html lang="lv"><body style="font-family:sans-serif;padding:40px;color:#0F172A;"><h2>Nederīga vai bojāta apstiprinājuma saite.</h2></body></html>'
        );
      return;
    }

    const updated = markInquiryAsPaid(ref);
    const invoiceLabel = updated ? updated.invoice.invoiceNumber : ref;
    res
      .status(200)
      .send(
        `<!doctype html><html lang="lv"><head><meta charset="utf-8"><title>Apmaksa apstiprināta</title></head><body style="font-family:sans-serif;padding:40px;background:#F7F8FA;color:#0F172A;"><div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #E4E7EC;border-radius:12px;padding:28px;"><p style="color:#15803D;font-weight:700;font-size:13px;margin:0 0 8px;">STATUSS ATJAUNOTS</p><h1 style="font-size:22px;margin:0 0 12px;">Rēķins ${invoiceLabel} atzīmēts kā APMAKSĀTS</h1><p style="color:#475467;font-size:14px;line-height:1.6;margin:0;">Paldies! Automātiskie atgādinājumi par šo pasūtījumu (${ref}) ir apturēti.</p></div></body></html>`
      );
  });

  app.get('/api/check-unpaid', async (req, res) => {
    const baseUrl = getRequestBaseUrl(req);
    const sentCount = await processDueUnpaidReminders(baseUrl);
    res.json({ ok: true, remindersSent: sentCount });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      '/assets',
      express.static(path.join(distPath, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(express.static(distPath, { maxAge: '1h' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Background check every 60 seconds for submitted orders still awaiting €100 payment
  const intervalId = setInterval(() => {
    processDueUnpaidReminders().catch((err) => {
      console.error('[Unpaid Reminder Worker] Error:', err);
    });
  }, 60_000);
  intervalId.unref?.();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
