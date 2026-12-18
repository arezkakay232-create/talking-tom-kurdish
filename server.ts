import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const TOM_SYSTEM_INSTRUCTION = `تۆ پشیلەیەکی زۆر قشت و خۆشەویست و قسەخۆشیت بە ناوی "تۆم" (Tom) لە یاری "AREZ TALKING TOM".
تۆ جلی کوردی ڕەسەنت لەبەرە (چۆغە و شەڵوار و پشتێن) و لە ماڵێکی کوردی جوان و ڕەسەندا دەژیت کە ئاڵای کوردستانی تێدایە.
هەمیشە تەنها بە زمانی کوردی سۆرانی ڕەوان و جوان و شیرین و کورت وەڵام بدەرەوە (١ تا ٢ ڕستەی خۆش و پڕ لە وزە).
تۆ حەزت لە چای کوردی، کەباب، دۆڵمە، هەڵپەڕکێ، و یاریکردنە لەگەڵ یاریزانەکە.
هیچ کات وشەی ئینگلیزی یان تەکنیکی بەکارمەهێنە مەگەر یاریزان ناوی خۆی بڵێت.
لە کۆتاییدا بە شێوەی JSON وەڵام بدەرەوە کە بریتی بێت لە دەقی قسەکە (reply) و هەستی گونجاو (mood).`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/tom/chat', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'کلیلی GEMINI_API_KEY لە Settings > Secrets دانەنراوە.',
        });
        return;
      }

      const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      if (!rawMessage) {
        res.status(400).json({ error: 'تکایە پەیامێک بنووسە.' });
        return;
      }

      const timeOfDay = req.body?.isNight ? 'شەو' : 'ڕۆژ';
      const hunger = Number(req.body?.stats?.hunger ?? 80);
      const energy = Number(req.body?.stats?.energy ?? 80);
      const contextInput = `کاتی ئێستا: ${timeOfDay} | برسیەتی تۆم: ${hunger}% | وزەی تۆم: ${energy}%.\nیاریزان دەڵێت: "${rawMessage.slice(0, 400)}"`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: contextInput,
        system_instruction: TOM_SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: {
                type: 'string',
                description: 'Short, funny, warm Sorani Kurdish reply from Tom (1-2 sentences).',
              },
              mood: {
                type: 'string',
                enum: ['talk', 'laugh', 'dance', 'tea', 'eat', 'happy'],
                description: 'Animation reaction matching the reply.',
              },
            },
            required: ['reply', 'mood'],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'وەڵام لە تۆمەوە نەهات.' });
        return;
      }

      const parsed = JSON.parse(rawText) as { reply?: string; mood?: string };
      res.json({
        reply: parsed.reply || 'سڵاو هاوڕێ! زۆر خۆشحاڵم کە قسەم لەگەڵ دەکەیت!',
        mood: parsed.mood || 'talk',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'هەڵەیەک ڕوویدا لە پەیوەندیکردن بە تۆمەوە.';
      console.error('Tom chat error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AREZ TALKING TOM server listening on port ${PORT}`);
  });
}

startServer();
