/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { PenTool, Plus, Trash2, Edit3, X, Save, Eye, Clock, Loader2, LogOut } from 'lucide-react';
import { Article } from '../types.js';

interface AdminViewProps {
  articles: Article[];
  onRefreshArticles: () => void;
  onNavigate: (path: string) => void;
  onSaveToast: (msg: string) => void;
  adminToken: string;
  onLogout: () => void;
}

const PRESET_COVERS = [
  { name: 'Rak Buku', url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1200' },
  { name: 'Fajar Hangat', url: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?q=80&w=1200' },
  { name: 'Catatan Terbuka', url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=1200' },
  { name: 'Abstrak Modern', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200' },
  { name: 'Meja Kerja', url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=1200' }
];

export default function AdminView({ articles, onRefreshArticles, onNavigate, onSaveToast, adminToken, onLogout }: AdminViewProps) {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);

  // Form Fields State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Philosophy & AI');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState(PRESET_COVERS[0].url);
  const [tagsInput, setTagsInput] = useState('');

  const [savingLoading, setSavingLoading] = useState(false);

  // Load fields when editing changes
  useEffect(() => {
    if (editingArticle) {
      setTitle(editingArticle.title);
      setCategory(editingArticle.category);
      setExcerpt(editingArticle.excerpt);
      setContent(editingArticle.content);
      setCoverImage(editingArticle.coverImage);
      setTagsInput(editingArticle.tags.join(', '));
      setIsEditorOpen(true);
    } else {
      // Clear fields
      setTitle('');
      setCategory('Philosophy & AI');
      setExcerpt('');
      setContent('');
      setCoverImage(PRESET_COVERS[0].url);
      setTagsInput('');
    }
  }, [editingArticle]);

  // Handle Create or Update
  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim() || !category.trim()) {
      onSaveToast('Kesalahan: Judul, kategori, dan isi esai wajib diisi.');
      return;
    }

    setSavingLoading(true);

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const payload = {
      title,
      category,
      excerpt: excerpt || content.substring(0, 150) + '...',
      content,
      coverImage,
      tags
    };

    const url = editingArticle 
      ? `/api/articles/${editingArticle.slug}` 
      : '/api/articles';
    const method = editingArticle ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Terjadi masalah penyimpanan di server.');
      }

      onSaveToast(editingArticle ? 'Esai berhasil diperbarui.' : 'Esai reflektif baru berhasil ditambahkan.');
      setIsEditorOpen(false);
      setEditingArticle(null);
      onRefreshArticles();
    } catch (err: any) {
      console.error(err);
      onSaveToast(`Kesalahan: ${err.message}`);
    } finally {
      setSavingLoading(false);
    }
  };

  // Handle Delete
  const handleDeleteArticle = async (slug: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus esai ini secara permanen? Semua data kognitif dan rujukan silang RAG terkait akan dibersihkan.')) {
      return;
    }

    try {
      const res = await fetch(`/api/articles/${slug}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });

      if (!res.ok) throw new Error('Pemanggilan hapus server API gagal.');

      onSaveToast('Esai berhasil dihapus secara permanen.');
      onRefreshArticles();
    } catch (err) {
      console.error(err);
      onSaveToast('Gagal menghapus esai yang diminta.');
    }
  };

  return (
    <div className="bg-[#0c0b0a] text-[#e5e5e0] min-h-screen py-10 px-6">
      <div className="max-w-5xl mx-auto">
        
        {/* VIEW HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-[#24221f] pb-6 mb-10 gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#f97316] font-semibold block mb-1">
              DASBOR PENULIS (CMS)
            </span>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-[#faf9f6] flex items-center gap-2">
              <PenTool className="w-6 h-6 text-amber-500" />
              <span>Meja Penulis</span>
            </h1>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                setEditingArticle(null);
                setIsEditorOpen(true);
              }}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-[#0c0b0a] rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-98"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Buat Esai Baru</span>
            </button>
            <button
              onClick={onLogout}
              className="px-4 py-2 border border-[#24221f] hover:bg-[#1a1816] text-[#a1998f] hover:text-[#faf9f6] rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all active:scale-98"
              title="Keluar Sesi"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-500" />
              <span>Keluar Sesi</span>
            </button>
          </div>
        </div>

        {/* STATS STRIP */}
        <div className="grid grid-cols-3 gap-6 mb-8 bg-[#11100e] border border-[#24221f] rounded-xl p-4 shadow-sm">
          <div className="text-center">
            <span className="text-xs font-mono text-[#a1998f] block uppercase tracking-wider mb-1">Jumlah Esai</span>
            <span className="font-serif text-2xl font-bold text-[#faf9f6]">{articles.length}</span>
          </div>
          <div className="text-center border-x border-[#24221f]">
            <span className="text-xs font-mono text-[#a1998f] block uppercase tracking-wider mb-1">Kanal Ilmu</span>
            <span className="font-serif text-2xl font-bold text-[#faf9f6]">
              {Array.from(new Set(articles.map(a => a.category))).length} Kategori
            </span>
          </div>
          <div className="text-center flex flex-col items-center justify-center">
            <span className="text-xs font-mono text-[#a1998f] block uppercase tracking-wider mb-1">Status RAG</span>
            <span className="font-serif text-xs px-2.5 py-0.5 mt-1 bg-emerald-950/50 text-emerald-300 border border-emerald-800/30 rounded font-bold uppercase inline-flex items-center gap-1 leading-none shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
              <span>AKTIF</span>
            </span>
          </div>
        </div>

        {/* MAIN CMS TABLE CONTAINER */}
        <div className="bg-[#11100e] border border-[#24221f] rounded-xl overflow-hidden shadow-sm">
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#a1998f]">
              <thead className="bg-[#151412] text-[#faf9f6] font-semibold uppercase tracking-wider font-mono text-[0.675rem] border-b border-[#24221f]">
                <tr>
                  <th className="p-4">Detail Esai</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Kedalaman Baca</th>
                  <th className="p-4 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24221f]">
                {articles.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-sm font-serif italic text-[#8c857b]">
                      Belum ada esai yang ditulis. Silakan pilih "Buat Esai Baru" untuk menyebar gagasan Anda.
                    </td>
                  </tr>
                ) : (
                  articles.map(art => (
                    <tr key={art.id} className="hover:bg-[#1a1816] transition-colors">
                      <td className="p-4 max-w-md">
                        <div className="flex items-start gap-3">
                          <img 
                            src={art.coverImage} 
                            alt={art.title} 
                            className="w-10 h-10 rounded object-cover border border-[#24221f] shrink-0"
                          />
                          <div>
                            <button 
                              onClick={() => onNavigate(`/article/${art.slug}`)}
                              className="font-serif font-bold text-sm text-[#faf9f6] block text-left hover:text-amber-400 cursor-pointer focus:outline-none"
                            >
                              {art.title}
                            </button>
                            <span className="text-[0.675rem] text-[#8c857b] block font-mono">
                              Slug: {art.slug}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono uppercase text-[0.65rem] font-semibold text-amber-500">
                        {art.category}
                      </td>
                      <td className="p-4">
                        <span className="flex items-center gap-1 text-[0.7rem] font-medium text-[#e5e5e0]">
                          <Clock className="w-3.5 h-3.5 text-[#8c857b]" />
                          <span>{art.readingTime} menit baca</span>
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => onNavigate(`/article/${art.slug}`)}
                            className="p-1 px-2 border border-[#24221f] hover:border-[#413c36] hover:bg-[#1f1e1b] rounded text-[0.65rem] font-mono text-[#faf9f6] transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3 text-amber-500" />
                            <span>Preview</span>
                          </button>
                          <button
                            onClick={() => setEditingArticle(art)}
                            className="p-1 px-2 border border-[#24221f] hover:border-amber-500 hover:bg-amber-500/10 rounded text-[0.65rem] font-mono text-amber-400 transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Ubah</span>
                          </button>
                          <button
                            onClick={() => handleDeleteArticle(art.slug)}
                            className="p-1 px-2 border border-[#24221f] hover:border-rose-500 hover:bg-rose-500/10 rounded text-[0.65rem] font-mono text-rose-400 transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* EDITOR DRAWER MODAL OVERLAY */}
        {isEditorOpen && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md">
            <div className="bg-[#11100e] border border-[#24221f] rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              
              {/* Overlay header */}
              <div className="p-4 border-b border-[#24221f] flex justify-between items-center bg-[#151412]">
                <h3 className="font-serif font-bold text-lg text-[#faf9f6]">
                  {editingArticle ? `Ubah Detail Esai` : 'Tulis Esai Reflektif Baru'}
                </h3>
                <button 
                  onClick={() => setIsEditorOpen(false)}
                  className="p-1.5 rounded-full hover:bg-[#201e1b] text-[#a1998f] hover:text-[#faf9f6] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Overlay form contents */}
              <form onSubmit={handleSaveArticle} className="p-6 overflow-y-auto space-y-6 text-xs flex-1 text-[#d1c2b0] scrollbar-thin">
                <div className="grid md:grid-cols-2 gap-6">
                  
                  {/* Left Column Fields */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[0.625rem] font-mono uppercase tracking-wider text-[#a1998f] mb-1">
                        Judul Esai*
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Misal: Cermin Socratic: Dialog Mengenai Batin"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full p-2.5 bg-[#0c0b0a] text-[#faf9f6] border border-[#24221f] rounded-lg focus:outline-none focus:border-amber-500 font-serif text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-[0.625rem] font-mono uppercase tracking-wider text-[#a1998f] mb-1">
                        Klasifikasi Kategori*
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full p-2.5 bg-[#0c0b0a] text-[#faf9f6] border border-[#24221f] rounded-lg focus:outline-none focus:border-amber-500 font-mono text-xs"
                      >
                        <option value="Philosophy & AI">Philosophy & AI</option>
                        <option value="Psychology & Society">Psychology & Society</option>
                        <option value="Education & Learning">Education & Learning</option>
                        <option value="Interaction Design">Interaction Design</option>
                        <option value="Existentialism">Existentialism</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[0.625rem] font-mono uppercase tracking-wider text-[#a1998f] mb-1">
                        Alamat Gambar Sampul (URL)
                      </label>
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/..."
                        value={coverImage}
                        onChange={(e) => setCoverImage(e.target.value)}
                        className="w-full p-2.5 bg-[#0c0b0a] text-[#faf9f6] border border-[#24221f] rounded-lg focus:outline-none focus:border-amber-500 mb-2"
                      />
                      <span className="text-[0.625rem] text-[#8c857b] block font-mono mb-2">Preset Sampul Premium:</span>
                      <div className="flex flex-wrap gap-1">
                        {PRESET_COVERS.map(cover => (
                          <button
                            key={cover.name}
                            type="button"
                            onClick={() => setCoverImage(cover.url)}
                            className={`px-2 py-1 rounded text-[0.625rem] border transition-colors cursor-pointer ${
                              coverImage === cover.url 
                                ? 'bg-amber-500 text-[#0c0b0a] border-amber-500 font-semibold' 
                                : 'bg-[#151412] text-[#a1998f] border-[#24221f] hover:bg-[#201e1b]'
                            }`}
                          >
                            {cover.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[0.625rem] font-mono uppercase tracking-wider text-[#a1998f] mb-1">
                        Kata Kunci / Tag (pisahkan dengan koma)
                      </label>
                      <input
                        type="text"
                        placeholder="Epistemologi, Bermain, Piaget"
                        value={tagsInput}
                        onChange={(e) => setTagsInput(e.target.value)}
                        className="w-full p-2.5 bg-[#0c0b0a] text-[#faf9f6] border border-[#24221f] rounded-lg focus:outline-none focus:border-amber-500 font-mono text-xs"
                      />
                    </div>
                  </div>

                  {/* Right Column Fields */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[0.625rem] font-mono uppercase tracking-wider text-[#a1998f] mb-1">
                        Kutipan Ringkas
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Pengantar singkat, sarat intelektual, memancing rasa penasaran pembaca di halaman daftar..."
                        value={excerpt}
                        onChange={(e) => setExcerpt(e.target.value)}
                        className="w-full p-2.5 bg-[#0c0b0a] text-[#faf9f6] border border-[#24221f] rounded-lg focus:outline-none focus:border-amber-500 font-sans text-xs leading-relaxed"
                      />
                    </div>

                    <div>
                      <label className="block text-[0.625rem] font-mono uppercase tracking-wider text-[#a1998f] mb-1">
                        Isi Naskah Esai (pisahkan paragraf dengan baris kosong)*
                      </label>
                      <textarea
                        rows={12}
                        required
                        placeholder="Tulis draf teks utama tulisan reflektif Anda di sini- rujukan RAG akan secara cerdas memecah isinya secara terstruktur..."
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="w-full p-2.5 bg-[#0c0b0a] text-[#faf9f6] border border-[#24221f] rounded-lg focus:outline-none focus:border-amber-500 font-serif text-xs leading-relaxed scrollbar-thin"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit button controls row */}
                <div className="pt-4 border-t border-[#24221f] flex justify-end gap-3 bg-[#151412] -mx-6 -mb-6 p-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditorOpen(false);
                      setEditingArticle(null);
                    }}
                    className="p-2 px-4 rounded-lg text-[#a1998f] hover:text-[#faf9f6] hover:bg-[#201e1b] font-semibold transition-colors cursor-pointer text-xs"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingLoading}
                    className="p-2 px-5 bg-amber-500 hover:bg-amber-600 text-[#0c0b0a] rounded-lg flex items-center gap-1.5 font-bold hover:scale-[1.01] active:scale-99 transition-all cursor-pointer text-xs disabled:bg-stone-800 disabled:text-stone-600"
                  >
                    {savingLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Menerbitkan Draf...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Terbitkan Esai</span>
                      </>
                    )}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
