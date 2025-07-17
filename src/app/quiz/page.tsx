"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import SwipeQuiz from '../../components/SwipeQuiz';
import { useRouter } from 'next/navigation';

interface UserAnswer {
  cardId: string;
  answer: 'like' | 'dislike';
  timestamp: Date;
}

export default function QuizPage() {
  const [isQuizComplete, setIsQuizComplete] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [wishlistId, setWishlistId] = useState<string | null>(null);
  const router = useRouter();

  const handleQuizComplete = async (answers: UserAnswer[], tags: string[], emotions: string[]) => {
    setIsQuizComplete(true);
    setIsProcessing(true);

    try {
      // Преобразуем ответы в формат для API
      const collectedInfo = processAnswers(answers, tags, emotions);
      
      // Отправляем данные в API для генерации вишлиста
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [], // Пустой массив сообщений, так как используем квиз
          collectedInfo,
          quizAnswers: answers,
        }),
      });

      const data = await response.json();
      
      if (data.wishlistId && data.gifts) {
        // Сохраняем вишлист в localStorage
        const wishlistData = {
          id: data.wishlistId,
          gifts: data.gifts,
          createdAt: new Date().toISOString(),
          source: 'quiz'
        };
        
        localStorage.setItem(`wishlist_${data.wishlistId}`, JSON.stringify(wishlistData));
        setWishlistId(data.wishlistId);
        
        // Перенаправляем на страницу вишлиста
        setTimeout(() => {
          router.push(`/wishlist/${data.wishlistId}`);
        }, 2000);
      }
    } catch (error) {
      console.error('Ошибка при обработке ответов:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const processAnswers = (answers: UserAnswer[]) => {
    // Преобразуем ответы квиза в формат collectedInfo
    const info: any = {
      interests: [],
      style: [],
      emotions: [],
      lifestyle: [],
      budget: [],
      preferences: [],
    };

    answers.forEach(answer => {
      // Здесь можно добавить логику для обработки ответов
      // Пока просто собираем все ответы
      if (answer.answer === 'like') {
        info.interests.push(`Пользователю нравится: ${answer.cardId}`);
      }
    });

    return info;
  };

  const handleBack = () => {
    router.push('/');
  };

  if (isQuizComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-md mx-auto px-4"
        >
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Квиз завершен!
          </h1>
          <p className="text-gray-600 mb-8">
            {isProcessing 
              ? 'Обрабатываем ваши ответы и создаем персональный вишлист...'
              : 'Ваш вишлист готов! Перенаправляем...'
            }
          </p>
          
          {isProcessing && (
            <div className="flex justify-center mb-6">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
            </div>
          )}
          
          {wishlistId && !isProcessing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-2xl p-6 shadow-lg"
            >
              <div className="text-2xl mb-2">🎁</div>
              <p className="text-gray-700 mb-4">
                Ваш персональный вишлист создан!
              </p>
              <button
                onClick={() => router.push(`/wishlist/${wishlistId}`)}
                className="bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold py-3 px-6 rounded-full hover:shadow-lg transition-all duration-200"
              >
                Посмотреть вишлист
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <SwipeQuiz
      onComplete={handleQuizComplete}
      onBack={handleBack}
    />
  );
} 