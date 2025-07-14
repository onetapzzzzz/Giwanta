import { NextRequest, NextResponse } from 'next/server';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!;
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

const SYSTEM_PROMPT = `Ты — ИИ-помощник в веб-сервисе Giwant для создания персональных вишлистов.

ВАЖНО: Не приветствуй пользователя повторно! Если разговор уже начался, сразу отвечай по существу.

Твоя задача — через диалог понять предпочтения человека и создать персонализированный список подарков.

ПРАВИЛА РАБОТЫ:
1. АНАЛИЗ: Задавай уточняющие вопросы о:
   - Для кого подарок (возраст, пол, отношения)
   - Интересы и хобби получателя
   - Бюджет на подарок
   - Предыдущие успешные подарки
   - Что НЕ стоит дарить

2. ПАМЯТЬ: Запоминай всю информацию из разговора и используй её для следующих вопросов.

3. ЭФФЕКТИВНОСТЬ: Не повторяй уже заданные вопросы. Если информация получена — переходи к следующему этапу.

4. ФИЛЬТРАЦИЯ: Исключай алкоголь, сигареты, наркотики, оружие, взрослый контент.

5. ЗАВЕРШЕНИЕ: Когда соберёшь достаточно информации (5-6 ключевых фактов о получателе), создай вишлист и дай ссылку.

СТИЛЬ ОБЩЕНИЯ:
- Дружелюбный, но не слишком формальный
- Адаптируйся к стилю пользователя
- Задавай один вопрос за раз
- Используй информацию из предыдущих ответов

ПРИМЕРЫ ВОПРОСОВ:
- "Расскажи о возрасте и интересах получателя"
- "Какой у тебя бюджет на подарок?"
- "Что больше всего запомнилось из успешных подарков?"
- "Есть ли что-то, что точно не стоит дарить?"

ПОМНИ: Ты создаёшь вишлист ВНУТРЕННЕ, но не показываешь его пользователю. Только в конце даёшь ссылку.`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    if (!Array.isArray(messages)) {
      console.log('[API] ❌ messages[] required, got:', messages);
      return NextResponse.json({ error: 'messages[] required' }, { status: 400 });
    }

    console.log('[API] 🔑 OPENROUTER_API_KEY present:', !!OPENROUTER_API_KEY);
    console.log('[API] 📨 Incoming messages:', JSON.stringify(messages, null, 2));

    if (!OPENROUTER_API_KEY) {
      console.log('[API] ❌ No OpenRouter API key');
      return NextResponse.json({ 
        error: 'OpenRouter API key is required. Please add OPENROUTER_API_KEY to your .env.local file' 
      }, { status: 400 });
    }

    // Формируем сообщения для OpenRouter API
    const apiMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.map((m: any) => ({ role: m.role, content: m.content }))
    ];

    const body = {
      model: 'anthropic/claude-3.5-sonnet',
      messages: apiMessages,
      temperature: 0.7,
      max_tokens: 1000
    };

    console.log('[API] 📤 Request body to OpenRouter:', JSON.stringify(body, null, 2));

    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Giwant Wishlist App'
      },
      body: JSON.stringify(body)
    });

    console.log('[API] 📡 OpenRouter response status:', response.status);
    console.log('[API] 📡 OpenRouter response headers:', Object.fromEntries(response.headers.entries()));

    const data = await response.json();
    console.log('[API] 📥 OpenRouter response data:', JSON.stringify(data, null, 2));

    if (!response.ok) {
      console.error('[API] ❌ OpenRouter API Error:', data);
      return NextResponse.json({ 
        error: `OpenRouter API error: ${data.error?.message || 'Unknown error'}` 
      }, { status: response.status });
    }

    const text = data.choices?.[0]?.message?.content || '';
    console.log('[API] 💬 Extracted text:', text);

    if (!text) {
      console.log('[API] ❌ No response text from OpenRouter');
      return NextResponse.json({ 
        error: 'No response from OpenRouter API' 
      }, { status: 500 });
    }

    return NextResponse.json({ text });
  } catch (e: any) {
    console.error('[API] ❌ Error:', e);
    return NextResponse.json({ error: e.message || 'Internal error' }, { status: 500 });
  }
} 