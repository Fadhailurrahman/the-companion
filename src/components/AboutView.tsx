/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Brain, Terminal } from 'lucide-react';

export default function AboutView() {
  return (
    <div className="bg-[#0c0b0a] text-[#e5e5e0] min-h-screen py-16 px-6 font-serif">
      <div className="max-w-3xl mx-auto">
        <span className="font-mono text-xs uppercase tracking-widest text-[#f97316] font-semibold text-center block mb-3">
          STRATEGI PERJALANAN
        </span>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-center text-[#faf9f6] mb-12">
          Mengapa The Companion Lahir?
        </h1>

        {/* INTRODUCTION BLOCK */}
        <div className="text-lg md:text-xl italic text-[#d1c2b0] border-l-4 border-amber-500 pl-6 py-2 mb-12 font-serif leading-relaxed">
          "Hambatan terbesar bagi pemahaman yang mendalam bukanlah sulitnya memperoleh informasi, melainkan hilangnya ruang hening kognitif untuk mencerna apa yang telah kita konsumsi."
        </div>

        {/* CORE BODY OF ABOUT SECTION */}
        <div className="space-y-8 text-base text-[#a1998f] leading-relaxed font-sans">
          
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#faf9f6] mb-4">Filosofi Dasar Kami</h2>
            <p className="mb-4">
              Kita hidup di masa yang menakjubkan di mana sembilan puluh persen dari seluruh pengetahuan manusia dapat dipanggil secara instan melalui kolom pencarian. Namun, pemahaman dalam batin manusia terasa makin terpecah belah. Kita memiliki jawaban untuk segalanya, namun kita seolah kehilangan ruang konteks untuk apa pun.
            </p>
            <p>
              "The Companion" didirikan dari rasa jenuh yang mendalam terhadap umpan berita instan, cuplikan viral, dan asisten kecerdasan buatan komersil yang sekadar bertingkah seperti mesin ensiklopedia penurut. Kami percaya bahwa pembelajaran sejati baru terjadi ketika Anda melambatkan langkah, membaca secara mendalam, bersenang-senang mengotak-atik ide dasar, dan aktif berdialog secara Socratic.
            </p>
          </div>

          <hr className="border-[#24221f]" />

          {/* SECTION: SOCRATIC DIALOGUE vs MOCK BOT */}
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#faf9f6] mb-4">Kekuatan Seni Bertanya</h2>
            <p className="mb-4">
              Sebagian besar asisten digital dirancang untuk menyelesaikan permintaan Anda secara instan dan langsung menutup pembicaraan. Jika Anda bertanya, mereka akan meringkas isi buku secara kaku lalu menyapa Anda ramah di akhir. Mereka membiasakan siklus kognitif pasif di mana mesin menyelesaikan sembilan puluh persen porsi pemikiran berat Anda.
            </p>
            <p>
              Sebaliknya, **Antarmuka Socratic** memperlakukan percakapan sebagai suatu penjelajahan bersama. Dengan menggabungkan teknologi RAG (Retrieval-Augmented Generation) dan model Gemini, asisten kami menautkan diskusi pada rujukan esai platform, lalu memantulkan kembali pertanyaan reflektif untuk menyelisik kedalaman fondasi berpikir Anda:
            </p>
            
            {/* ILLUSTRATING SOCRATIC CYCLE COMPARED TO STANDARD BOT */}
            <div className="grid md:grid-cols-2 gap-6 mt-6 font-sans">
              <div className="p-5 rounded-xl border border-[#24221f] bg-[#11100e]">
                <span className="text-xs uppercase tracking-widest font-mono text-[#a1998f] font-bold block mb-2">Asisten AI Standar</span>
                <p className="text-xs italic text-[#8c857b] mb-3">"Berikut ringkasan datar 200 kata mengenai teori konstruktivisme Piaget. Apakah ada hal lain yang Anda butuhkan?"</p>
                <span className="text-[0.675rem] text-rose-400 font-semibold block">Hasil: Akuisisi informasi secara pasif belaka</span>
              </div>
              <div className="p-5 rounded-xl border border-amber-500/20 bg-amber-500/5">
                <span className="text-xs uppercase tracking-widest font-mono text-amber-400 font-bold block mb-2">Pendamping Socratic</span>
                <p className="text-xs italic text-[#d1c2b0] mb-3">"Piaget menyatakan bahwa pengetahuan konstruktif mustahil dituang mentah-mentah. Jika demikian, bagaimana Anda merancang perangkat lunak agar pembelajar bermain di dalam gagasan daripada membaca slide?"</p>
                <span className="text-[0.675rem] text-emerald-400 font-semibold block">Hasil: Sintesis kognitif aktif yang mendalam</span>
              </div>
            </div>
          </div>

          <hr className="border-[#24221f]" />

          {/* ARCHITECTURE SUMMARY */}
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#faf9f6] mb-4">Di Balik Layar: RAG & Epistemologi Percakapan</h2>
            <p className="mb-4 font-sans">
              The Companion berjalan pada tumpukan web modern yang dioptimalkan penuh:
            </p>
            <ul className="list-none pl-0 space-y-4 font-sans text-sm text-[#a1998f]">
              <li className="flex gap-3 items-start">
                <Brain className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Gemini:</strong> Mengaktifkan pencocokan kontekstual canggih, memungkinkan diskusi mengalir kilat dengan gaya bahasa intelektual yang hangat.</span>
              </li>
              <li className="flex gap-3 items-start">
                <BookOpen className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <span><strong>Retrieval-Augmented Generation (RAG):</strong> Pencarian semantik paragraf mengikat diskusi pada literatur esai internal kami, mencantumkan kutipan akurat di setiap langkahnya.</span>
              </li>
              <li className="flex gap-3 items-start font-mono text-xs text-[#8c857b]">
                <Terminal className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>Berjalan pada penyimpanan data persisten lokal terstruktur untuk kelancaran eksekusi kognitif harian.</span>
              </li>
            </ul>
          </div>

          <div className="text-center pt-8 font-serif italic text-xs text-[#807970]">
            Diciptakan untuk jiwa-jiwa penasaran yang rindu memupuk pemahaman sejati. © 2026.
          </div>

        </div>
      </div>
    </div>
  );
}
