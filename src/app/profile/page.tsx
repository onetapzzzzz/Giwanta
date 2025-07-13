"use client";
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const initialProfile = {
  name: 'Александр',
  birth: '1995-06-15',
  gender: 'Мужской',
  about: 'Люблю путешествовать, читать и пробовать новое.',
  categories: ['Техника', 'Книги', 'Путешествия', 'Гаджеты'],
  wishlistUrl: '',
};

function ProfileField({ label, value, onChange, editable = false, type = 'text' }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="mb-6"
    >
      <div className="text-gray-500 text-sm mb-1">{label}</div>
      {editable ? (
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="border px-3 py-2 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-400 outline-none w-full bg-blue-50/40 transition-all duration-300"
        />
      ) : (
        <span className="text-lg text-gray-900 font-medium">{value || <span className="text-gray-400">—</span>}</span>
      )}
    </motion.div>
  );
}

function Tag({ children, onRemove, editable }: { children: React.ReactNode; onRemove?: () => void; editable?: boolean }) {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="inline-flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium mr-2 mb-2 shadow-sm"
    >
      {children}
      {editable && (
        <button
          onClick={onRemove}
          className="ml-2 text-blue-400 hover:text-red-500 transition-all duration-200 rounded-full focus:outline-none"
          tabIndex={-1}
        >
          <motion.span whileHover={{ scale: 1.2, rotate: 90 }} className="inline-block">✕</motion.span>
        </button>
      )}
    </motion.span>
  );
}

export default function ProfilePage() {
  const [profile, setProfile] = useState(initialProfile);
  const [editMode, setEditMode] = useState(false);
  const [newTag, setNewTag] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAddTag = () => {
    const tag = newTag.trim();
    if (tag && !profile.categories.includes(tag)) {
      setProfile(p => ({ ...p, categories: [...p.categories, tag] }));
      setNewTag('');
      inputRef.current?.focus();
    }
  };

  const handleRemoveTag = (tag: string) => {
    setProfile(p => ({ ...p, categories: p.categories.filter(c => c !== tag) }));
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-10 px-2 sm:px-0 relative overflow-hidden">
      {/* Animated gradient background for desktop */}
      <div className="hidden md:block fixed inset-0 -z-10 animate-gradient-move" style={{background: 'linear-gradient(120deg, #f9fafb 0%, #f3e8ff 40%, #e0f2fe 100%)', opacity: 0.85}} />
      {/* Static background for mobile */}
      <div className="block md:hidden fixed inset-0 -z-10 bg-gray-50" />
      {/* Project Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="mb-8 flex flex-col items-center"
      >
        <span className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-blue-500 to-purple-500 animate-pulse select-none" style={{ fontFamily: 'cursive, sans-serif' }}>
          Giwant
        </span>
        <span className="text-sm text-gray-400 mt-1 tracking-widest">wishlists powered by AI</span>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-xl bg-white/80 rounded-3xl shadow-xl p-6 sm:p-10 border border-gray-100"
      >
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Профиль пользователя</h1>
          <button
            onClick={() => setEditMode((v) => !v)}
            className={`px-4 py-2 rounded-full font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-white ${editMode ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-400 hover:bg-gray-500'}`}
          >
            {editMode ? 'Сохранить' : 'Редактировать'}
          </button>
        </div>
        <ProfileField
          label="Имя"
          value={profile.name}
          editable={editMode}
          onChange={(val: string) => setProfile(p => ({ ...p, name: val }))}
        />
        <ProfileField
          label="Дата рождения"
          value={profile.birth}
          editable={editMode}
          type="date"
          onChange={(val: string) => setProfile(p => ({ ...p, birth: val }))}
        />
        <ProfileField
          label="Пол"
          value={profile.gender}
          editable={editMode}
          onChange={(val: string) => setProfile(p => ({ ...p, gender: val }))}
        />
        <ProfileField
          label="О себе"
          value={profile.about}
          editable={editMode}
          onChange={(val: string) => setProfile(p => ({ ...p, about: val }))}
        />
        <div className="mb-6">
          <div className="text-gray-500 text-sm mb-1">Любимые категории</div>
          <div className="flex flex-wrap items-center">
            {profile.categories.map((cat, i) => (
              <Tag key={cat + i} editable={editMode} onRemove={() => handleRemoveTag(cat)}>{cat}</Tag>
            ))}
            {editMode && (
              <div className="flex items-center mt-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={newTag}
                  onChange={e => setNewTag(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); }}}
                  placeholder="Добавить категорию"
                  className="border px-3 py-1 rounded-full text-gray-900 bg-blue-50/40 focus:ring-2 focus:ring-blue-400 outline-none mr-2 transition-all duration-300"
                />
                <button
                  onClick={handleAddTag}
                  className="bg-blue-500 text-white px-3 py-1 rounded-full hover:bg-blue-600 transition-all duration-300"
                  type="button"
                >
                  +
                </button>
              </div>
            )}
          </div>
        </div>
        <ProfileField
          label="Ссылка на вишлист"
          value={profile.wishlistUrl}
          editable={editMode}
          onChange={(val: string) => setProfile(p => ({ ...p, wishlistUrl: val }))}
        />
      </motion.div>
    </div>
  );
} 