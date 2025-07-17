"use client";

import { useState, useEffect, useMemo } from 'react';
import { motion, PanInfo, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { swipeCards, SwipeCard } from '../data/swipeCards';

// Тип профиля пользователя (можно расширить)
interface UserProfile {
  gender?: 'male' | 'female';
  age?: number;
  interests?: string[];
}

interface UserAnswer {
  cardId: string;
  answer: 'like' | 'dislike';
  timestamp: Date;
}

interface SwipeQuizProps {
  onComplete: (answers: UserAnswer[], tags: string[], emotions: string[]) => void;
  onBack?: () => void;
  profile?: UserProfile;
}

const MIN_SWIPES = 5;
const MIN_REQUIRED_SWIPES = 12;
const MAX_SWIPES = 20;

export default function SwipeQuiz({ onComplete, onBack, profile }: SwipeQuizProps) {
  // Состояния для адаптивного квиза
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [currentCard, setCurrentCard] = useState<SwipeCard | null>(null);
  const [swipedCardIds, setSwipedCardIds] = useState<string[]>([]);
  const [likedTags, setLikedTags] = useState<string[]>([]);
  const [likedEmotions, setLikedEmotions] = useState<string[]>([]);
  const [likedCategories, setLikedCategories] = useState<string[]>([]);
  const [dislikedTags, setDislikedTags] = useState<string[]>([]);
  const [dislikedEmotions, setDislikedEmotions] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  // Добавляю состояние для защиты от повторного вызова
  const [isProcessing, setIsProcessing] = useState(false);

  // Framer-motion values с улучшенными настройками для мобильных
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-300, 0, 300], [-15, 0, 15]); // Увеличил диапазон поворота
  const opacity = useTransform(x, [-30, -150, 0, 150, 300], [0, 1, 1, 1, 0]); // Увеличил диапазон
  const likeOpacity = useTransform(x, [0, 150], [0, 1]);
  const dislikeOpacity = useTransform(x, [-150, 0], [1, 0]);
  
  // Более плавные пружины для мобильных
  const springConfig = { damping: 15, stiffness: 200, mass: 0.8 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  // Выбор первой карточки по профилю
  useEffect(() => {
    if (!currentCard) {
      const first = swipeCards.find((c: SwipeCard) => c.isFirst && checkShowIf(c, profile, likedTags, likedEmotions, dislikedTags, dislikedEmotions, swipedCardIds));
      setCurrentCard(first || null);
    }
    // eslint-disable-next-line
  }, []);

  // Проверка условий showIf для карточки
  function checkShowIf(
    card: SwipeCard,
    profile: UserProfile | undefined,
    likedTags: string[],
    likedEmotions: string[],
    dislikedTags: string[],
    dislikedEmotions: string[],
    swipedIds: string[]
  ) {
    if (swipedIds.includes(card.id)) return false;
    if (!card.showIf) return true;
    const { tags, emotions, notTags, notEmotions, profile: profCond } = card.showIf;
    if (tags && !tags.some((t: string) => likedTags.includes(t))) return false;
    if (emotions && !emotions.some((e: string) => likedEmotions.includes(e))) return false;
    if (notTags && notTags.some((t: string) => likedTags.includes(t))) return false;
    if (notEmotions && notEmotions.some((e: string) => likedEmotions.includes(e))) return false;
    if (profCond && profile) {
      if (profCond.gender && profile.gender && profCond.gender !== profile.gender) return false;
      if (profCond.ageMin && profile.age && profile.age < profCond.ageMin) return false;
      if (profCond.ageMax && profile.age && profile.age > profCond.ageMax) return false;
      if (profCond.interests && (!profile.interests || !profCond.interests.some((i: string) => profile.interests!.includes(i)))) return false;
    }
    return true;
  }

  // Функция проверки полноты профиля: минимум 2 значения по каждому критерию
  function isProfileComplete({ likedTags, likedCategories, likedEmotions, budgetAnswers }: {
    likedTags: string[],
    likedCategories: string[],
    likedEmotions: string[],
    budgetAnswers: string[]
  }) {
    return (
      likedTags.length >= 2 &&
      likedCategories.length >= 2 &&
      likedEmotions.length >= 2 &&
      budgetAnswers.length >= 2
    );
  }

  // 2. В handleAnswer — собираем новые массивы для проверки
  function handleAnswer(answer: 'like' | 'dislike') {
    if (!currentCard || isProcessing) return;
    setIsProcessing(true);
    const newAnswer: UserAnswer = {
      cardId: currentCard.id,
      answer,
      timestamp: new Date(),
    };
    const newSwipedCardIds = [...swipedCardIds, currentCard.id];
    // Собираем новые массивы для проверки полноты профиля
    let newLikedTags = likedTags;
    let newLikedEmotions = likedEmotions;
    let newLikedCategories = likedCategories;
    let newBudgetAnswers = likedTags.filter(tag => tag.toLowerCase().includes('бюджет'));
    if (answer === 'like') {
      newLikedTags = Array.from(new Set([...likedTags, ...currentCard.tags]));
      newLikedEmotions = Array.from(new Set([...likedEmotions, ...currentCard.emotions]));
      newLikedCategories = Array.from(new Set([...likedCategories, currentCard.category]));
      newBudgetAnswers = Array.from(new Set([...newBudgetAnswers, ...currentCard.tags.filter(tag => tag.toLowerCase().includes('бюджет'))]));
      setLikedTags(newLikedTags);
      setLikedEmotions(newLikedEmotions);
      setLikedCategories(newLikedCategories);
    } else {
      setDislikedTags(prev => Array.from(new Set([...prev, ...currentCard.tags])));
      setDislikedEmotions(prev => Array.from(new Set([...prev, ...currentCard.emotions])));
    }
    setAnswers(prev => [...prev, newAnswer]);
    setSwipedCardIds(newSwipedCardIds);
    // 3. Проверяем полноту профиля
    const profileComplete = isProfileComplete({
      likedTags: newLikedTags,
      likedCategories: newLikedCategories,
      likedEmotions: newLikedEmotions,
      budgetAnswers: newBudgetAnswers
    });
    // 4. Выбор следующей карточки
    const next = getNextCard(currentCard, answer, newSwipedCardIds, { profileComplete, newLikedTags, newLikedCategories, newLikedEmotions, newBudgetAnswers });
    // --- Новая логика завершения ---
    const answersCount = answers.length + 1;
    if (
      (answersCount >= MIN_REQUIRED_SWIPES && profileComplete) ||
      answersCount >= MAX_SWIPES ||
      (!next && profileComplete)
    ) {
      setIsComplete(true);
      setTimeout(() => {
        onComplete([...answers, newAnswer], newLikedTags, newLikedEmotions);
      }, 600);
      return;
    }
    if (!next && !profileComplete) {
      setIsComplete(true);
      setTimeout(() => {
        onComplete([...answers, newAnswer], [], []); // Профиль не собран, не генерируем подарки
      }, 600);
      return;
    }
    if (next) {
      setCurrentCard(next);
      x.set(0);
      y.set(0);
    }
    setTimeout(() => setIsProcessing(false), 100);
  }

  // Адаптивный getNextCard: приоритетно показываем карточки по тем категориям, где меньше 2 значений
  function getNextCard(lastCard: SwipeCard, answer: 'like' | 'dislike', swipedIds: string[], {
    profileComplete,
    newLikedTags,
    newLikedCategories,
    newLikedEmotions,
    newBudgetAnswers
   }: {
    profileComplete: boolean,
    newLikedTags: string[],
    newLikedCategories: string[],
    newLikedEmotions: string[],
    newBudgetAnswers: string[]
  } = {
    profileComplete: false,
    newLikedTags: [],
    newLikedCategories: [],
    newLikedEmotions: [],
    newBudgetAnswers: []
  }) {
    if (profileComplete) return null;
    // Приоритетно ищем карточки по невыявленным критериям (где < 2 значений)
    const needInterest = newLikedTags.length < 2;
    const needCategory = newLikedCategories.length < 2;
    const needEmotion = newLikedEmotions.length < 2;
    const needBudget = newBudgetAnswers.length < 2;
    // Сначала ищем по branching
    const nextIds = lastCard.branching[answer];
    for (const id of nextIds) {
      const candidate = swipeCards.find((c: SwipeCard) => c.id === id);
      if (
        candidate &&
        !swipedIds.includes(candidate.id) &&
        checkShowIf(candidate, profile, newLikedTags, newLikedEmotions, dislikedTags, dislikedEmotions, swipedIds) &&
        (
          (needInterest && candidate.tags.some(tag => tag.toLowerCase().includes('увлеч'))) ||
          (needCategory && candidate.category) ||
          (needEmotion && candidate.emotions.length > 0) ||
          (needBudget && candidate.tags.some(tag => tag.toLowerCase().includes('бюджет')))
        )
      ) {
        return candidate;
      }
    }
    // Если по ветке нет — ищем любую подходящую по невыявленным критериям
    const availableCards = swipeCards.filter(
      (c: SwipeCard) =>
        !swipedIds.includes(c.id) &&
        checkShowIf(c, profile, newLikedTags, newLikedEmotions, dislikedTags, dislikedEmotions, swipedIds) &&
        (
          (needInterest && c.tags.some(tag => tag.toLowerCase().includes('увлеч'))) ||
          (needCategory && c.category) ||
          (needEmotion && c.emotions.length > 0) ||
          (needBudget && c.tags.some(tag => tag.toLowerCase().includes('бюджет')))
        )
    );
    if (availableCards.length > 0) return availableCards[0];
    // Если всё собрано или карточек нет — возвращаем null
    return null;
  }

  // Улучшенная drag/swipe логика для мобильных
  const handleDragEnd = (event: any, info: PanInfo) => {
    setIsDragging(false);
    // Уменьшил порог для более чувствительного свайпа на мобильных
    if (Math.abs(info.offset.x) > 80 && !isProcessing) {
      const direction = info.offset.x > 0 ? 'like' : 'dislike';
      handleAnswer(direction);
    }
  };

  // Прогресс
  const progress = useMemo(() => {
    return ((answers.length + 1) / MAX_SWIPES) * 100;
  }, [answers.length]);

  // UI
  if (!currentCard || isComplete) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Квиз завершен!</h2>
          <p className="text-gray-600">Обрабатываем ваши ответы...</p>
        </div>
      </div>
    );
  }

  // Цвета и иконки категорий
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Универсальные подарки': 'from-blue-500 to-purple-500',
      'Подарки-впечатления': 'from-pink-500 to-red-500',
      'Активный отдых': 'from-green-500 to-teal-500',
      'Цифровые товары': 'from-gray-500 to-slate-500',
      'Курсы': 'from-indigo-500 to-blue-500',
      'DIY': 'from-yellow-500 to-orange-500',
      'Образование': 'from-purple-500 to-pink-500',
      'Книги': 'from-orange-500 to-yellow-500',
      'Мастер-классы': 'from-teal-500 to-green-500',
      'Спорт': 'from-emerald-500 to-lime-500',
      'Техника': 'from-slate-700 to-gray-400',
      'Дом': 'from-amber-500 to-yellow-400',
      'Музыка': 'from-pink-400 to-purple-600',
      'Настолки': 'from-blue-400 to-indigo-600',
      'Животные': 'from-green-400 to-emerald-600',
      'Парфюмерия': 'from-fuchsia-500 to-pink-400',
      'Питание': 'from-orange-400 to-red-500',
      'Украшения': 'from-purple-400 to-pink-500',
      'Аксессуары': 'from-gray-400 to-slate-600',
      'Путешествия': 'from-blue-400 to-cyan-500',
      'Канцелярия': 'from-yellow-400 to-orange-500',
      'Организация': 'from-green-400 to-emerald-500',
      'Продуктивность': 'from-indigo-400 to-purple-500',
      'Умные устройства': 'from-slate-600 to-gray-400',
      'Геймерские девайсы': 'from-purple-500 to-indigo-600',
      'Фото/видео': 'from-pink-500 to-purple-600',
      'Живопись': 'from-orange-500 to-yellow-500',
      'Языки': 'from-blue-500 to-cyan-500',
      'Научные наборы': 'from-purple-500 to-pink-500',
      'Йога': 'from-green-500 to-teal-50',
      'Уход': 'from-pink-400 to-purple-50',
      'Мода': 'from-purple-500 to-pink-50',
      'Лего': 'from-red-500 to-orange-500',
    };
    return colors[category] || 'from-pink-500 to-purple-500';
  };
  
  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      'Универсальные подарки': '🎁',
      'Подарки-впечатления': '🎉',
      'Активный отдых': '🏃‍♂️',
      'Цифровые товары': '💻',
      'Курсы': '🎓',
      'DIY': '🛠️',
      'Образование': '📚',
      'Книги': '📖',
      'Мастер-классы': '🧑‍🏫',
      'Спорт': '🏅',
      'Техника': '📱',
      'Дом': '🏠',
      'Музыка': '🎵',
      'Настолки': '🎲',
      'Животные': '🐾',
      'Парфюмерия': '🌸',
      'Питание': '🍳',
      'Украшения': '💍',
      'Аксессуары': '👜',
      'Путешествия': '✈️',
      'Канцелярия': '✏️',
      'Организация': '📋',
      'Продуктивность': '⚡',
      'Умные устройства': '🤖',
      'Геймерские девайсы': '🎮',
      'Фото/видео': '📸',
      'Живопись': '🎨',
      'Языки': '🗣️',
      'Научные наборы': '🔬',
      'Йога': '🧘‍♀️',
      'Уход': '🧴',
      'Мода': '👗',
      'Лего': '🧱',
    };
    return icons[category] || '🎁';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 relative overflow-hidden">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {onBack && (
              <button
                onClick={onBack}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <div className="flex-1 text-center">
              <h1 className="text-lg font-semibold text-gray-900">Персональный вишлист</h1>
              <p className="text-sm text-gray-500 mt-1">
                {answers.length + 1} из {MAX_SWIPES}
              </p>
            </div>
            <div className="w-10"></div>
          </div>
          {/* Progress Bar */}
          <div className="mt-3">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-24 pb-8 px-4 max-w-md mx-auto">
        <div className="relative h-[500px] flex items-center justify-center">
          {/* Background Cards */}
          {[1, 2].map((offset) => (
            <motion.div
              key={offset}
              className="absolute w-full max-w-sm"
              style={{
                zIndex: 10 - offset,
                transform: `translateY(${offset * 8}px) scale(${1 - offset * 0.05})`,
              }}
            >
              <div className="bg-white rounded-3xl shadow-lg border border-gray-200 h-[450px] opacity-60" />
            </motion.div>
          ))}

          {/* Current Card */}
          <motion.div
            className="absolute w-full max-w-sm cursor-grab active:cursor-grabbing touch-none"
            style={{
              zIndex: 20,
              x: springX,
              y: springY,
              rotate,
              opacity,
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.9}
            onDragStart={() => setIsDragging(true)}
            onDragEnd={handleDragEnd}
            whileTap={{ scale: 0.95 }}
            dragTransition={{ bounceStiffness: 600, bounceDamping: 20 }}
          >
            <div className="bg-white rounded-3xl shadow-xl border border-gray-200 h-[450px] overflow-hidden">
              {/* Card Header */}
              <div className={`bg-gradient-to-r ${getCategoryColor(currentCard.category)} p-6 text-white`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-2xl">{getCategoryIcon(currentCard.category)}</div>
                  <div className="text-sm opacity-80">
                    {currentCard.tags.slice(0, 2).join(' • ')}
                  </div>
                </div>
              </div>
              {/* Card Content */}
              <div className="p-6 flex flex-col h-full">
                <h2 className="text-xl font-bold text-gray-900 mb-6 text-center leading-relaxed">
                  {currentCard.text}
                </h2>
                <div className="mt-auto text-center">
                  <p className="text-sm text-gray-500">
                    Свайпните влево или вправо
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Swipe Indicators */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Like Indicator */}
            <motion.div
              className="absolute top-1/2 left-8 transform -translate-y-1/2"
              style={{ opacity: likeOpacity }}
            >
              <div className="bg-green-500 text-white px-4 py-2 rounded-full font-bold text-sm transform -rotate-12">
                👍 НРАВИТСЯ
              </div>
            </motion.div>
            {/* Dislike Indicator */}
            <motion.div
              className="absolute top-1/2 right-8 transform -translate-y-1/2"
              style={{ opacity: dislikeOpacity }}
            >
              <div className="bg-red-500 text-white px-4 py-2 rounded-full font-bold text-sm transform rotate-12">
                👎 НЕ НРАВИТСЯ
              </div>
            </motion.div>
          </div>
        </div>
        {/* Instructions */}
        <div className="text-center mt-8 text-gray-600">
          <p className="text-sm">
            Свайпните карточку влево или вправо для ответа
          </p>
        </div>
      </div>
    </div>
  );
}