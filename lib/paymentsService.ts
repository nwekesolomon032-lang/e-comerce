export interface CheckoutLineItem {
  title: string;
  variantLabel?: string;
  unitAmountCents: number;
  quantity: number;
}

export interface CreateCheckoutBody {
  orderId?: string;
  orderNumber?: string;
  customerEmail?: string;
  currency?: string;
  items?: CheckoutLineItem[];
  shippingCents?: number;
  discountCents?: number;
  origin?: string;
}

export interface ServiceResult {
  status: number;
  payload: Record<string, unknown>;
}

export function isSafeHttpOrigin(raw?: string): string {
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

export function resolveRequestOrigin(
  headers: Record<string, string | string[] | undefined> | undefined,
  bodyOrigin?: string,
  fallbackOrigin = 'http://localhost:3000',
): string {
  const fromBody = isSafeHttpOrigin(bodyOrigin);
  if (fromBody) return fromBody;

  const fromEnv = isSafeHttpOrigin(process.env.APP_URL);
  if (fromEnv) return fromEnv;

  if (headers) {
    const protoHeader = headers['x-forwarded-proto'];
    const hostHeader = headers['x-forwarded-host'] || headers.host;
    const proto = Array.isArray(protoHeader) ? protoHeader[0] : protoHeader;
    const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
    if (host) {
      const candidate = `${proto === 'http' ? 'http' : 'https'}://${host}`;
      const safeHeaderOrigin = isSafeHttpOrigin(candidate);
      if (safeHeaderOrigin) return safeHeaderOrigin;
    }
  }

  return fallbackOrigin;
}

export function getHealthPayload(): Record<string, unknown> {
  return {
    ok: true,
    service: 'veyora-storefront',
    timestamp: new Date().toISOString(),
  };
}

export function getPaymentsConfigPayload(): Record<string, unknown> {
  const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
  return {
    provider: 'stripe',
    configured: stripeConfigured,
  };
}

export async function createStripeCheckoutSession(
  rawBody: unknown,
  originHeaderFallback?: string,
): Promise<ServiceResult> {
  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!stripeKey) {
    return {
      status: 503,
      payload: {
        error: 'STRIPE_UNCONFIGURED',
        message:
          'Stripe payment gateway is not configured yet. Add STRIPE_SECRET_KEY in environment secrets to accept live card payments.',
      },
    };
  }

  try {
    const body = (rawBody || {}) as CreateCheckoutBody;
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return {
        status: 400,
        payload: {error: 'EMPTY_CART', message: 'At least one item is required.'},
      };
    }

    const safeOrigin =
      isSafeHttpOrigin(body.origin) ||
      isSafeHttpOrigin(originHeaderFallback) ||
      isSafeHttpOrigin(process.env.APP_URL) ||
      'http://localhost:3000';

    const orderId = String(body.orderId || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const orderNumber = String(body.orderNumber || '').slice(0, 40);
    const currency =
      (body.currency || 'usd').toLowerCase().replace(/[^a-z]/g, '').slice(0, 3) || 'usd';
    const shippingCents = Math.max(0, Math.round(Number(body.shippingCents || 0)));
    const discountCents = Math.max(0, Math.round(Number(body.discountCents || 0)));

    let computedSubtotal = 0;
    const params = new URLSearchParams();
    params.set('mode', 'payment');
    params.set(
      'success_url',
      `${safeOrigin}/order-confirmation?payment_status=success&session_id={CHECKOUT_SESSION_ID}&order_id=${encodeURIComponent(orderId)}`,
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
          name: 'VEYORA Studio Promo',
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
      return {
        status: stripeRes.status || 502,
        payload: {
          error: 'STRIPE_SESSION_FAILED',
          message: stripePayload.error?.message || 'Unable to create Stripe checkout session.',
        },
      };
    }

    return {
      status: 200,
      payload: {
        sessionId: stripePayload.id,
        url: stripePayload.url,
      },
    };
  } catch (err) {
    return {
      status: 500,
      payload: {
        error: 'CHECKOUT_ERROR',
        message: err instanceof Error ? err.message : 'Unexpected server error creating checkout.',
      },
    };
  }
}

export async function verifyStripeCheckoutSession(sessionIdRaw: string): Promise<ServiceResult> {
  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
  const sessionId = sessionIdRaw.trim();

  if (!stripeKey) {
    return {
      status: 503,
      payload: {
        verified: false,
        error: 'STRIPE_UNCONFIGURED',
        message: 'Stripe secret key is not configured on the server.',
      },
    };
  }

  if (!sessionId || !/^cs_[a-zA-Z0-9_]+$/.test(sessionId)) {
    return {
      status: 400,
      payload: {
        verified: false,
        error: 'INVALID_SESSION_ID',
        message: 'A valid Stripe Checkout session ID is required.',
      },
    };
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
      return {
        status: stripeRes.status || 400,
        payload: {
          verified: false,
          error: 'STRIPE_VERIFY_FAILED',
          message: session.error?.message || 'Could not retrieve Stripe session.',
        },
      };
    }

    return {
      status: 200,
      payload: {
        verified: session.payment_status === 'paid',
        paymentStatus: session.payment_status || 'unpaid',
        sessionStatus: session.status || 'open',
        orderId: session.metadata?.orderId || '',
        orderNumber: session.metadata?.orderNumber || '',
        amountTotal: session.amount_total || 0,
        currency: session.currency || 'usd',
      },
    };
  } catch (err) {
    return {
      status: 500,
      payload: {
        verified: false,
        error: 'VERIFY_ERROR',
        message: err instanceof Error ? err.message : 'Failed to verify checkout session.',
      },
    };
  }
}
