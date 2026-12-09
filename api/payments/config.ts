import {getPaymentsConfigPayload} from '../../lib/paymentsService';

interface VercelReq {
  method?: string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default function handler(req: VercelReq, res: VercelRes) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({error: 'METHOD_NOT_ALLOWED', message: 'Use GET.'});
    return;
  }
  res.status(200).json(getPaymentsConfigPayload());
}
