/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Quote, Shield, Sparkles, Compass } from 'lucide-react';
import { Article } from '../types.js';
import Logo from './Logo.js';

interface LandingViewProps {
  articles: Article[];
  onNavigate: (path: string) => void;
  onOpenGlobalChat: () => void;
}

export default function LandingView({ articles, onNavigate, onOpenGlobalChat }: LandingViewProps) {
  // Grab the 3 most recent essays
  const featured = articles.slice(0, 3);

  return (
    <div className="bg-[#0c0b0a] text-[#e5e5e0] min-h-screen selection:bg-[#7c2d12] selection:text-white pb-16">
      
      {/* HERO HERO SECTION */}
      <section className="relative px-6 pt-16 pb-24 md:pt-28 md:pb-36 max-w-5xl mx-auto border-b border-[#24221f] overflow-hidden">
        
        {/* Subtle geometric background light beams */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[250px] h-[250px] bg-rose-500/5 blur-[100px] rounded-full pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center relative z-10"
        >
          {/* Logo Prominence */}
          <div className="flex justify-center mb-6">
            <div className="p-3 bg-[#171614] rounded-full border border-[#2e2a26] shadow-xl inline-flex items-center justify-center">
              <Logo size={64} className="text-amber-500" />
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1b1917] border border-[#2e2a26] text-[0.7rem] font-mono tracking-widest text-amber-400 uppercase mb-8">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>THE COMPANION • PLATFORM PEMIKIRAN REFLEKTIF</span>
          </div>
          
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-[#faf9f6] tracking-tight leading-[1.15] max-w-4xl mx-auto mb-8">
            Tempat untuk mengeksplorasi ide, mempertanyakan asumsi, dan memperluas cara berpikir.
          </h1>
          
          <p className="font-sans text-base md:text-lg text-[#a1998f] max-w-2xl mx-auto leading-relaxed mb-12">
            Sebuah oase intelektual yang tenang, bebas dari distraksi komersial. Nikmati bacaan esai mendalam yang terkurasi, dan berdialoglah dengan asisten Socratic AI kami yang dilatih untuk mempertanyakan praduga Anda secara santun dan murni.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <button
              id="hero-read"
              onClick={() => onNavigate('/articles')}
              className="w-full sm:w-auto px-7 py-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-[#0c0b0a] font-semibold shadow-lg shadow-amber-950/20 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer scale-100 active:scale-98"
            >
              <span>Mulai Membaca</span>
              <BookOpen className="w-4 h-4" />
            </button>
            <button
              id="hero-chat"
              onClick={onOpenGlobalChat}
              className="w-full sm:w-auto px-7 py-3 rounded-lg bg-[#141311] hover:bg-[#1f1e1b] text-[#faf9f6] font-semibold border border-[#2c2925] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer scale-100 active:scale-98"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Diskusi Socratic AI</span>
            </button>
          </div>
        </motion.div>
      </section>

      {/* MISSION MANIFESTO */}
      <section className="px-6 py-20 max-w-4xl mx-auto border-b border-[#24221f]">
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-[#11100e] border border-[#23211f] rounded-2xl p-8 md:p-12 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 text-[#2e2a26] opacity-15 pointer-events-none select-none">
            <Quote className="w-48 h-48" />
          </div>

          <div className="relative z-10">
            <span className="font-mono text-xs uppercase tracking-widest text-[#f97316] font-semibold block mb-4">
              MANIFES KOGNITIF KITA
            </span>
            
            <h2 className="font-serif text-2xl md:text-3xl font-bold tracking-tight mb-6 text-[#faf9f6]">
              Melawan Kebisingan Banjir Jawaban Instan
            </h2>
            
            <div className="space-y-6 text-base text-[#d1c2b0] leading-relaxed font-serif">
              <p>
                Platform digital hari ini dirancang untuk mengeksploitasi fokus terkecil otak Anda. Kita dibanjiri oleh jawaban-jawaban deterministik, ringkasan pendek hasil generatif cepat, dan feed yang memanjakan bias konfirmasi. Kita menimbun informasi mentah, tetapi kehilangan kemampuan untuk mencerna gagasan secara mendalam.
              </p>
              <p>
                Di platform <strong>The Companion</strong>, kami percaya bahwa belajar sejati memerlukan keheningan dan usaha kognitif sadar. Kami menolak interaksi instan demi eksplorasi intelektual konstruktivis.
              </p>
              <p>
                Ruang berpikir kita bertumpu pada tiga landasan fundamental:
              </p>
              <ul className="list-none pl-0 space-y-4 font-sans text-sm text-[#a1998f] border-l border-amber-500/30 pl-6 italic">
                <li>
                  <strong className="text-[#faf9f6] font-serif not-italic block mb-0.5">Tempat Perlindungan Fokus:</strong> Antarmuka gelap yang bersih, layout buku yang luas, serta tidak adanya notifikasi yang berkedip membimbing mata Anda ke kondisi fokus kognitif yang damai.
                </li>
                <li>
                  <strong className="text-[#faf9f6] font-serif not-italic block mb-0.5">Dialog Socratic Interogatif:</strong> Asisten AI pendamping kami dilatih untuk tidak memanjakan Anda dengan jawaban cepat. Sebaliknya, ia menantang premis Anda, membuka perspektif oposisi, dan memicu rasa ingin tahu yang lebih dalam.
                </li>
                <li>
                  <strong className="text-[#faf9f6] font-serif not-italic block mb-0.5">Sintesis Konteks Esai (RAG):</strong> Jawaban AI kami tidak berasal dari ruang kosong internet. Tanggapannya dirancang berdasarkan literatur esai lokal yang valid, mengaitkan interaksi Anda langsung dengan naskah utama.
                </li>
              </ul>
            </div>
          </div>
        </motion.div>
      </section>

      {/* FEATURED ESSAYS PANEL */}
      <section className="px-6 py-20 max-w-5xl mx-auto border-b border-[#24221f]">
        <div className="flex flex-col md:flex-row justify-between items-baseline mb-12 gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#a1998f] font-semibold block mb-2">
              BACAAN YANG TERPILIH
            </span>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#faf9f6]">
              Esai & Eksplorasi Intelektual
            </h2>
          </div>
          <button 
            id="featured-all"
            onClick={() => onNavigate('/articles')}
            className="text-sm font-semibold text-amber-500 hover:text-amber-400 flex items-center gap-1.5 group cursor-pointer transition-colors"
          >
            <span>Seluruh esai & naskah</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {featured.map((art, idx) => (
            <motion.article 
              key={art.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
              onClick={() => onNavigate(`/article/${art.slug}`)}
              className="group cursor-pointer flex flex-col h-full bg-[#11100e] hover:bg-[#181614] border border-[#24221f] hover:border-[#38342f] rounded-xl overflow-hidden transition-all duration-300 shadow-md hover:shadow-xl"
            >
              <div className="h-44 overflow-hidden relative border-b border-[#24221f]">
                <img 
                  src={art.coverImage} 
                  alt={art.title}
                  loading="lazy"
                  className="w-full h-full object-cover grayscale-[20%] group-hover:scale-103 group-hover:grayscale-0 transition-all duration-500"
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#0c0b0a]/90 text-[#faf9f6] border border-[#24221f] text-[0.65rem] font-mono tracking-wider uppercase">
                  {art.category}
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3 text-xs text-[#a1998f] font-mono">
                    <span>{art.readingTime} menit baca</span>
                    <span>•</span>
                    <span>{new Date(art.createdAt).toLocaleDateString('id-ID', {month: 'short', day: 'numeric', year: 'numeric'})}</span>
                  </div>
                  <h3 className="font-serif text-[1.25rem] font-bold tracking-tight text-[#faf9f6] leading-snug mb-3 group-hover:text-amber-400 transition-colors">
                    {art.title}
                  </h3>
                  <p className="text-sm text-[#a1998f] line-clamp-3 leading-relaxed mb-6 font-sans">
                    {art.excerpt}
                  </p>
                </div>
                <div className="text-xs font-semibold text-amber-500 group-hover:text-amber-400 flex items-center gap-1 mt-auto transition-colors">
                  <span>Masuki Diskusi Reflektif</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* THREE PILLARS CARD MATRIX */}
      <section className="px-6 py-20 max-w-5xl mx-auto text-center border-b border-[#24221f]">
        <h2 className="font-serif text-3xl font-bold mb-14 tracking-tight max-w-xl mx-auto leading-snug text-[#faf9f6]">
          Melatih pemikiran sekritis filosof, senyaman ruang pustaka kuno.
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-8 bg-[#11100e] border border-[#24221f] rounded-xl text-center select-none shadow-sm">
            <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-5 text-amber-400">
              <Compass className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg font-bold mb-3 text-[#faf9f6]">Fusi Cakrawala</h4>
            <p className="text-xs text-[#a1998f] leading-relaxed font-sans">
              Kami memutus siklus respons satu arah AI. Diskusi filosofis kami dirancang untuk membenturkan hipotesis Anda dengan pandangan hermeneutika guna melahirkan perspektif baru yang lebih utuh.
            </p>
          </div>

          <div className="p-8 bg-[#11100e] border border-[#24221f] rounded-xl text-center select-none shadow-sm">
            <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-5 text-amber-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg font-bold mb-3 text-[#faf9f6]">Dokumentasi Otentik</h4>
            <p className="text-xs text-[#a1998f] leading-relaxed font-sans">
              AI tidak melantur bebas ke luar topik. Teman Berpikir memetakan setiap argumen berlandaskan esensi karya tulis teoretis berkualitas tinggi di perpustakaan lokal kita.
            </p>
          </div>

          <div className="p-8 bg-[#11100e] border border-[#24221f] rounded-xl text-center select-none shadow-sm">
            <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-5 text-amber-400">
              <Shield className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg font-bold mb-3 text-[#faf9f6]">Kedaulatan Perhatian</h4>
            <p className="text-xs text-[#a1998f] leading-relaxed font-sans">
              Kami menolak taktik retensi media sosial. Di sini tidak ada 'infinite scroll', tombol pemberi dopamin berlebih, atau iklan mengganggu. Sebuah murni tempat kontemplasi.
            </p>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="bg-[#11100e] border border-[#24221f] text-white px-6 py-16 md:py-20 text-center rounded-2xl max-w-5xl mx-auto my-14 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/5 blur-[80px] rounded-full pointer-events-none" />
        <div className="max-w-3xl mx-auto relative z-10">
          <span className="font-mono text-xs tracking-widest text-amber-400 uppercase font-semibold block mb-4">
            MEMPERLUAS CARA BERPIKIR
          </span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-6 tracking-tight leading-snug text-[#faf9f6]">
            Mencoba merenungi apa yang selama ini kita abaikan?
          </h2>
          <p className="text-[#a1998f] mb-10 max-w-xl mx-auto text-sm leading-relaxed">
            Aktifkan diskusi mendalam bersama Teman Berpikir AI untuk membahas episteme bermain bebas, ekonomi perhatian modern, atau seni bertanya Socratic.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            <button
              onClick={() => onNavigate('/articles')}
              className="w-full sm:w-auto px-7 py-3 rounded-lg bg-amber-500 hover:bg-amber-600 font-semibold text-[#0c0b0a] transition-all cursor-pointer scale-100 active:scale-98"
            >
              Jelajahi Karya Esai Seni
            </button>
            <button
              onClick={onOpenGlobalChat}
              className="w-full sm:w-auto px-7 py-3 rounded-lg bg-transparent hover:bg-white/5 border border-[#413c36] text-[#faf9f6] text-sm font-semibold transition-all cursor-pointer scale-100 active:scale-98"
            >
              Dialog Bersama Socratic AI
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
