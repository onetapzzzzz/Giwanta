"use client";
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';

type Gift = {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
};

type WishlistData = {
  id: string;
  gifts: Gift[];
  createdAt: string;
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut" as const
    }
  }
};

export default function WishlistPage() {
  const params = useParams();
  const [wishlistData, setWishlistData] = useState<WishlistData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Загружаем данные вишлиста
  useEffect(() => {
    const loadWishlist = () => {
      try {
        const wishlistId = params.id as string;
        const storedData = localStorage.getItem(`wishlist_${wishlistId}`);
        
        if (storedData) {
          const data = JSON.parse(storedData);
          setWishlistData(data);
        } else {
          setError('Вишлист не найден');
        }
      } catch (e) {
        setError('Ошибка загрузки вишлиста');
        console.error('Error loading wishlist:', e);
      } finally {
        setLoading(false);
      }
    };

    loadWishlist();
  }, [params.id]);

  const handleSearchInStore = (store: 'wildberries' | 'ozon', title: string) => {
    const encodedTitle = encodeURIComponent(title);
    let url = '';
    
    if (store === 'wildberries') {
      url = `https://www.wildberries.ru/catalog/0/search.aspx?search=${encodedTitle}`;
    } else if (store === 'ozon') {
      url = `https://www.ozon.ru/search/?text=${encodedTitle}`;
    }
    
    window.open(url, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Загружаем вишлист...</p>
        </div>
      </div>
    );
  }

  if (error || !wishlistData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">😔 Вишлист не найден</h1>
          <p className="text-gray-600 mb-6">{error || 'Попробуйте создать новый вишлист'}</p>
          <Link href="/chat">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white px-6 py-3 rounded-full font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              💬 Создать вишлист
            </motion.button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-r from-pink-400 to-purple-500 shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <motion.h1 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4"
            >
              🎁 Персональный вишлист
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-white/90 text-lg sm:text-xl"
            >
              {wishlistData.gifts.length} подарков, подобранных специально для тебя
            </motion.p>
          </div>
        </div>
      </motion.div>

      {/* Navigation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
      >
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white px-6 py-3 rounded-full font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              ← На главную
            </motion.button>
          </Link>
          <Link href="/chat">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white hover:bg-gray-50 text-purple-600 border-2 border-purple-500 px-6 py-3 rounded-full font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              💬 Создать новый вишлист
            </motion.button>
          </Link>
        </div>
      </motion.div>

      {/* Gifts Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistData.gifts.map((gift) => (
            <motion.div
              key={gift.id}
              variants={itemVariants}
              whileHover={{ 
                scale: 1.02,
                transition: { duration: 0.2 }
              }}
              className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              {/* Content */}
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors duration-200">
                  {gift.title}
                </h3>
                
                {gift.description && (
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    {gift.description}
                  </p>
                )}

                {/* Store Buttons */}
                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSearchInStore('wildberries', gift.title)}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white py-2 px-3 rounded-lg font-medium transition-all duration-200 text-sm shadow-md hover:shadow-lg"
                  >
                    🛒 Wildberries
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSearchInStore('ozon', gift.title)}
                    className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-2 px-3 rounded-lg font-medium transition-all duration-200 text-sm shadow-md hover:shadow-lg"
                  >
                    📦 Ozon
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.8 }}
        className="bg-white border-t border-gray-200 py-8"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-600">
            💡 Нажми на кнопку магазина, чтобы найти подарок и купить его
          </p>
        </div>
      </motion.div>
    </div>
  );
} 