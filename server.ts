import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer as createViteServer} from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

interface CheckoutLineItem {
  title: string;
  variantLabel?: string;
  unitAmountCents: number;
  quantity: number;
}

interface CreateCheckoutBody {
  orderId?: string;
  orderNumber?: string;
  customerEmail?: string;
  currency?: string;
  items?: CheckoutLineItem[];
  shippingCents?: number;
  discountCents?: number;
  origin?: string;
}

function isSafeHttpOrigin(raw?: string): string {
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
    return '';
  } catch {
    return '';
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ok: true, service: 'veyora-storefront'});
  });

  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
    res.json({
      provider: 'stripe',
      configured: stripeConfigured,
    });
  });

  app.post('/api/payments/create-checkout-session', async (req: Request, res: Response) => {
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    if (!stripeKey) {
      res.status(503).json({
        error: 'STRIPE_UNCONFIGURED',
        message:
          'Stripe payment gateway is not configured yet. Add STRIPE_SECRET_KEY in environment secrets to accept live card payments.',
      });
      return;
    }

    try {
      const body = (req.body || {}) as CreateCheckoutBody;
      const items = Array.isArray(body.items) ? body.items : [];
      if (items.length === 0) {
        res.status(400).json({error: 'EMPTY_CART', message: 'At least one item is required.'});
        return;
      }

      const safeOrigin =
        isSafeHttpOrigin(body.origin) ||
        isSafeHttpOrigin(process.env.APP_URL) ||
        `http://localhost:${PORT}`;

      const orderId = String(body.orderId || '').replace(/[^a-zA-Z0-9_-]/g, '');
      const orderNumber = String(body.orderNumber || '').slice(0, 40);
      const currency = (body.currency || 'usd').toLowerCase().replace(/[^a-z]/g, '').slice(0, 3) || 'usd';
      const shippingCents = Math.max(0, Math.round(Number(body.shippingCents || 0)));
      const discountCents = Math.max(0, Math.round(Number(body.discountCents || 0)));

      let computedSubtotal = 0;
      const params = new URLSearchParams();
      params.set('mode', 'payment');
      params.set(
        'success_url',
        `${safeOrigin}/checkout?payment_status=success&session_id={CHECKOUT_SESSION_ID}&order_id=${encodeURIComponent(orderId)}`,
      );
      params.set(
        'cancel_url',
        `${safeOrigin}/checkout?payment_status=cancelled&order_id=${encodeURIComponent(orderId)}`,
      );

      if (body.customerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.customerEmail)) {
        params.set('customer_email', body.customerEmail);
      }
      if (orderId) {
        params.set('metadata[orderId]', orderId);
      }
      if (orderNumber) {
        params.set('metadata[orderNumber]', orderNumber);
      }

      items.forEach((item, idx) => {
        const unitAmount = Math.max(50, Math.round(Number(item.unitAmountCents || 0)));
        const qty = Math.max(1, Math.min(50, Math.round(Number(item.quantity || 1))));
        computedSubtotal += unitAmount * qty;
        const label = item.variantLabel
          ? `${String(item.title).slice(0, 90)} (${String(item.variantLabel).slice(0, 40)})`
          : String(item.title).slice(0, 120);

        params.set(`line_items[${idx}][price_data][currency]`, currency);
        params.set(`line_items[${idx}][price_data][unit_amount]`, String(unitAmount));
        params.set(`line_items[${idx}][price_data][product_data][name]`, label);
        params.set(`line_items[${idx}][quantity]`, String(qty));
      });

      if (shippingCents > 0) {
        const idx = items.length;
        params.set(`line_items[${idx}][price_data][currency]`, currency);
        params.set(`line_items[${idx}][price_data][unit_amount]`, String(shippingCents));
        params.set(`line_items[${idx}][price_data][product_data][name]`, 'Courier Delivery');
        params.set(`line_items[${idx}][quantity]`, '1');
      }

      if (discountCents > 0 && discountCents < computedSubtotal) {
        const couponRes = await fetch('https://api.stripe.com/v1/coupons', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${stripeKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            amount_off: String(discountCents),
            currency,
            duration: 'once',
            name: 'Atelier Promo Discount',
          }),
        });
        if (couponRes.ok) {
          const couponData = (await couponRes.json()) as {id?: string};
          if (couponData.id) {
            params.set('discounts[0][coupon]', couponData.id);
          }
        }
      }

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params,
      });

      const stripePayload = (await stripeRes.json()) as {
        id?: string;
        url?: string;
        error?: {message?: string};
      };

      if (!stripeRes.ok || !stripePayload.id || !stripePayload.url) {
        res.status(stripeRes.status || 502).json({
          error: 'STRIPE_SESSION_FAILED',
          message: stripePayload.error?.message || 'Unable to create Stripe checkout session.',
        });
        return;
      }

      res.json({
        sessionId: stripePayload.id,
        url: stripePayload.url,
      });
    } catch (err) {
      res.status(500).json({
        error: 'CHECKOUT_ERROR',
        message: err instanceof Error ? err.message : 'Unexpected server error creating checkout.',
      });
    }
  });

  app.get('/api/payments/verify-session', async (req: Request, res: Response) => {
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    const sessionId = String(req.query.session_id || '').trim();

    if (!stripeKey) {
      res.status(503).json({
        verified: false,
        error: 'STRIPE_UNCONFIGURED',
        message: 'Stripe secret key is not configured on the server.',
      });
      return;
    }

    if (!sessionId || !/^cs_[a-zA-Z0-9_]+$/.test(sessionId)) {
      res.status(400).json({
        verified: false,
        error: 'INVALID_SESSION_ID',
        message: 'A valid Stripe Checkout session ID is required.',
      });
      return;
    }

    try {
      const stripeRes = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
        {
          headers: {
            Authorization: `Bearer ${stripeKey}`,
          },
        },
      );

      const session = (await stripeRes.json()) as {
        id?: string;
        payment_status?: string;
        status?: string;
        amount_total?: number;
        currency?: string;
        metadata?: {orderId?: string; orderNumber?: string};
        error?: {message?: string};
      };

      if (!stripeRes.ok || !session.id) {
        res.status(stripeRes.status || 400).json({
          verified: false,
          error: 'STRIPE_VERIFY_FAILED',
          message: session.error?.message || 'Could not retrieve Stripe session.',
        });
        return;
      }

      res.json({
        verified: session.payment_status === 'paid',
        paymentStatus: session.payment_status || 'unpaid',
        sessionStatus: session.status || 'open',
        orderId: session.metadata?.orderId || '',
        orderNumber: session.metadata?.orderNumber || '',
        amountTotal: session.amount_total || 0,
        currency: session.currency || 'usd',
      });
    } catch (err) {
      res.status(500).json({
        verified: false,
        error: 'VERIFY_ERROR',
        message: err instanceof Error ? err.message : 'Failed to verify checkout session.',
      });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req: Request, res: Response) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output missing. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VEYORA server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
