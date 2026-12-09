import {getHealthPayload} from '../lib/paymentsService';

interface VercelReq {
  method?: string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default function handler(req: VercelReq, res: VercelRes) {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.status(405).json({error: 'METHOD_NOT_ALLOWED', message: 'Use GET.'});
    return;
  }
  res.status(200).json(getHealthPayload());
}
