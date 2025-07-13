"use client";

import { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface GiftPreferences {
  interests: string[];
  memorableGifts: string[];
  desiredItems: string[];
  budget: string;
  hobbies: string[];
  lifestyle: string[];
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Привет! 👋 Я твой персональный помощник по выбору подарков. Давай вместе найдем идеальные варианты для твоих близких! Расскажи, кому ты ищешь подарок?',
      isUser: false,
      timestamp: new Date()
    }
  ]);
  
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationStage, setConversationStage] = useState(0);
  const [giftPreferences, setGiftPreferences] = useState<GiftPreferences>({
    interests: [],
    memorableGifts: [],
    desiredItems: [],
    budget: '',
    hobbies: [],
    lifestyle: []
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Логика анализа ответов пользователя
  const analyzeUserResponse = (text: string): string[] => {
    const lowerText = text.toLowerCase();
    const extractedInfo: string[] = [];

    // Извлечение интересов
    const interests = ['техника', 'книги', 'спорт', 'музыка', 'искусство', 'кулинария', 'путешествия', 'игры', 'мода', 'красота'];
    interests.forEach(interest => {
      if (lowerText.includes(interest)) {
        extractedInfo.push(interest);
      }
    });

    // Извлечение бюджета
    const budgetPatterns = ['до 1000', 'до 2000', 'до 5000', 'до 10000', 'дорого', 'недорого', 'бюджетно'];
    budgetPatterns.forEach(pattern => {
      if (lowerText.includes(pattern)) {
        extractedInfo.push(`бюджет: ${pattern}`);
      }
    });

    // Извлечение хобби
    const hobbies = ['чтение', 'рисование', 'фотография', 'готовка', 'йога', 'бег', 'плавание', 'гитара', 'программирование'];
    hobbies.forEach(hobby => {
      if (lowerText.includes(hobby)) {
        extractedInfo.push(hobby);
      }
    });

    return extractedInfo;
  };

  // Генерация следующего вопроса на основе стадии разговора
  const getNextQuestion = (stage: number, userResponse: string): string => {
    const extractedInfo = analyzeUserResponse(userResponse);
    
    // Обновляем предпочтения на основе ответа
    if (extractedInfo.length > 0) {
      setGiftPreferences(prev => ({
        ...prev,
        interests: [...prev.interests, ...extractedInfo.filter(info => !info.includes('бюджет'))],
        budget: extractedInfo.find(info => info.includes('бюджет')) || prev.budget
      }));
    }

    const questions = [
      "Отлично! А какие подарки тебе больше всего запомнились? Что произвело на тебя впечатление?",
      "Интересно! А что бы ты хотел получить в подарок, но сам себе не покупаешь?",
      "Понятно! А какие у тебя есть хобби или увлечения? Что тебя вдохновляет?",
      "Классно! А как бы ты описал свой образ жизни? Активный, спокойный, творческий?",
      "Отлично! А есть ли что-то, что ты давно хотел попробовать, но не решался?",
      "Понятно! А что для тебя важнее в подарке - практичность или эмоции?",
      "Интересно! А какие у тебя есть мечты или цели на ближайшее время?",
      "Отлично! У меня уже есть достаточно информации. Хочешь, чтобы я сгенерировал секретный список идей подарков специально для тебя? 🎁"
    ];

    return questions[stage] || "Спасибо за ответы! У меня есть отличные идеи для тебя.";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Генерируем ответ ИИ на основе стадии разговора
    setTimeout(() => {
      const nextQuestion = getNextQuestion(conversationStage, inputText.trim());
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: nextQuestion,
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
      setConversationStage(prev => prev + 1);
      setIsTyping(false);
    }, 1000 + Math.random() * 1500);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ru-RU', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="flex flex-col h-screen bg-whitesmoke">
      {/* Заголовок чата */}
      <div className="bg-gradient-to-r from-pink-400 to-purple-500 p-4 shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <span className="text-purple-600 font-bold text-lg">🎁</span>
          </div>
          <div>
            <h1 className="text-white font-semibold text-lg">Помощник по подаркам</h1>
            <p className="text-white/80 text-sm">Онлайн • Ищу идеи для тебя</p>
          </div>
        </div>
      </div>

      {/* Область сообщений */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-gray-100">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.isUser ? 'justify-end' : 'justify-start'} animate-fadeIn`}
          >
            <div
              className={`max-w-xs sm:max-w-md md:max-w-lg lg:max-w-xl px-4 py-3 rounded-2xl shadow-sm transition-all duration-300 hover:shadow-md ${
                message.isUser
                  ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white rounded-br-md'
                  : 'bg-gray-600 text-white rounded-bl-md'
              }`}
            >
              <p className="text-sm leading-relaxed font-medium">{message.text}</p>
              <p className={`text-xs mt-2 opacity-70 ${
                message.isUser ? 'text-pink-100' : 'text-gray-300'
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
      <div className="bg-white border-t border-gray-200 p-4 shadow-lg">
        <form onSubmit={handleSubmit} className="flex space-x-3">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Расскажи о своих предпочтениях..."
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