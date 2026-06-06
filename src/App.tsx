/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, CheckCircle, Lock, Loader2 } from 'lucide-react';

// Subcomponents
import Navigation from './components/Navigation.js';
import LandingView from './components/LandingView.js';
import ArticlesView from './components/ArticlesView.js';
import ArticleDetailView from './components/ArticleDetailView.js';
import AboutView from './components/AboutView.js';
import AdminView from './components/AdminView.js';
import GlobalCompanionPane from './components/GlobalCompanionPane.js';

// Types
import { Article } from './types.js';

export default function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  // Unified, path-based reactive routing core
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const path = window.location.pathname;
    return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
  });

  // Admin access control authentication session states
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return localStorage.getItem('companion_admin_token') || null;
  });

  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Global Socratic AI companion state
  const [isGlobalChatOpen, setIsGlobalChatOpen] = useState(false);

  // Soft toast notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Retrieve current articles anthology from Express backend APIs
  const fetchArticles = () => {
    setLoading(true);
    fetch('/api/articles')
      .then(res => {
        if (!res.ok) throw new Error('Server API tidak dapat terhubung.');
        return res.json();
      })
      .then(data => {
        setArticles(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching articles anthology:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  // Listen for browser navigation adjustments (back/forward history clicks)
  useEffect(() => {
    const handlePopState = () => {
      let path = window.location.pathname;
      if (path.length > 1 && path.endsWith('/')) {
        path = path.slice(0, -1);
      }
      setCurrentPath(path);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync / Verify active admin session with backend Express
  useEffect(() => {
    if (adminToken) {
      fetch('/api/admin/check-session', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })
        .then(res => res.json())
        .then(data => {
          if (!data.isValid) {
            setAdminToken(null);
            localStorage.removeItem('companion_admin_token');
          }
        })
        .catch(err => {
          console.error('Gagal verifikasi sesi admin:', err);
        });
    }
  }, [adminToken]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Modern HTML5 navigate function update URL instantly without server ping
  const handleNavigate = (path: string) => {
    let formatted = path;
    if (formatted.length > 1 && formatted.endsWith('/')) {
      formatted = formatted.slice(0, -1);
    }
    window.history.pushState(null, '', formatted);
    setCurrentPath(formatted);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginPassword.trim()) return;

    setLoginLoading(true);
    setLoginError(null);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: loginPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Autentikasi gagal.');
      }

      setAdminToken(data.token);
      localStorage.setItem('companion_admin_token', data.token);
      showToast('Sesi penulis dikonfirmasi. Selamat datang kembali!');
      setLoginPassword('');
    } catch (err: any) {
      setLoginError(err.message || 'Sandi salah atau server terputus.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${adminToken}`
        }
      });
    } catch (err) {
      console.error('Logout error:', err);
    }
    setAdminToken(null);
    localStorage.removeItem('companion_admin_token');
    showToast('Sesi dideotorisasi secara aman.');
    handleNavigate('/');
  };

  // Route categorization utilities
  const isHome = currentPath === '/' || currentPath === '';
  const isArticlesList = currentPath === '/articles';
  const isArticleDetail = currentPath.startsWith('/article/');
  const activeArticleSlug = isArticleDetail ? currentPath.slice('/article/'.length) : null;
  const isAbout = currentPath === '/about';
  
  // Protect all routes matching /admin, /admin/articles, /admin/articles/create, /admin/articles/edit
  const isAdminArea = 
    currentPath === '/admin' || 
    currentPath === '/admin/articles' || 
    currentPath === '/admin/articles/create' || 
    currentPath === '/admin/articles/edit';

  return (
    <div className="bg-[#0c0b0a] min-h-screen text-[#e5e5e0] flex flex-col font-sans selection:bg-[#7c2d12] selection:text-white">
      
      {/* GLOBAL TOP HEADER NAVIGATION */}
      <Navigation 
        currentPath={currentPath}
        onNavigate={handleNavigate}
        onOpenGlobalChat={() => setIsGlobalChatOpen(true)}
        isAdmin={!!adminToken}
      />

      {/* TOAST NOTIFICATION RIPPLE */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            className="fixed top-20 right-6 z-50 bg-[#141311] text-[#faf9f6] text-xs px-4 py-3 rounded-xl border border-[#24221f] flex items-center gap-2.5 shadow-xl select-none"
          >
            <CheckCircle className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span className="font-serif font-semibold">{toastMessage}</span>
            <button 
              onClick={() => setToastMessage(null)}
              className="text-[#a1998f] hover:text-white ml-2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VIEW PANEL ROUTER */}
      <main className="flex-1">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center p-24 min-h-[60vh]">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-4" />
            <span className="font-serif italic text-sm text-[#a1998f]">Menghubungkan simpul intelektual...</span>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPath}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
            >
              {isHome && (
                <LandingView 
                  articles={articles} 
                  onNavigate={handleNavigate} 
                  onOpenGlobalChat={() => setIsGlobalChatOpen(true)}
                />
              )}

              {isArticlesList && (
                <ArticlesView 
                  articles={articles} 
                  onNavigate={handleNavigate} 
                />
              )}

              {isArticleDetail && activeArticleSlug && (
                <ArticleDetailView 
                  slug={activeArticleSlug}
                  onNavigate={handleNavigate}
                  onSaveToast={showToast}
                />
              )}

              {isAbout && (
                <AboutView />
              )}

              {isAdminArea && (
                adminToken ? (
                  <AdminView 
                    articles={articles}
                    onRefreshArticles={fetchArticles}
                    onNavigate={handleNavigate}
                    onSaveToast={showToast}
                    adminToken={adminToken}
                    onLogout={handleAdminLogout}
                  />
                ) : (
                  <div className="max-w-md mx-auto my-20 p-8 bg-[#11100e] border border-[#24221f] rounded-2xl shadow-xl">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-full bg-rose-950/30 flex items-center justify-center text-rose-500 mb-4 border border-rose-950/50">
                        <Lock className="w-5 h-5 animate-pulse" />
                      </div>
                      <span className="font-mono text-[0.65rem] tracking-widest text-[#f97316] font-bold uppercase mb-1">PROFIL KREDENSIAL</span>
                      <h2 className="font-serif text-xl font-bold text-[#faf9f6] tracking-tight">Masuk Meja Penulis</h2>
                      <p className="text-xs text-[#a1998f] mt-1.5 max-w-xs leading-relaxed">
                        Sesi ini dilindungi oleh otentikasi token rahasia. Silakan masukkan kunci sandi CMS Anda untuk mengelola esai reflektif.
                      </p>
                    </div>

                    <form onSubmit={handleAdminLogin} className="mt-8 space-y-4 select-none">
                      <div>
                        <label className="block font-mono text-[0.625rem] text-[#a1998f] uppercase tracking-wider mb-1.5" htmlFor="tokenSandi">
                          Kunci Sandi Rahasia Pemilik
                        </label>
                        <input
                          id="tokenSandi"
                          type="password"
                          placeholder="••••••••"
                          required
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          disabled={loginLoading}
                          className="w-full px-4 py-2.5 text-center text-sm tracking-widest bg-[#0c0b0a] text-zinc-200 border border-[#24221f] focus:border-amber-500 rounded-xl focus:outline-none transition-all font-mono"
                        />
                      </div>

                      {loginError && (
                        <div className="p-2.5 border border-rose-950/40 bg-rose-950/20 text-rose-300 text-[0.7rem] rounded-lg text-center font-semibold animate-pulse">
                          ⚠️ {loginError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loginLoading || !loginPassword.trim()}
                        className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 font-bold text-[#0c0b0a] hover:scale-[1.01] active:scale-99 transition-all duration-200 text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md disabled:bg-stone-800 disabled:text-stone-600"
                      >
                        {loginLoading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Memeriksa Otorisasi...</span>
                          </>
                        ) : (
                          <span>Otorisasi Masuk</span>
                        )}
                      </button>
                    </form>
                  </div>
                )
              )}

              {/* Catch all fallback redirects gracefully to Home */}
              {!isHome && !isArticlesList && !isArticleDetail && !isAbout && !isAdminArea && (
                <div className="max-w-xl mx-auto py-24 px-6 text-center">
                  <h3 className="font-serif text-xl font-bold mb-2 text-[#faf9f6]">Halaman Tidak Ditemukan</h3>
                  <p className="text-xs text-[#a1998f] mb-6">Alur pemikiran yang Anda cari berada di luar jangkauan platform kami.</p>
                  <button
                    onClick={() => handleNavigate('/')}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-[#0c0b0a] rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Kembali ke Beranda
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* FOOTER SECTION */}
      <footer className="bg-[#11100e] border-t border-[#24221f] py-14 px-6 text-xs select-none shrink-0">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left md:mb-0 mb-4">
            <h5 className="font-serif font-bold text-sm text-[#faf9f6]">The Companion</h5>
            <p className="text-[0.675rem] text-[#a1998f] font-mono mt-0.5 uppercase tracking-wider">Ruang teduh kognitif untuk pemikir aktif</p>
          </div>
          <div className="flex gap-6 font-sans text-xs sm:text-xs font-medium text-[#a1998f] items-center flex-wrap justify-center">
            <button id="foot-landing" onClick={() => handleNavigate('/')} className="hover:text-amber-500 cursor-pointer">Manifes</button>
            <button id="foot-library" onClick={() => handleNavigate('/articles')} className="hover:text-amber-500 cursor-pointer">Tulisan</button>
            <button id="foot-about" onClick={() => handleNavigate('/about')} className="hover:text-amber-500 cursor-pointer">Tentang Filosofi</button>
            <button id="foot-writer" onClick={() => handleNavigate('/admin')} className="hover:text-rose-400 text-xs uppercase tracking-wider font-mono font-bold cursor-pointer">Akses Penulis</button>
          </div>
        </div>
        <div className="mt-8 border-t border-[#24221f] pt-6 text-[10px] text-[#807970] font-mono text-center">
          Dikembangkan dalam lingkungan kotak pasir tumpukan-penuh untuk penjelajahan intelektual dan kreatif. Seluruh hak cipta dilindungi © 2026.
        </div>
      </footer>

      {/* STANDALONE DIALOGUE OVERLAY */}
      <GlobalCompanionPane 
        isOpen={isGlobalChatOpen} 
        onClose={() => setIsGlobalChatOpen(false)} 
        onNavigate={handleNavigate}
      />

    </div>
  );
}
