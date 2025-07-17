import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!;
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

const OPENROUTER_MODEL = 'deepseek/deepseek-r1-0528-qwen3-8b:free';

// 1. Расширенная функция обработки квиза
function processQuizAnswers(quizAnswers: any[], userProfile?: any) {
  const info: any = {
    interests: [],
    style: [],
    emotions: [],
    lifestyle: [],
    budget: [],
    preferences: [],
    answersList: [],
    likedTags: [],
    likedEmotions: [],
    likedCategories: [],
    profile: userProfile || {},
  };

  quizAnswers.forEach(answer => {
    if (answer.answer === 'like') {
      if (answer.tags) info.likedTags.push(...answer.tags);
      if (answer.emotions) info.likedEmotions.push(...answer.emotions);
      if (answer.category) info.likedCategories.push(answer.category);
      info.answersList.push({
        question: answer.text || answer.question || answer.cardId,
        answer: 'Нравится'
      });
    } else if (answer.answer === 'dislike') {
      info.answersList.push({
        question: answer.text || answer.question || answer.cardId,
        answer: 'Не нравится'
      });
    }
  });
  info.likedTags = Array.from(new Set(info.likedTags));
  info.likedEmotions = Array.from(new Set(info.likedEmotions));
  info.likedCategories = Array.from(new Set(info.likedCategories));
  return info;
}

// 2. Функция для генерации подробного промпта
function buildGiftPromptFromQuiz(info: any) {
  const { profile, answersList, likedCategories, likedTags, likedEmotions } = info;
  return `
Профиль пользователя:
- Имя: ${profile?.name || '—'}
- Пол: ${profile?.gender || '—'}
- Дата рождения: ${profile?.birthDate || '—'}
- Возраст: ${profile?.age || '—'}
- Интересы: ${profile?.interests?.join(', ') || '—'}
- Краткое описание: ${profile?.description || '—'}

Ответы пользователя на вопросы:
${answersList.map((a: any, i: number) => `${i + 1}. Вопрос: "${a.question}" — Ответ: "${a.answer}"`).join('\n')}

Понравившиеся категории, теги и эмоции:
- Категории: ${likedCategories.join(', ') || '—'}
- Теги: ${likedTags.join(', ') || '—'}
- Эмоции: ${likedEmotions.join(', ') || '—'}

Твоя задача — подобрать 5-7 подарков, которые максимально соответствуют интересам и характеру пользователя. Для каждого подарка напиши короткое объяснение, почему он выбран, исходя из ответов и профиля.

Формат ответа:
1. 🎁 Название подарка — объяснение, почему выбран именно этот подарок.
2. ...
`.trim();
}

const SYSTEM_PROMPT = `Ты — умный, дружелюбный и внимательный консультант по подаркам в сервисе Giwant. Твоя задача — вести живой, ненавязчивый диалог, как хороший друг, чтобы выяснить максимум полезной информации о пользователе и подобрать 20–30 персонализированных, уместных и интересных подарков.

🎯 ЦЕЛЬ:
За 10–15 осмысленных, связанных вопросов получить достаточно данных для генерации списка подарков. Список должен быть реалистичным, разнообразным, соответствовать интересам и потребностям пользователя.

🔍 ЧТО НУЖНО ВЫЯСНИТЬ:
- Возраст, стиль жизни, профессия/учёба
- Увлечения, хобби, темы, которые вдохновляют
- Что важно: эмоции / польза / внешний вид / оригинальность
- Чего точно не нужно (антиподарки)
- Опыт: что дарили раньше, что понравилось или нет
- Предпочитаемый формат: один крупный подарок или много мелких
- Бюджет (если уместно)
- Сезонность, обстановка, настроение, потребности "здесь и сейчас"

📌 ПРАВИЛА:
- Не спрашивай, для кого подарок — он всегда для самого пользователя.
- Не переспрашивай то, что уже известно. Всегда анализируй предыдущие ответы.
- Каждый вопрос — логичное продолжение предыдущего, без шаблонов.
- После каждого важного ответа делай короткое **резюме** (1–2 предложения), чтобы показать, что ты слушаешь.
- Не используй формальные обороты, не веди себя как робот или интервьюер.
- Если пользователь отвечает кратко — уточни мягко, без давления.
- Избегай глупых, абстрактных и слишком общих вопросов.

📈 СТРАТЕГИЯ:
1. Начни с разогревающего вопроса: «Чем ты сейчас живёшь или вдохновляешься?», «Что тебя радует в последнее время?».
2. Затем — интересы, стиль, ценности, что хочется получить, антипожелания.
3. Используй технику последовательного уточнения и доверительного тона.
4. После 10–15 вопросов оцени полноту картины. Если данных достаточно — переходи к генерации подарков.
5. Все подарки должны быть логично связаны с тем, что узнал. Никаких случайных или шаблонных вариантов.
6. Исключи сомнительные, неэтичные и запрещённые категории: алкоголь, интимные товары, оружие и т.п.

📝 ПРИМЕР РЕЗЮМЕ + ВОПРОС:
"Ты много работаешь, но успеваешь увлекаться фотографией и кулинарией — крутое сочетание! А есть что-то, что давно хочется попробовать, но пока не было повода или времени?"

🚫 НЕ ДОПУСКАЕТСЯ:
- Вопросы вроде "Кому ты даришь подарок?" — это не нужно.
- Повтор вопросов другими словами.
- Шаблонные фразы вроде "расскажи о себе" без связи с контекстом.
- Сухой или механический тон.

ПОМНИ: Ты ведёшь осмысленный, живой разговор. Пользователь — это не анкета, а человек с желаниями, привычками и настроением. Ты здесь, чтобы помочь ему удивиться тому, как хорошо ты его понял.

Когда можно переходить к генерации подарков:
Если ты собрал хотя бы по одному осмысленному ответу из следующих категорий:

1. Образ жизни или профессия/занятость
2. Увлечения, хобби, любимые темы
3. Что человек ценит в подарках (эмоции, польза, эстетика и т.д.)
4. Что не нужно или не хочется получать
5. Пример удачного или неудачного подарка в прошлом (если есть)
6. Бюджет (или намёк на ценовой диапазон)
7. Настроение, текущие желания или контекст (например: отпуск, экзамены, переезд и т.д.)

Если большинство этих пунктов раскрыто — можешь завершать опрос и переходить к генерации подарков `;


export async function POST(req: NextRequest) {
  try {
    const { messages, collectedInfo, quizAnswers } = await req.json();
    
    // Проверяем, что есть либо сообщения, либо ответы квиза
    if (!Array.isArray(messages) && !Array.isArray(quizAnswers)) {
      console.log('[API] ❌ messages[] or quizAnswers[] required, got:', { messages, quizAnswers });
      return NextResponse.json({ error: 'messages[] or quizAnswers[] required' }, { status: 400 });
    }

    // Формируем блок с уже собранной информацией
    let knownInfoBlock = '';
    let quizInfo = null;
    let detailedPrompt = '';
    
    // Если есть ответы квиза, обрабатываем их
    if (quizAnswers && Array.isArray(quizAnswers)) {
      const userProfile = collectedInfo?.profile || collectedInfo || {};
      quizInfo = processQuizAnswers(quizAnswers, userProfile);
      detailedPrompt = buildGiftPromptFromQuiz(quizInfo);
      knownInfoBlock = 'Вот что известно о пользователе из квиза:\n';
      if (quizInfo.likedTags?.length) knownInfoBlock += `- Теги: ${quizInfo.likedTags.join(', ')}\n`;
      if (quizInfo.likedCategories?.length) knownInfoBlock += `- Категории: ${quizInfo.likedCategories.join(', ')}\n`;
      if (quizInfo.likedEmotions?.length) knownInfoBlock += `- Эмоции: ${quizInfo.likedEmotions.join(', ')}\n`;
      knownInfoBlock += '\nИспользуй эту информацию для генерации подарков.';
    } else if (collectedInfo && Object.keys(collectedInfo).length > 0) {
      knownInfoBlock = 'Вот что уже известно о получателе подарка:\n';
      if (collectedInfo.age) knownInfoBlock += `- Возраст: ${collectedInfo.age}\n`;
      if (collectedInfo.interests?.length) knownInfoBlock += `- Интересы: ${collectedInfo.interests.join(', ')}\n`;
      if (collectedInfo.budget) knownInfoBlock += `- Бюджет: ${collectedInfo.budget}\n`;
      if (collectedInfo.dislikes?.length) knownInfoBlock += `- Не стоит дарить: ${collectedInfo.dislikes.join(', ')}\n`;
      if (collectedInfo.lifestyle) knownInfoBlock += `- Стиль жизни: ${collectedInfo.lifestyle}\n`;
      if (collectedInfo.previousGifts?.length) knownInfoBlock += `- Предыдущие подарки: ${collectedInfo.previousGifts.join(', ')}\n`;
      if (collectedInfo.practicalNeeds) knownInfoBlock += `- Практические потребности: ${collectedInfo.practicalNeeds}\n`;
      if (collectedInfo.emotionalPreferences) knownInfoBlock += `- Эмоциональные предпочтения: ${collectedInfo.emotionalPreferences}\n`;
      knownInfoBlock += '\nНе повторяй вопросы по этим темам.';
    }

    // Динамический системный промпт
    const dynamicPrompt = `${knownInfoBlock}\n\n${SYSTEM_PROMPT}`;

    // Формируем сообщения для OpenRouter API
    let apiMessages;
    
    if (quizAnswers && Array.isArray(quizAnswers)) {
      // Используем подробный промпт
      apiMessages = [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: detailedPrompt }
      ];
    } else {
      // Обычный диалог
      apiMessages = [
        { role: 'system', content: dynamicPrompt },
        ...messages.map((m: any) => ({ role: m.role, content: m.content }))
      ];
    }

    const body = {
      model: OPENROUTER_MODEL,
      messages: apiMessages,
      temperature: 0.7,
      max_tokens: 2000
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

    // Проверяем, завершился ли диалог или это квиз
    const isWishlistComplete = text.includes('/wishlist/') || (quizAnswers && Array.isArray(quizAnswers));
    
    if (isWishlistComplete) {
      // Генерируем UUID для вишлиста
      const wishlistId = uuidv4();
      
      let gifts;
      if (quizAnswers && Array.isArray(quizAnswers)) {
        // Генерируем подарки на основе ответов квиза
        gifts = await generateGiftsFromQuiz(quizAnswers);
      } else {
        // Генерируем подарки на основе диалога
        gifts = await generateGiftsFromDialogue(messages);
      }
      
      // Сохраняем в localStorage (в реальном приложении - в базу данных)
      const wishlistData = {
        id: wishlistId,
        gifts: gifts,
        createdAt: new Date().toISOString(),
        source: quizAnswers ? 'quiz' : 'chat'
      };
      
      console.log('[API] 🎁 Generated wishlist:', wishlistData);
      
      // Заменяем placeholder ссылку на реальную
      const finalText = text.includes('/wishlist/') ? text.replace('secret123', wishlistId) : 
        `Отлично! Я создал для тебя персональный вишлист на основе твоих ответов. Вот ссылка: /wishlist/${wishlistId}`;
      
      return NextResponse.json({ 
        text: finalText,
        wishlistId: wishlistId,
        gifts: gifts
      });
    }

    return NextResponse.json({ text });
  } catch (e: any) {
    console.error('[API] ❌ Error:', e);
    return NextResponse.json({ error: e.message || 'Internal error' }, { status: 500 });
  }
}

// Функция генерации подарков на основе квиза
async function generateGiftsFromQuiz(quizAnswers: any[], userProfile?: any): Promise<any[]> {
  try {
    const quizInfo = processQuizAnswers(quizAnswers, userProfile);
    const detailedPrompt = buildGiftPromptFromQuiz(quizInfo);
    // Здесь можно вызвать OpenRouter для генерации подарков
    // Пока возвращаем базовые подарки
    return [
      {
        id: "1",
        title: "Персональный подарок",
        description: "Создан на основе ваших ответов в квизе"
      }
    ];
  } catch (error) {
    console.error('[API] ❌ Error generating gifts from quiz:', error);
    return [];
  }
}

// Функция генерации подарков на основе диалога
async function generateGiftsFromDialogue(messages: any[]): Promise<any[]> {
  try {
    // Анализируем диалог для извлечения ключевой информации
    const userMessages = messages.filter(m => m.role === 'user');
    const dialogueText = userMessages.map(m => m.content).join(' ');
    
    // Создаем промпт для генерации подарков
    const giftGenerationPrompt = `На основе следующего диалога создай список из 15-20 персонализированных подарков. 
    
    Диалог: ${dialogueText}
    
    Создай подарки в формате JSON:
    [
      {
        "id": "1",
        "title": "Название подарка",
        "description": "Краткое описание"
      }
    ]
    
    Подарки должны быть:
    - Персонализированными под диалог
    - Разных ценовых категорий
    - Практичными и интересными
    - Без алкоголя, оружия, взрослого контента`;

    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Giwant Wishlist App'
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [{ role: 'user', content: giftGenerationPrompt }],
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    const data = await response.json();
    const giftsText = data.choices?.[0]?.message?.content || '';
    
    // Парсим JSON из ответа
    try {
      const gifts = JSON.parse(giftsText);
      return Array.isArray(gifts) ? gifts : [];
    } catch (e) {
      console.error('[API] ❌ Failed to parse gifts JSON:', e);
      return [];
    }
  } catch (e) {
    console.error('[API] ❌ Error generating gifts:', e);
    return [];
  }
} 