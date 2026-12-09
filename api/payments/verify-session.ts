import {verifyStripeCheckoutSession} from '../../lib/paymentsService';

interface VercelReq {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({verified: false, error: 'METHOD_NOT_ALLOWED', message: 'Use GET.'});
    return;
  }

  const rawParam = req.query?.session_id;
  const sessionId = Array.isArray(rawParam) ? rawParam[0] || '' : rawParam || '';
  const result = await verifyStripeCheckoutSession(sessionId);
  res.status(result.status).json(result.payload);
}
