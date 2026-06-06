/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowLeft, Send, Sparkle, BookOpen, Clock, Loader2, RefreshCw, Bookmark, AlertCircle } from 'lucide-react';
import { Article, Message } from '../types.js';

interface ArticleDetailViewProps {
  slug: string;
  onNavigate: (path: string) => void;
  onSaveToast: (msg: string) => void;
}

export default function ArticleDetailView({ slug, onNavigate, onSaveToast }: ArticleDetailViewProps) {
  const [loadingArticle, setLoadingArticle] = useState(true);
  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [errorHeader, setErrorHeader] = useState<string | null>(null);

  // Chat conversation state
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [waitingForAI, setWaitingForAI] = useState(false);

  const bottomScrollRef = useRef<HTMLDivElement>(null);

  // Fetch article data on slug change
  useEffect(() => {
    setLoadingArticle(true);
    setMessages([]);
    setConversationId(null);
    setErrorHeader(null);

    fetch(`/api/articles/${slug}`)
      .then(res => {
        if (!res.ok) throw new Error('Gagal memuat esai');
        return res.json();
      })
      .then(data => {
        setArticle(data.article);
        setRelated(data.related || []);
        setLoadingArticle(false);
        
        // Initialize AI Greeting (Indonesian)
        const welcomeMessage: Message = {
          id: 'welcome_msg',
          role: 'assistant',
          content: `Selamat datang di ruang dialog reflektif untuk esai *"${data.article.title}"*.\n\nSaya telah menyelaraskan pikiran dengan argumen utama, premis, dan konteks dari tulisan ini. Bagaimana esai ini memengaruhi perspektif pribadi Anda mengenai topik ${data.article.category.toLowerCase()}? \n\nMari kita bedah pelan-pelan. Silakan mengutak-atik ide di dalamnya atau pilih salah satu topik utama dialog di bawah.`,
          createdAt: new Date().toISOString(),
          suggestedQuestions: [
            "Apa pokok argumen paling mendasar dari esai ini?",
            "Tantang asumsi utama yang dibuat oleh penulis.",
            "Bagaimana konsep esai ini berkaitan dengan beban kognitif modern?"
          ],
          referencedArticles: [{ title: data.article.title, slug: data.article.slug }]
        };
        setMessages([welcomeMessage]);
      })
      .catch((err) => {
        console.error(err);
        setErrorHeader('Esai yang Anda minta tidak dapat ditemui.');
        setLoadingArticle(false);
      });
  }, [slug]);

  // Scroll to bottom helper
  useEffect(() => {
    bottomScrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, waitingForAI]);

  const handleSendMessage = async (customPrompt?: string) => {
    const promptToSend = customPrompt || userInput;
    if (!promptToSend || promptToSend.trim() === '') return;

    if (!customPrompt) {
      setUserInput('');
    }

    // Add local user bubble immediately
    const userMsg: Message = {
      id: 'msg_u_' + Date.now(),
      role: 'user',
      content: promptToSend,
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setWaitingForAI(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: promptToSend,
          articleSlug: slug,
          conversationId: conversationId
        })
      });

      if (!response.ok) {
        throw new Error('Server API gagal merespons.');
      }

      const data = await response.json();
      if (data.conversationId) {
        setConversationId(data.conversationId);
      }

      if (data.message) {
        setMessages(prev => [...prev, data.message]);
      }
    } catch (err) {
      console.error(err);
      const errBubble: Message = {
        id: 'api_err_msg_' + Date.now(),
        role: 'assistant',
        content: `Mohon maaf, sambungan pemikiran saya terganggu sementara. Silakan pastikan server backend kami berjalan lancar, lalu ulangi transmisi pertanyaan Anda.`,
        createdAt: new Date().toISOString(),
        suggestedQuestions: ["Coba ulangi pertanyaan terakhir"],
        referencedArticles: []
      };
      setMessages(prev => [...prev, errBubble]);
    } finally {
      setWaitingForAI(false);
    }
  };

  if (loadingArticle) {
    return (
      <div className="flex flex-col items-center justify-center p-24 bg-[#0c0b0a] min-h-[70vh] text-[#e5e5e0]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-4" />
        <span className="font-serif italic text-sm text-[#a1998f]">Memanggil lembaran naskah esai...</span>
      </div>
    );
  }

  if (errorHeader || !article) {
    return (
      <div className="max-w-xl mx-auto py-24 px-6 text-center text-[#e5e5e0] bg-[#0c0b0a]">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h2 className="font-serif text-xl font-bold mb-2">Esai Tidak Ditemukan</h2>
        <p className="text-xs text-[#a1998f] mb-6">{errorHeader || 'Artikel ini tidak dapat dibaca dari repositori folder.'}</p>
        <button
          onClick={() => onNavigate('/articles')}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-[#0c0b0a] rounded-lg text-xs font-semibold cursor-pointer"
        >
          Kembali ke Perpustakaan
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#0c0b0a] text-[#e5e5e0] min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-screen relative">
        
        {/* LEFT COLUMN: WIDE TYPOGRAPHY READING PANE */}
        <div className="lg:col-span-7 xl:col-span-8 p-6 md:p-12 border-b lg:border-b-0 lg:border-r border-[#24221f]">
          
          {/* TOP BACK TRIGGER */}
          <button
            onClick={() => onNavigate('/articles')}
            className="inline-flex items-center gap-2 group text-xs font-semibold uppercase font-mono text-[#a1998f] hover:text-[#faf9f6] mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 text-amber-500" />
            <span>Perpustakaan Esai</span>
          </button>

          {/* ARTICLE SHEET */}
          <article className="max-w-2xl mx-auto">
            {/* Header category / read depth indicators */}
            <div className="flex items-center gap-3 text-xs text-[#a1998f] font-mono mb-4">
              <span className="px-2.5 py-0.5 rounded bg-[#11100e] border border-[#24221f] text-amber-500 font-semibold uppercase tracking-wider">
                {article.category}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{article.readingTime} menit baca</span>
              </span>
            </div>

            {/* Title display */}
            <h1 className="font-serif text-3xl md:text-5xl font-bold leading-[1.15] text-[#faf9f6] tracking-tight mb-6">
              {article.title}
            </h1>

            {/* Cover image (curator style) */}
            <div className="h-64 sm:h-96 w-full rounded-2xl overflow-hidden border border-[#24221f] mb-10">
              <img 
                src={article.coverImage} 
                alt={article.title}
                className="w-full h-full object-cover grayscale-[15%]"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Main Essay Content rendered with stunning typography spacing */}
            <div className="font-serif text-[1.1rem] leading-relaxed text-[#d1c2b0] space-y-7 border-b border-[#24221f] pb-12">
              {article.content.split('\n\n').map((paragraph, index) => {
                const trimmed = paragraph.trim();
                if (trimmed.startsWith('>')) {
                  // Block quote block
                  return (
                    <blockquote key={index} className="border-l-4 border-amber-500 pl-6 py-1 italic my-8 text-[1.2rem] text-[#faf9f6]/80">
                      {trimmed.replace(/^>\s*/, '')}
                    </blockquote>
                  );
                }
                return (
                  <p key={index} className="indent-0">
                    {paragraph}
                  </p>
                );
              })}
            </div>

            {/* DISCUSSION FOOTER TRIGGER for Small Screen Users */}
            <div className="lg:hidden mt-8 text-center p-6 bg-[#11100e] border border-[#24221f] rounded-xl mb-12 select-none">
              <Sparkles className="w-6 h-6 text-amber-500 mx-auto mb-3 animate-pulse" />
              <h4 className="font-serif text-base font-bold mb-1 text-[#faf9f6]">Teman Berpikir Socratic</h4>
              <p className="text-xs text-[#a1998f] mb-4">Uji asumsi, kupas habis premis penting, dan telaah esai ini secara waktu nyata dan dinamis.</p>
              <button
                onClick={() => {
                  const targetElement = document.getElementById('ai-companion-pane');
                  targetElement?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-[#0c0b0a] rounded-lg text-xs font-semibold cursor-pointer"
              >
                Lompat ke Ruang Diskusi
              </button>
            </div>

            {/* CITED/RELATED ARTICLES */}
            <div className="pt-12 pb-12">
              <h3 className="font-serif text-lg font-bold mb-6 text-[#faf9f6]">Penjelajahan Esai Terkait</h3>
              <div className="grid sm:grid-cols-2 gap-6">
                {related.map(rel => (
                  <div 
                    key={rel.id}
                    onClick={() => onNavigate(`/article/${rel.slug}`)}
                    className="group border border-[#24221f] hover:border-[#38342f] rounded-xl p-5 cursor-pointer bg-[#11100e] hover:bg-[#1a1816] transition-all"
                  >
                    <span className="text-[0.675rem] font-mono text-amber-500 uppercase tracking-wider block mb-1">
                      {rel.category}
                    </span>
                    <h4 className="font-serif text-sm font-bold leading-tight text-[#faf9f6] group-hover:text-amber-400 transition-colors mb-2">
                      {rel.title}
                    </h4>
                    <span className="text-xs font-mono text-[#a1998f]">
                      {rel.readingTime} menit baca
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </article>
        </div>

        {/* RIGHT COLUMN: AI COMPANION EXPERT SIDEBAR */}
        <div 
          id="ai-companion-pane"
          className="lg:col-span-5 xl:col-span-4 bg-[#11100e] border-t lg:border-t-0 lg:border-l border-[#24221f] flex flex-col h-[650px] lg:h-screen lg:sticky lg:top-0 z-10"
        >
          {/* SIDEBAR HEADER */}
          <div className="p-4 border-b border-[#24221f] bg-[#141311] flex items-center justify-between shadow-sm shrink-0 select-none">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
                <Sparkle className="w-4 h-4 text-amber-400 animate-pulse" />
              </div>
              <div>
                <h2 className="text-sm font-serif font-bold tracking-tight text-[#faf9f6]">
                  Teman Berpikir
                </h2>
                <span className="text-[0.6rem] uppercase tracking-widest text-amber-500 font-mono font-bold block">
                  Refleksi Konteks: Aktif
                </span>
              </div>
            </div>

            <button 
              onClick={() => {
                setMessages([messages[0]]);
                setConversationId(null);
                onSaveToast('Thread diskusi berhasil dimulaikan ulang.');
              }}
              title="Restart Conversation Thread"
              className="p-1.5 px-3 rounded-lg hover:bg-[#201e1b] text-[#a1998f] hover:text-[#faf9f6] transition-all cursor-pointer flex items-center gap-1.5 text-[0.65rem] font-mono border border-[#24221f]"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Mulai Ulang</span>
            </button>
          </div>

          {/* SIDE CONVERSATION CONTAINER */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 font-sans text-xs scrollbar-thin">
            
            {/* ARTICLE FOCUS INTRO CARD */}
            <div className="p-3 bg-[#151412] hover:bg-[#1a1816] rounded-lg border border-[#24221f] shadow-xs select-none">
              <span className="font-mono text-[0.625rem] text-[#a1998f] uppercase block mb-1">Konteks Diskusi Esai</span>
              <div className="flex gap-2 items-start">
                <BookOpen className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="font-serif font-semibold text-xs leading-tight text-[#faf9f6] line-clamp-2">
                  {article.title}
                </span>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                >
                  <div className="text-[0.6rem] font-mono text-[#a1998f] mb-1">
                    {msg.role === 'user' ? 'Anda' : 'Teman Diskusi'}
                  </div>

                  <div className={`p-3.5 rounded-xl border leading-relaxed break-words whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-amber-500 text-[#0c0b0a] font-semibold border-amber-500 rounded-tr-none'
                      : 'bg-[#151412] text-[#d1c2b0] border-[#24221f] rounded-tl-none font-serif text-sm'
                  }`}>
                    {msg.content}

                    {/* Grounded reference badges */}
                    {msg.referencedArticles && msg.referencedArticles.length > 0 && (
                      <div className="mt-4 pt-2.5 border-t border-[#24221f] flex flex-col gap-1.5 select-none text-[0.675rem]">
                        <span className="text-[0.625rem] font-mono font-bold tracking-wider text-amber-500 uppercase block">
                          Esai Rujukan:
                        </span>
                        {msg.referencedArticles.map(ref => (
                          <div 
                            key={ref.slug} 
                            onClick={() => {
                              if (ref.slug !== slug) {
                                onNavigate(`/article/${ref.slug}`);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#0c0b0a] border border-[#24221f] text-[#d1c2b0] hover:text-amber-400 hover:border-amber-400 transition-colors cursor-pointer font-serif italic font-medium"
                          >
                            <Bookmark className="w-3 h-3 text-amber-500 shrink-0" />
                            <span className="truncate">{ref.title}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Inline Suggested followups if assistant role */}
                  {msg.role === 'assistant' && msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                    <div className="mt-3 flex flex-col gap-1.5 w-full justify-start select-none">
                      {msg.suggestedQuestions.map((q, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(q)}
                          disabled={waitingForAI}
                          className="text-left text-[0.7rem] px-3 py-2 bg-[#151412] hover:bg-[#1f1d1a] text-amber-500 border border-[#24221f] hover:border-amber-400 rounded-lg transition-all font-medium leading-normal cursor-pointer text-xs"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {waitingForAI && (
                <div className="mr-auto max-w-[85%]">
                  <div className="text-[0.6rem] font-mono text-[#a1998f] mb-1">Teman Diskusi</div>
                  <div className="bg-[#151412] text-[#a1998f] border border-[#24221f] p-3.5 rounded-xl rounded-tl-none italic text-xs flex items-center gap-2 select-none font-serif">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                    <span>Menelaah esai & merajut tanggapan...</span>
                  </div>
                </div>
              )}
            </AnimatePresence>
            <div ref={bottomScrollRef} />
          </div>

          {/* CHAT ENTRY FORM */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 border-t border-[#24221f] bg-[#141311] flex items-center gap-2 shrink-0 select-none pb-5"
          >
            <input
              type="text"
              placeholder="Tantang gagasan atau kupas lebih dalam..."
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              disabled={waitingForAI}
              className="flex-1 px-3 py-2.5 text-xs bg-[#0c0b0a] text-[#faf9f6]/95 border border-[#24221f] focus:border-amber-500 rounded-lg focus:outline-none transition-colors"
            />
            <button
              id="send-chat-btn"
              type="submit"
              disabled={waitingForAI || !userInput.trim()}
              className="p-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-stone-800 disabled:text-stone-600 text-[#0c0b0a] rounded-lg transition-colors cursor-pointer shrink-0 font-bold"
              title="Transmit to Companion"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
}
