"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useRef } from 'react';

const navLinks = [
  { href: '/', label: 'Главная' },
  { href: '/chat', label: 'Чат' },
  { href: '/wishlist/secret123', label: 'Вишлист' },
  { href: '/profile', label: 'Профиль' },
];

export default function NavBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Определяем мобильный режим (ширина < 768)
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  // Открытие/закрытие меню по клику (мобильные)
  function handleMenuBtnClick() {
    if (window.innerWidth < 768) {
      setOpen((prev) => !prev);
    }
  }

  // Открытие/закрытие меню по hover (десктоп)
  function handleMouseEnter() {
    if (window.innerWidth >= 768) setOpen(true);
  }
  function handleMouseLeave() {
    if (window.innerWidth >= 768) setOpen(false);
  }

  // При клике на ссылку всегда закрываем меню (для мобильных)
  function handleLinkClick() {
    setOpen(false);
  }

  return (
    <div
      className="fixed top-4 right-4 z-40 flex flex-col items-end select-none"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Гамбургер + подпись */}
      <button
        className={`flex items-center gap-2 px-3 py-2 rounded-full text-gray-700 font-medium bg-transparent transition-all duration-200 focus:outline-none shadow-none group/menu ${open ? 'opacity-60' : ''}`}
        tabIndex={0}
        aria-label="Открыть меню"
        onClick={handleMenuBtnClick}
      >
        <span className={`flex flex-col justify-center items-center transition-all duration-200 ${open ? 'opacity-60' : ''}`}>
          <span className="block w-6 h-0.5 bg-gray-700 rounded mb-1"></span>
          <span className="block w-6 h-0.5 bg-gray-700 rounded mb-1"></span>
          <span className="block w-6 h-0.5 bg-gray-700 rounded"></span>
        </span>
        <span className={`text-base font-semibold tracking-wide transition-all duration-200 ${open ? 'opacity-60' : ''}`}>Меню</span>
      </button>
      {/* Выпадающий список */}
      <div
        className={`mt-2 flex flex-col items-end min-w-[120px] transition-all duration-500 ease-in-out ${
          open
            ? 'opacity-100 translate-y-0 pointer-events-auto bg-white/60 backdrop-blur-sm'
            : 'opacity-0 -translate-y-2 pointer-events-none'
        } rounded-xl shadow-lg`}
        style={{ boxShadow: open ? '0 8px 32px 0 rgba(31, 38, 135, 0.08)' : undefined }}
      >
        {navLinks.map((link, idx) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`px-4 py-2 text-right text-gray-700 rounded-lg font-medium transition-colors duration-200 w-full hover:text-blue-600 focus:text-blue-600 ${
                isActive ? 'font-semibold text-blue-700' : ''
              }`}
              tabIndex={0}
              style={{ transitionDelay: open ? `${0.08 * idx + 0.08}s` : '0s' }}
              onClick={handleLinkClick}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
} 