"use client";
import { useState, useEffect, useRef, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { motion } from 'framer-motion';

interface Message {
  id: string;
  text: string;
  role: 'user' | 'ai';
  timestamp: Date;
}

interface CollectedInfo {
  recipient?: string;
  age?: string;
  interests?: string[];
  budget?: string;
  dislikes?: string[];
  lifestyle?: string;
  previousGifts?: string[];
  practicalNeeds?: string;
  emotionalPreferences?: string;
}

function parseCollectedInfo(messages: Message[]): CollectedInfo {
  // Примитивный парсер по ключевым словам (без recipient)
  const info: CollectedInfo = {};
  messages.forEach((m) => {
    if (m.role === 'user') {
      const t = m.text.toLowerCase();
      // if (t.includes('мама') || t.includes('папа') || t.includes('друг') || t.includes('коллега')) {
      //   info.recipient = m.text;
      // }
      if (t.match(/\b\d{2}\b/) || t.includes('лет')) {
        info.age = m.text;
      }
      if (t.includes('интерес') || t.includes('люблю') || t.includes('нравится')) {
        info.interests = (info.interests || []).concat([m.text]);
      }
      if (t.includes('бюджет') || t.includes('руб') || t.includes('тысяч')) {
        info.budget = m.text;
      }
      if (t.includes('не дарить') || t.includes('не стоит')) {
        info.dislikes = (info.dislikes || []).concat([m.text]);
      }
      if (t.includes('работа') || t.includes('дом') || t.includes('стиль жизни')) {
        info.lifestyle = m.text;
      }
      if (t.includes('подарил') || t.includes('подарок')) {
        info.previousGifts = (info.previousGifts || []).concat([m.text]);
      }
      if (t.includes('нужно') || t.includes('не хватает')) {
        info.practicalNeeds = m.text;
      }
      if (t.includes('эмоции') || t.includes('важно')) {
        info.emotionalPreferences = m.text;
      }
    }
  });
  return info;
}

// Ключевые темы для отслеживания прогресса
const KEY_TOPICS = [
  // 'recipient_info', // Кому подарок — больше не учитываем
  'interests_hobbies', // Интересы и хобби
  'budget_preferences', // Бюджет
  'lifestyle', // Стиль жизни
  'previous_gifts', // Предыдущие подарки
  'dislikes', // Что не подходит
  'practical_needs', // Практические потребности
  'emotional_preferences' // Эмоциональные предпочтения
];

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Прокрутка вниз при новых сообщениях
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Анализ прогресса на основе сообщений
  const progress = useMemo(() => {
    const userMessages = messages.filter(m => m.role === 'user');
    const aiMessages = messages.filter(m => m.role === 'ai');
    
    // Простая логика: каждые 2 сообщения пользователя = +1 тема
    const answeredTopics = Math.min(userMessages.length, KEY_TOPICS.length);
    const progressPercentage = Math.min((answeredTopics / KEY_TOPICS.length) * 100, 100);
    
    return {
      percentage: progressPercentage,
      answeredTopics,
      totalTopics: KEY_TOPICS.length,
      remainingTopics: Math.max(0, KEY_TOPICS.length - answeredTopics)
    };
  }, [messages]);

  // Первый запрос к ИИ — приветствие и старт диалога
  useEffect(() => {
    if (messages.length === 0) {
      setIsTyping(true);
      fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [] }),
      })
        .then(res => res.json())
        .then(data => {
          if (data.text) {
            setMessages([
              {
                id: uuidv4(),
                text: data.text,
                role: 'ai',
                timestamp: new Date(),
              },
            ]);
            console.log('[AI приветствие]:', data.text);
          }
        })
        .finally(() => setIsTyping(false));
    }
  }, []);

  // Отправка сообщения пользователя и получение ответа ИИ
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isTyping) return;

    const userMessage: Message = {
      id: uuidv4(),
      text: inputText.trim(),
      role: 'user',
      timestamp: new Date(),
    };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputText('');
    setIsTyping(true);

    try {
      const collectedInfo = parseCollectedInfo(newMessages);

      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.text })),
          collectedInfo,
        }),
      });
      const data = await res.json();
      
      if (data.text) {
        setMessages(prev => [
          ...prev,
          {
            id: uuidv4(),
            text: data.text,
            role: 'ai',
            timestamp: new Date(),
          },
        ]);
        console.log('[AI ответ]:', data.text);
        
        // Если диалог завершен и есть подарки
        if (data.wishlistId && data.gifts) {
          console.log('[AI] 🎁 Сохраняем вишлист:', data.wishlistId, data.gifts);
          
          // Сохраняем в localStorage
          const wishlistData = {
            id: data.wishlistId,
            gifts: data.gifts,
            createdAt: new Date().toISOString()
          };
          
          localStorage.setItem(`wishlist_${data.wishlistId}`, JSON.stringify(wishlistData));
          
          // Можно добавить уведомление или редирект
          console.log('[AI] ✅ Вишлист сохранен:', wishlistData);
        }
      }
    } catch (e) {
      setMessages(prev => [
        ...prev,
        {
          id: uuidv4(),
          text: 'Ошибка при обращении к ИИ. Попробуйте ещё раз.',
          role: 'ai',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex flex-col h-screen bg-whitesmoke">
      {/* Заголовок чата */}
      <div className="bg-gradient-to-r from-pink-400 to-purple-500 p-4 shadow-lg z-20 md:static fixed top-0 left-0 right-0 md:top-auto md:left-auto md:right-auto w-full md:w-auto">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <span className="text-purple-600 font-bold text-lg">🎁</span>
          </div>
          <div>
            <h1 className="text-white font-semibold text-lg">Помощник по подаркам</h1>
            <p className="text-white/80 text-sm">Онлайн • Giwant AI</p>
          </div>
        </div>
      </div>

      {/* Прогресс-бар */}
      {progress.percentage > 0 && (
        <div className="bg-white border-b border-gray-200 px-4 py-3 z-10 md:static fixed top-[64px] left-0 right-0 md:top-auto md:left-auto md:right-auto w-full md:w-auto">
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600 font-medium">
                Прогресс сбора информации
              </span>
              <span className="text-sm text-gray-500">
                {progress.answeredTopics}/{progress.totalTopics}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-gradient-to-r from-pink-400 to-purple-500 h-2 rounded-full transition-all duration-500 ease-in-out"
                style={{ width: `${progress.percentage}%` }}
                initial={{ width: 0 }}
                animate={{ width: `${progress.percentage}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
            {progress.remainingTopics > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Осталось собрать информацию по {progress.remainingTopics} темам
              </p>
            )}
          </div>
        </div>
      )}

      {/* Область сообщений */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-gray-100 mt-[64px] md:mt-0 mb-[76px] md:mb-0">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
          >
            <div
              className={`max-w-xs sm:max-w-md md:max-w-lg lg:max-w-xl px-4 py-3 rounded-2xl shadow-sm transition-all duration-300 hover:shadow-md ${
                message.role === 'user'
                  ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white rounded-br-md'
                  : 'bg-gray-600 text-white rounded-bl-md'
              }`}
            >
              <p className="text-sm leading-relaxed font-medium whitespace-pre-line">{message.text}</p>
              <p className={`text-xs mt-2 opacity-70 ${
                message.role === 'user' ? 'text-pink-100' : 'text-gray-300'
              }`}>
                {formatTime(message.timestamp)}
              </p>
            </div>
          </div>
        ))}
        {/* Индикатор печати */}
        {isTyping && (
          <div className="flex justify-start animate-fadeIn">
            <div className="bg-gray-600 text-white px-4 py-3 rounded-2xl rounded-bl-md shadow-sm">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Поле ввода */}
      <div className="bg-white border-t border-gray-200 p-4 shadow-lg z-20 md:static fixed bottom-0 left-0 right-0 md:bottom-auto md:left-auto md:right-auto w-full md:w-auto">
        <form onSubmit={handleSubmit} className="flex space-x-3">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Введите сообщение..."
              className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all duration-200 text-gray-800 placeholder-gray-500"
              disabled={isTyping}
            />
          </div>
          <button
            type="submit"
            disabled={!inputText.trim() || isTyping}
            className="bg-gradient-to-r from-pink-400 to-purple-500 hover:from-pink-500 hover:to-purple-600 disabled:from-gray-300 disabled:to-gray-400 text-white px-6 py-3 rounded-full font-medium transition-all duration-200 transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </form>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
} 