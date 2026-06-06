/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, User, ShieldAlert, Sparkles } from 'lucide-react';
import Logo from './Logo.js';

interface NavigationProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenGlobalChat: () => void;
  isAdmin?: boolean;
}

export default function Navigation({ currentPath, onNavigate, onOpenGlobalChat, isAdmin }: NavigationProps) {
  
  // Custom helper to decide if a nav item is visually active based on current path
  const isHomeActive = currentPath === '/';
  const isEssaysActive = currentPath.startsWith('/articles') || currentPath.startsWith('/article/');
  const isAboutActive = currentPath === '/about';
  const isAdminActive = currentPath.startsWith('/admin');

  return (
    <header className="sticky top-0 z-40 bg-[#0c0b0a]/85 backdrop-blur-md border-b border-[#24221f] transition-all duration-300">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        
        {/* BRAND LOGO HEADER */}
        <button 
          id="nav-logo"
          onClick={() => onNavigate('/')}
          className="flex items-center gap-3 text-left group cursor-pointer focus:outline-none"
        >
          <Logo size={40} className="text-amber-500" />
          <div>
            <span className="font-serif text-[1.15rem] font-bold tracking-tight text-[#fbfbf8] block leading-tight group-hover:text-amber-400 transition-colors">
              The Companion
            </span>
            <span className="text-[0.65rem] uppercase tracking-widest text-[#a1998f] block font-mono">
              Mitra Kognitif & Filsafat
            </span>
          </div>
        </button>

        {/* PRIMARY NAV MENU */}
        <nav className="flex items-center gap-1.5 sm:gap-4 font-sans text-sm font-medium">
          <button
            id="nav-home"
            onClick={() => onNavigate('/')}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-200 ${
              isHomeActive 
                ? 'text-[#fbfbf8] bg-[#221f1c]' 
                : 'text-[#a1998f] hover:text-[#fbfbf8] hover:bg-[#1a1816]'
            }`}
          >
            Manifes
          </button>

          <button
            id="nav-essays"
            onClick={() => onNavigate('/articles')}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-200 flex items-center gap-1.5 ${
              isEssaysActive
                ? 'text-[#fbfbf8] bg-[#221f1c]' 
                : 'text-[#a1998f] hover:text-[#fbfbf8] hover:bg-[#1a1816]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Tulisan</span>
          </button>

          <button
            id="nav-chat"
            onClick={onOpenGlobalChat}
            className="px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-200 text-[#a1998f] hover:text-[#fbfbf8] hover:bg-[#1a1816] flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="hidden sm:inline">Teman Berpikir</span>
          </button>

          <button
            id="nav-about"
            onClick={() => onNavigate('/about')}
            className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-200 flex items-center gap-1.5 ${
              isAboutActive
                ? 'text-[#fbfbf8] bg-[#221f1c]' 
                : 'text-[#a1998f] hover:text-[#fbfbf8] hover:bg-[#1a1816]'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Tentang</span>
          </button>

          <span className="w-px h-5 bg-[#24221f] hidden sm:inline" />

          <button
            id="nav-admin"
            onClick={() => onNavigate('/admin')}
            className={`px-3 py-1.5 rounded-lg cursor-pointer font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all duration-200 ${
              isAdminActive 
                ? 'text-rose-400 bg-[#3b1712]' 
                : 'text-[#a1998f] hover:text-rose-400 hover:bg-[#3b1712]/30'
            }`}
          >
            {isAdmin ? (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            ) : (
              <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
            )}
            <span>Meja Penulis</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
