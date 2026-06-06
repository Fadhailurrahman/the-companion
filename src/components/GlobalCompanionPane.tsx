/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Send, Sparkle, X, Library, RefreshCw, Loader2, Bookmark } from 'lucide-react';
import { Message } from '../types.js';

interface GlobalCompanionPaneProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export default function GlobalCompanionPane({ isOpen, onClose, onNavigate }: GlobalCompanionPaneProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [waitingForAI, setWaitingForAI] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Set up standard opening state greeting
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const intro: Message = {
        id: 'global_intro',
        role: 'assistant',
        content: `Salam hangat. Saya adalah Teman Berpikir Anda.\n\nSaya bersandar teguh pada landasan esai-esai platform ini mengenai konstruktivisme kognitif, kelelahan informasi digital, tempat teduh perhatian, serta dialog edukatif.\n\nTopik, asumsi penting, atau pelajaran pribadi apa yang ingin Anda selidiki dan bedah bersama hari ini?`,
        createdAt: new Date().toISOString(),
        suggestedQuestions: [
          "Bagaimana model dialog interaktif menjadi sebuah 'Antarmuka Socratic'?",
          "Jelaskan mengapa kecepatan melahap informasi justru menghambat kedalaman kognisi.",
          "Bagaimana kita memupuk aksi bermain intelektual dalam belajar?"
        ]
      };
      setMessages([intro]);
    }
  }, [isOpen, messages]);

  // Handle scroll auto
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, waitingForAI]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || userInput;
    if (!textToSend || textToSend.trim() === '') return;

    if (!customText) {
      setUserInput('');
    }

    const newUserMsg: Message = {
      id: 'msg_gu_' + Date.now(),
      role: 'user',
      content: textToSend,
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, newUserMsg]);
    setWaitingForAI(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          conversationId: conversationId
        })
      });

      if (!response.ok) throw new Error('Permintaan API gagal');

      const data = await response.json();
      if (data.conversationId) {
        setConversationId(data.conversationId);
      }

      if (data.message) {
        setMessages(prev => [...prev, data.message]);
      }
    } catch (err) {
      console.error(err);
      const errMsg: Message = {
        id: 'msg_g_err_' + Date.now(),
        role: 'assistant',
        content: `Sambungan pemikiran saya terputus sementara dari tumpukan server data. Silakan coba kirim ulang pertanyaan Anda.`,
        createdAt: new Date().toISOString(),
        suggestedQuestions: ["Bagaimana cara sistem pemanggilan semantik Rihla memulihkan diri?"]
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setWaitingForAI(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex justify-end animate-fade-in">
      
      {/* PANEL CONTAINER */}
      <div className="bg-[#11100e] border-l border-[#24221f] w-full max-w-lg h-full flex flex-col shadow-2xl relative">
        
        {/* PANEL HEADER */}
        <div className="p-4 bg-[#141311] border-b border-[#24221f] flex items-center justify-between shadow-sm z-10 select-none">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-serif font-bold tracking-tight text-[#faf9f6]">
                Teman Berpikir
              </h2>
              <span className="text-[0.6rem] font-mono text-amber-500 uppercase block font-bold">
                Mode Percakapan Filosofis Mandiri
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setMessages([]);
                setConversationId(null);
              }}
              title="Restart Conversation Thread"
              className="p-1.5 px-3 text-[#a1998f] hover:text-[#faf9f6] hover:bg-[#201e1b] border border-[#24221f] rounded-lg transition-all font-mono text-[0.65rem] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Mulai Ulang</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[#201e1b] text-[#a1998f] hover:text-[#faf9f6] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* DIALOGUE STREAM */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 font-sans text-xs scrollbar-thin">
          <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-lg text-xs leading-normal flex gap-2 text-[#a1998f]">
            <Library className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#faf9f6]">Integrasi RAG Aktif:</strong> Saya merajut refleksi kognitif berdasarkan seluruh artikel di platform ini. Setiap kali Anda mengajukan persoalan, sistem akan menulusuri dokumen terkait untuk mementahkan jawaban kosong tak beralasan.
            </div>
          </div>

          <AnimatePresence initial={false}>
            {messages.map(msg => (
              <div 
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
              >
                <div className="text-[0.625rem] font-mono text-[#a1998f] mb-0.5">
                  {msg.role === 'user' ? 'Anda' : 'Teman Diskusi'}
                </div>

                <div className={`p-3.5 rounded-xl border leading-relaxed break-words whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-amber-500 text-[#0c0b0a] font-semibold border-amber-500 rounded-tr-none'
                    : 'bg-[#151412] text-[#d1c2b0] border-[#24221f] rounded-tl-none font-serif text-sm'
                }`}>
                  {msg.content}

                  {/* References badges if any */}
                  {msg.referencedArticles && msg.referencedArticles.length > 0 && (
                    <div className="mt-4 pt-2 border-t border-[#24221f] flex flex-col gap-1.5 text-[0.65rem]">
                      <span className="text-[0.6rem] font-mono tracking-wider text-amber-400 uppercase font-bold block">
                        ESAI RUJUKAN:
                      </span>
                      {msg.referencedArticles.map(ref => (
                        <div 
                          key={ref.slug}
                          onClick={() => {
                            onClose();
                            onNavigate(`/article/${ref.slug}`);
                          }}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#0c0b0a] border border-[#24221f] text-[#d1c2b0] hover:text-amber-400 hover:border-amber-400 transition-colors cursor-pointer font-serif italic"
                        >
                          <Bookmark className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                          <span>{ref.title}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Suggested prompts buttons */}
                {msg.role === 'assistant' && msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                  <div className="mt-3 flex flex-col gap-1.5 w-full select-none">
                    {msg.suggestedQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(q)}
                        disabled={waitingForAI}
                        className="text-left text-[0.7rem] px-3 py-2.5 bg-[#151412] hover:bg-[#1f1d1a] text-amber-500 border border-[#24221f] hover:border-amber-400 rounded-lg transition-all font-medium cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Waiting AI */}
            {waitingForAI && (
              <div className="mr-auto max-w-[85%]">
                <div className="text-[0.625rem] font-mono text-[#a1998f] mb-0.5">Teman Diskusi</div>
                <div className="bg-[#151412] text-[#a1998f] border border-[#24221f] p-3 rounded-xl rounded-tl-none italic text-xs flex items-center gap-2 font-serif">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                  <span>Merajut argumen dan meneliti silang rujukan esai...</span>
                </div>
              </div>
            )}
          </AnimatePresence>
          <div ref={bottomRef} />
        </div>

        {/* INPUT TUBE */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-[#141311] border-t border-[#24221f] flex gap-2 pb-5 select-none"
        >
          <input
            type="text"
            placeholder="Tantang konsep atau kemukakan premis kognitif..."
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            disabled={waitingForAI}
            className="flex-1 px-3 py-2.5 text-xs bg-[#0c0b0a] text-[#faf9f6]/95 border border-[#24221f] focus:border-amber-500 rounded-lg focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={waitingForAI || !userInput.trim()}
            className="p-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-stone-800 disabled:text-stone-600 text-[#0c0b0a] rounded-lg transition-colors cursor-pointer shrink-0 font-bold"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

      </div>

    </div>
  );
}
