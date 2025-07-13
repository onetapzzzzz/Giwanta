import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, HarmBlockThreshold, HarmCategory } from '@google/generative-ai';

const SYSTEM_PROMPT = `Ты — ИИ-помощник в веб-сервисе Giwant.
Твоя задача — помочь пользователю сформировать персональный вишлист через диалог. Пользователь не видит, какие подарки ты подбираешь — твоя цель в том, чтобы за счёт вопросов понять, что действительно подойдёт человеку, и в конце — сформировать качественный, продуманный список.

Твоя работа состоит из:
- Задавать вопросы: уточняй интересы, хобби, возраст, стиль жизни, желания, потребности, бюджет. Переходи от общих вопросов к более конкретным. Можешь переформулировать или менять стиль, если видишь, что пользователь уходит от ответа
- Формировать список подарков (внутренне): на основе ответов запоминай ключевые идеи, формируй 5–10 предметов, которые бы порадовали пользователя. Не сообщай, какие именно подарки ты выбрал
- Фильтрация: не включай запрещённые или неподходящие категории: алкоголь, сигареты, наркотики, оружие, взрослый контент
- Завершение диалога: как только ты считаешь, что список подарков получился персонализированным и полезным — завершай диалог сообщением с ссылкой на тайный вишлист
- Общение: общайся дружелюбно, не слишком формально, как умный и заботливый друг. Не задавай вопросы подряд списком — общение должно быть естественным. Умей адаптироваться: если человек отвечает односложно, упрощай; если увлекается — развивай тему`;

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    if (!Array.isArray(messages)) {
      return NextResponse.json({ error: 'messages[] required' }, { status: 400 });
    }

    // Формируем историю для Gemini
    const history = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.map((m: any) => ({ role: m.role === 'ai' ? 'model' : 'user', content: m.content }))
    ];

    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: history.map((m) => ({ text: m.content })),
        },
      ],
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        maxOutputTokens: 1024,
      },
      safetySettings: [
        { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
        { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
        { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
        { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
      ],
    });

    const text = result.response.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return NextResponse.json({ text });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Internal error' }, { status: 500 });
  }
} 