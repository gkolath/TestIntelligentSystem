import { Router, Request, Response } from 'express';
import { getCopilotResponse, getAiInsights } from '../ai/copilot';

const router = Router();

router.post('/chat', async (req: Request, res: Response) => {
  const { message } = req.body as { message: string };
  if (!message?.trim()) return res.status(400).json({ error: 'Message required' });

  try {
    const reply = await getCopilotResponse(message);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ error: 'AI service unavailable', details: String(err) });
  }
});

router.get('/insights', (_req: Request, res: Response) => {
  res.json(getAiInsights());
});

export default router;
