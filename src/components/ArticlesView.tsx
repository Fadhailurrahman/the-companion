/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Search, BookOpen, Clock, Tag } from 'lucide-react';
import { Article } from '../types.js';

interface ArticlesViewProps {
  articles: Article[];
  onNavigate: (path: string) => void;
}

export default function ArticlesView({ articles, onNavigate }: ArticlesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Extract unique categories and tags
  const categories = useMemo(() => {
    const list = new Set(articles.map(a => a.category));
    return ['Semua', ...Array.from(list)];
  }, [articles]);

  const allTags = useMemo(() => {
    const list = new Set<string>();
    articles.forEach(a => a.tags.forEach(t => list.add(t)));
    return Array.from(list);
  }, [articles]);

  const filteredArticles = useMemo(() => {
    return articles.filter(art => {
      const matchesSearch = 
        art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        art.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        art.content.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = 
        selectedCategory === 'Semua' || 
        art.category.toLowerCase() === selectedCategory.toLowerCase();

      const matchesTag = 
        !selectedTag || 
        art.tags.includes(selectedTag);

      return matchesSearch && matchesCategory && matchesTag;
    });
  }, [articles, searchQuery, selectedCategory, selectedTag]);

  return (
    <div className="bg-[#0c0b0a] text-[#e5e5e0] min-h-screen py-12 px-6">
      <div className="max-w-5xl mx-auto">
        
        {/* PAGE HEADER */}
        <div className="text-center md:text-left mb-12 border-b border-[#24221f] pb-8">
          <span className="font-mono text-xs uppercase tracking-widest text-[#a1998f] font-semibold block mb-2">
            PERPUSTAKAAN ESAI
          </span>
          <h1 className="font-serif text-3xl md:text-5xl font-bold tracking-tight text-[#faf9f6] mb-4">
            Antologi Refleksi Sunyi
          </h1>
          <p className="text-[#a1998f] max-w-xl text-sm leading-relaxed">
            Tenangkan ketegangan Anda. Sediakan secangkir teh hangat, pilih salah satu esai yang membakar rasa penasaran Anda, lalu masuklah ke dalam dialog reflektif untuk menyemai pemahaman baru.
          </p>
        </div>

        {/* CONTROLS (SEARCH & CATEGORY BAR) */}
        <div className="grid md:grid-cols-4 gap-8 items-start mb-12">
          
          {/* LEFT: FILTERS COLUMN */}
          <div className="space-y-6 md:col-span-1 border-b md:border-b-0 md:border-r border-[#24221f] pb-6 md:pb-0 pr-0 md:pr-6">
            
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Cari gagasan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs bg-[#11100e] text-[#faf9f6] border border-[#24221f] rounded-lg focus:outline-none focus:border-amber-500 transition-all font-sans"
              />
              <Search className="absolute left-3 top-3 w-4 h-4 text-[#8c857b]" />
            </div>

            {/* Categories list */}
            <div>
              <span className="font-mono text-[0.675rem] font-bold uppercase text-[#a1998f] block mb-3 tracking-wider">
                Kategori
              </span>
              <div className="flex flex-wrap md:flex-col gap-1 sm:gap-1.5">
                {categories.map(cat => {
                  const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setSelectedTag(null); // clear tag when switching category
                      }}
                      className={`text-left text-xs px-3 py-2 rounded-lg transition-colors cursor-pointer w-auto md:w-full font-medium ${
                        isActive 
                          ? 'bg-amber-500 text-[#0c0b0a] font-bold' 
                          : 'text-[#a1998f] hover:text-[#faf9f6] hover:bg-[#1a1816]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tags cloud */}
            <div className="hidden md:block">
              <span className="font-mono text-[0.675rem] font-bold uppercase text-[#a1998f] block mb-3 tracking-wider">
                Telusuri Tag
              </span>
              <div className="flex flex-wrap gap-1.5">
                {allTags.map(tag => {
                  const isActive = selectedTag === tag;
                  return (
                    <button
                      key={tag}
                      onClick={() => setSelectedTag(isActive ? null : tag)}
                      className={`text-[0.7rem] px-2.5 py-1 rounded-lg border transition-all cursor-pointer flex items-center gap-1 font-mono ${
                        isActive 
                          ? 'bg-amber-500 text-[#0c0b0a] border-amber-500 font-bold' 
                          : 'bg-[#11100e] text-[#a1998f] border-[#24221f] hover:border-amber-500/50'
                      }`}
                    >
                      <Tag className="w-2.5 h-2.5" />
                      <span>{tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: ESSAYS GRID */}
          <div className="md:col-span-3">
            {selectedTag && (
              <div className="flex items-center justify-between bg-[#11100e] border border-[#24221f] px-4 py-2.5 rounded-lg mb-6 text-xs font-medium text-amber-500 font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="text-[#a1998f]">Penyaringan aktif:</span>
                  <strong>#{selectedTag}</strong>
                </span>
                <button 
                  onClick={() => setSelectedTag(null)}
                  className="hover:underline text-[#a1998f] cursor-pointer"
                >
                  [ Bersihkan Penyaringan ]
                </button>
              </div>
            )}

            {filteredArticles.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-[#24221f] rounded-2xl bg-[#11100e]">
                <BookOpen className="w-10 h-10 text-[#8c857b] mx-auto mb-4 animate-pulse" />
                <h3 className="font-serif text-lg font-bold mb-1 text-[#faf9f6]">Esai Tidak Ditemukan</h3>
                <p className="text-xs text-[#a1998f] max-w-xs mx-auto mb-6">
                  Kami tidak mendeteksi tulisan yang sesuai dengan parameter pencarian Anda. Silakan coba kata kunci lain.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('Semua');
                    setSelectedTag(null);
                  }}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-[#0c0b0a] rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Reset Ulang Penyaring
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                {filteredArticles.map((art) => (
                  <article 
                    key={art.id}
                    onClick={() => onNavigate(`/article/${art.slug}`)}
                    className="group cursor-pointer grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#11100e] border border-[#24221f] rounded-xl overflow-hidden p-6 hover:border-[#3a352f] hover:shadow-xl transition-all duration-300"
                  >
                    {/* Excerpt/Text left side */}
                    <div className="md:col-span-2 flex flex-col justify-between">
                      <div>
                        {/* Categorization & Metadata info */}
                        <div className="flex items-center gap-2 mb-3 text-xs text-[#8c857b] font-mono">
                          <span className="font-bold text-amber-500 uppercase tracking-wider">{art.category}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{art.readingTime} menit baca</span>
                          </span>
                        </div>

                        <h3 className="font-serif text-xl font-bold tracking-tight text-[#faf9f6] mb-3 leading-snug group-hover:text-amber-400 transition-colors">
                          {art.title}
                        </h3>

                        <p className="text-[#a1998f] text-sm leading-relaxed font-sans line-clamp-3 mb-4">
                          {art.excerpt}
                        </p>
                      </div>

                      {/* Display individualTags inline */}
                      <div className="flex flex-wrap gap-1 mt-auto">
                        {art.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="text-[0.675rem] font-mono px-2 py-0.5 rounded bg-[#1c1917] border border-[#24221f] text-amber-500">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Image Thumbnail right side */}
                    <div className="md:col-span-1 h-44 md:h-full min-h-[140px] overflow-hidden rounded-lg relative border border-[#24221f] shrink-0">
                      <img 
                        src={art.coverImage} 
                        alt={art.title} 
                        className="w-full h-full object-cover grayscale-[15%] group-hover:grayscale-0 group-hover:scale-102 transition-all duration-500"
                        loading="lazy"
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
