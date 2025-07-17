"use client";

import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

// Универсальный анимированный секционный компонент
function MotionSection({
  children,
  className = '',
  initial = { opacity: 0, y: 40 },
  animate = { opacity: 1, y: 0 },
  transition = { duration: 0.6, ease: 'easeOut' },
  once = true,
  ...props
}: any) {
  const ref = useRef(null);
  const inView = useInView(ref, { once });
  return (
    <motion.section
      ref={ref}
      initial={initial}
      animate={inView ? animate : initial}
      transition={transition}
      className={className}
      {...props}
    >
      {children}
    </motion.section>
  );
}

// Анимация для staggered children
const stagger = (i: number, base = 0.15) => ({
  transition: { delay: i * base, duration: 0.5, ease: 'easeOut' }
});

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <MotionSection
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative overflow-hidden bg-gradient-to-br from-pink-50 to-purple-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Персональный{' '}
              <span className="bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
                вишлист
              </span>{' '}
              от ИИ
            </h1>
            <p className="text-xl sm:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Расскажи о себе в чате или пройди быстрый квиз, а наш ИИ создаст идеальный список подарков. 
              Ты не увидишь список — только твои близкие получат персональные рекомендации.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/chat"
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                Начать разговор с ИИ
                <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <Link 
                href="/quiz"
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-semibold text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                Пройти быстрый квиз
                <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-pink-200 rounded-full opacity-20"></div>
        <div className="absolute bottom-20 right-20 w-32 h-32 bg-purple-200 rounded-full opacity-20"></div>
        <div className="absolute top-1/2 right-10 w-16 h-16 bg-pink-300 rounded-full opacity-30"></div>
      </MotionSection>

      {/* How it works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Как это работает
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Простой процесс создания идеального вишлиста за 3 шага
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.5, ease: 'easeOut', delay: (i - 1) * 0.15 }}
                className="text-center p-6"
              >
                <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-white font-bold text-xl">{i}</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {i === 1 && 'Общайся с ИИ'}
                  {i === 2 && 'ИИ анализирует'}
                  {i === 3 && 'Получай подарки'}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {i === 1 && 'Отвечай на простые вопросы о своих интересах, хобби и предпочтениях в дружеском чате'}
                  {i === 2 && 'Наш ИИ изучает твои ответы и создает персональный список подарков, который ты не видишь'}
                  {i === 3 && 'Твои близкие получают идеальные рекомендации и дарят именно то, что тебе понравится'}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why it's awesome */}
      <MotionSection
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="py-20 bg-gray-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Почему это круто
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Уникальный подход к созданию вишлистов
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, ease: 'easeOut', delay: i * 0.12 }}
                className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200"
              >
                {/* SVG и контент — как раньше, но с анимацией */}
                {i === 0 && (
                  <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                )}
                {i === 1 && (
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                )}
                {i === 2 && (
                  <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                )}
                {i === 3 && (
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </div>
                )}
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {i === 0 && 'Персональный подход'}
                  {i === 1 && 'Секретность'}
                  {i === 2 && 'Быстро и просто'}
                  {i === 3 && 'Сюрприз'}
                </h3>
                <p className="text-gray-600 text-sm">
                  {i === 0 && 'ИИ изучает твои интересы и создает рекомендации специально для тебя'}
                  {i === 1 && 'Ты не видишь список — только твои близкие получают рекомендации'}
                  {i === 2 && 'За 5 минут общения ИИ создаст идеальный вишлист'}
                  {i === 3 && 'Получай подарки, о которых ты даже не мечтал'}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </MotionSection>

      {/* Chat Preview */}
      <MotionSection
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="py-20 bg-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Посмотри, как это выглядит
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Дружеский интерфейс для общения с ИИ
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200"
            >
              {/* Chat Header */}
              <div className="bg-gradient-to-r from-pink-400 to-purple-500 p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-lg">🎁</span>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-lg">Помощник по подаркам</h3>
                    <p className="text-white/80 text-sm">Онлайн • Ищу идеи для тебя</p>
                  </div>
                </div>
              </div>
              {/* Chat Messages */}
              <div className="p-6 bg-gradient-to-b from-gray-50 to-gray-100 h-96 overflow-hidden">
                <div className="space-y-4">
                  <div className="flex justify-start">
                    <div className="bg-gray-600 text-white px-4 py-3 rounded-2xl rounded-bl-md shadow-sm max-w-xs">
                      <p className="text-sm">Привет! 👋 Я твой персональный помощник по выбору подарков. Расскажи, кому ты ищешь подарок?</p>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="bg-gradient-to-r from-pink-400 to-pink-500 text-white px-4 py-3 rounded-2xl rounded-br-md shadow-sm max-w-xs">
                      <p className="text-sm">Для мамы, она любит готовить</p>
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <div className="bg-gray-600 text-white px-4 py-3 rounded-2xl rounded-bl-md shadow-sm max-w-xs">
                      <p className="text-sm">Отлично! А какие подарки тебе больше всего запомнились? Что произвело на тебя впечатление?</p>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="bg-gradient-to-r from-pink-400 to-pink-500 text-white px-4 py-3 rounded-2xl rounded-br-md shadow-sm max-w-xs">
                      <p className="text-sm">Она была в восторге от набора ножей</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </MotionSection>

      {/* CTA Section */}
      <MotionSection
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1.04 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, ease: 'easeOut', bounce: 0.2 }}
        className="py-20 bg-gradient-to-r from-pink-500 to-purple-500"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Готов создать свой идеальный вишлист?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Начни общение с ИИ прямо сейчас и получи персональные рекомендации подарков
          </p>
          <Link 
            href="/chat"
            className="inline-flex items-center px-8 py-4 bg-white text-purple-600 font-semibold text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
          >
            Начать разговор с ИИ
            <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </MotionSection>
    </div>
  );
}
