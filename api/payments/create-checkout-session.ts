import {
  createStripeCheckoutSession,
  resolveRequestOrigin,
} from '../../lib/paymentsService';

interface VercelReq {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({error: 'METHOD_NOT_ALLOWED', message: 'Use POST.'});
    return;
  }

  let parsedBody: unknown = req.body;
  if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body);
    } catch {
      res.status(400).json({error: 'INVALID_JSON', message: 'Malformed JSON body.'});
      return;
    }
  }

  const originFallback = resolveRequestOrigin(req.headers);
  const result = await createStripeCheckoutSession(parsedBody, originFallback);
  res.status(result.status).json(result.payload);
}
