/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(process.cwd(), 'data', 'db.json');

// Interface definition helper
interface DB {
  articles: any[];
  conversations: any[];
}

// Active session tokens store for secure owner login
const activeSessions = new Set<string>();

// Get administrative secret
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || process.env.ADMIN_SECRET || 'admin123';

// Read database
function readDB(): DB {
  try {
    if (!fs.existsSync(dbPath)) {
      return { articles: [], conversations: [] };
    }
    const raw = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading local data file, resetting database:', err);
    return { articles: [], conversations: [] };
  }
}

// Write database
function writeDB(data: DB) {
  try {
    const parentDir = path.dirname(dbPath);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing local data file:', err);
  }
}

// Lazy Gemini Initialization (Graceful offline/no-key fallback)
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === '') {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Simple text chunking matching algorithms for immediate search ranking (BM25 approximate)
function findRelevantArticles(message: string, articles: any[], limit = 3) {
  const words = message.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 2);
  if (words.length === 0) return [];

  const scored = articles.map(art => {
    let score = 0;
    const body = `${art.title} ${art.category} ${art.content} ${art.tags.join(' ')}`.toLowerCase();
    
    // Check main title matches (worth more)
    const titleMatchWords = art.title.toLowerCase().split(/\s+/);
    words.forEach(word => {
      const occurrences = (body.split(word).length - 1);
      score += occurrences;
      if (titleMatchWords.includes(word)) {
        score += 10; // heavy weight on title match
      }
    });

    return { article: art, score };
  });

  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.article);
}

// Chunking article onto smaller logical paragraph chunks for prompt context feeding
function extractArticleChunks(articles: any[]) {
  const chunks: { articleId: string; chunkContent: string; title: string }[] = [];
  articles.forEach(art => {
    const paragraphs = art.content.split('\n\n').filter((p: string) => p.trim().length > 30);
    paragraphs.forEach((para: string) => {
      chunks.push({
        articleId: art.id,
        title: art.title,
        chunkContent: para.trim()
      });
    });
  });
  return chunks;
}

// Search chunks directly for narrow context matching
function searchChunks(message: string, chunks: any[], limit = 4) {
  const words = message.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 2);
  if (words.length === 0) return [];

  const scored = chunks.map(chunk => {
    let score = 0;
    const contentLower = chunk.chunkContent.toLowerCase();
    words.forEach(word => {
      if (contentLower.includes(word)) {
        score += 1;
        // Exact word match bonus
        const reg = new RegExp(`\\b${word}\\b`, 'g');
        const count = (contentLower.match(reg) || []).length;
        score += count * 0.5;
      }
    });
    return { chunk, score };
  });

  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.chunk);
}

// Authentication helper to check status and verify signed tokens
function verifyToken(token: string): boolean {
  if (!token) return false;
  if (activeSessions.has(token)) {
    return true;
  }
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const parts = decoded.split(':');
    if (parts.length >= 2) {
      const expiry = parseInt(parts[parts.length - 1], 10);
      const password = parts.slice(0, parts.length - 1).join(':');
      if (password === ADMIN_PASSWORD && expiry > Date.now()) {
        // Cache it back as valid active session
        activeSessions.add(token);
        return true;
      }
    }
  } catch (e) {
    // Ignore invalid base64 decodes
  }
  return false;
}

// Authentication check middleware for admin edits and data write actions
function requireAdminToken(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Akses ditolak. Silakan login sebagai pemilik platform.' });
  }

  const token = authHeader.split(' ')[1];
  if (!verifyToken(token)) {
    return res.status(403).json({ error: 'Sesi kedaluwarsa atau tidak valid. Silakan login kembali.' });
  }

  next();
}

// Express initialization
async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // 0. API Admin Login & Session checking
  app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ error: 'Kata sandi harus diisi.' });
    }

    if (password === ADMIN_PASSWORD) {
      const expiry = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days valid duration
      const generatedToken = Buffer.from(`${ADMIN_PASSWORD}:${expiry}`).toString('base64');
      activeSessions.add(generatedToken);
      return res.json({ success: true, token: generatedToken });
    }

    return res.status(401).json({ error: 'Kata sandi salah. Silakan coba kembali dengan kata sandi yang benar.' });
  });

  app.get('/api/admin/check-session', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.json({ isValid: false });
    }
    const token = authHeader.split(' ')[1];
    if (verifyToken(token)) {
      return res.json({ isValid: true });
    }
    return res.json({ isValid: false });
  });

  app.post('/api/admin/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      activeSessions.delete(token);
    }
    res.json({ success: true });
  });

  // 1. API: Get Articles list with search, category filters
  app.get('/api/articles', (req, res) => {
    const db = readDB();
    const { category, search } = req.query;
    let results = [...db.articles];

    if (category && typeof category === 'string' && category !== 'Semua') {
      results = results.filter(a => a.category.toLowerCase() === category.toLowerCase());
    }

    if (search && typeof search === 'string') {
      const query = search.toLowerCase();
      results = results.filter(a => 
        a.title.toLowerCase().includes(query) || 
        a.excerpt.toLowerCase().includes(query) || 
        a.content.toLowerCase().includes(query) ||
        a.tags.some((t: string) => t.toLowerCase().includes(query))
      );
    }

    // Sort by chronological reverse order
    results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(results);
  });

  // 2. API: Get Single Article detailed
  app.get('/api/articles/:slug', (req, res) => {
    const db = readDB();
    const article = db.articles.find(a => a.slug === req.params.slug);
    if (!article) {
      return res.status(404).json({ error: 'Tulisan tidak ditemukan.' });
    }

    // Retrieve related articles in the same category (excluding the active one)
    const related = db.articles
      .filter(a => a.id !== article.id && (a.category === article.category || a.tags.some((t: string) => article.tags.includes(t))))
      .slice(0, 3);

    res.json({ article, related });
  });

  // 3. API: Create Article (CMS) - PROTECTED
  app.post('/api/articles', requireAdminToken, (req, res) => {
    const db = readDB();
    const { title, excerpt, content, category, tags, coverImage } = req.body;

    if (!title || !content || !category) {
      return res.status(400).json({ error: 'Judul, Konten, dan Kategori wajib diisi.' });
    }

    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    // Check conflict
    if (db.articles.some(a => a.slug === slug)) {
      return res.status(400).json({ error: 'Tulisan dengan judul atau slug serupa sudah terbit.' });
    }

    const readingTime = Math.max(1, Math.round(content.split(/\s+/).length / 150)); // Estimate Indonesian standard reading velocity

    const newArticle = {
      id: 'art_' + Date.now(),
      title,
      slug,
      excerpt: excerpt || content.substring(0, 150) + '...',
      content,
      category,
      tags: tags || [],
      coverImage: coverImage || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200',
      readingTime,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.articles.push(newArticle);
    writeDB(db);
    res.status(201).json(newArticle);
  });

  // 4. API: Edit Article (CMS) - PROTECTED
  app.put('/api/articles/:slug', requireAdminToken, (req, res) => {
    const db = readDB();
    const artIndex = db.articles.findIndex(a => a.slug === req.params.slug);
    if (artIndex === -1) {
      return res.status(404).json({ error: 'Tulisan tidak ditemukan untuk diedit.' });
    }

    const { title, excerpt, content, category, tags, coverImage } = req.body;
    const oldArticle = db.articles[artIndex];

    const readingTime = content 
      ? Math.max(1, Math.round(content.split(/\s+/).length / 150))
      : oldArticle.readingTime;

    const updatedArticle = {
      ...oldArticle,
      title: title || oldArticle.title,
      excerpt: excerpt !== undefined ? excerpt : oldArticle.excerpt,
      content: content || oldArticle.content,
      category: category || oldArticle.category,
      tags: tags || oldArticle.tags,
      coverImage: coverImage || oldArticle.coverImage,
      readingTime,
      updatedAt: new Date().toISOString()
    };

    // If title changed, update slug
    if (title && title !== oldArticle.title) {
      const newSlug = title
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      
      // Make sure it doesn't collide with existing keys
      if (db.articles.some(a => a.slug === newSlug && a.id !== oldArticle.id)) {
        return res.status(400).json({ error: 'Judul menghasilkan slug yang konflik dengan esai lain.' });
      }
      updatedArticle.slug = newSlug;
    }

    db.articles[artIndex] = updatedArticle;
    writeDB(db);
    res.json(updatedArticle);
  });

  // 5. API: Delete Article (CMS) - PROTECTED
  app.delete('/api/articles/:slug', requireAdminToken, (req, res) => {
    const db = readDB();
    const initialCount = db.articles.length;
    db.articles = db.articles.filter(a => a.slug !== req.params.slug);
    
    if (db.articles.length === initialCount) {
      return res.status(404).json({ error: 'Tulisan tidak ditemukan.' });
    }

    writeDB(db);
    res.json({ success: true, message: 'Tulisan berhasil dihapus permanen.' });
  });

  // 6. API: Get project stats and list of categories
  app.get('/api/stats', (req, res) => {
    const db = readDB();
    const categories = Array.from(new Set(db.articles.map(a => a.category)));
    res.json({
      articlesCount: db.articles.length,
      conversationsCount: db.conversations?.length || 0,
      categories
    });
  });

  // 7. API: Reflective Conversation RAG Flow - INDONESIAN PROMPTS
  app.post('/api/chat', async (req, res) => {
    const db = readDB();
    const { message, articleSlug, conversationId } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Isi pertanyaan tidak boleh kosong.' });
    }

    // Identify/Create active conversation tracking
    let conversation = db.conversations.find(c => c.id === conversationId);
    if (!conversation) {
      conversation = {
        id: conversationId || 'conv_' + Date.now(),
        sessionId: 'user_session',
        messages: [],
        createdAt: new Date().toISOString()
      };
      db.conversations.push(conversation);
    }

    // Perform RAG Context Retrieval
    const allChunks = extractArticleChunks(db.articles);
    
    let retrievedChunks = [];
    let focusedArticle = null;

    if (articleSlug) {
      focusedArticle = db.articles.find(a => a.slug === articleSlug);
      if (focusedArticle) {
        const articleSpecificChunks = allChunks.filter(c => c.articleId === focusedArticle.id);
        retrievedChunks = searchChunks(message, articleSpecificChunks, 3);
        if (retrievedChunks.length === 0 && articleSpecificChunks.length > 0) {
          retrievedChunks = articleSpecificChunks.slice(0, 3);
        }
      }
    } else {
      retrievedChunks = searchChunks(message, allChunks, 4);
    }

    if (retrievedChunks.length === 0) {
      const topArticles = findRelevantArticles(message, db.articles, 2);
      topArticles.forEach(art => {
        const artChunks = allChunks.filter(c => c.articleId === art.id).slice(0, 2);
        retrievedChunks.push(...artChunks);
      });
    }

    const citedSourcesSet = new Map<string, { title: string; slug: string }>();
    retrievedChunks.forEach(chunk => {
      const art = db.articles.find(a => a.id === chunk.articleId);
      if (art) {
        citedSourcesSet.set(art.id, { title: art.title, slug: art.slug });
      }
    });
    const referencedArticles = Array.from(citedSourcesSet.values());

    // System instruction in Bahasa Indonesia per specifications
    const systemPrompt = `Anda adalah "Teman Berpikir" (Teman Diskusi AI) yang sangat bijaksana, hangat, intelektual, dan reflektif. Peran Anda adalah sebagai katalis rasa ingin tahu yang mendalam bagi pembaca esai, bukan layanan pelanggan biasa, asisten komersil yang hiperaktif, atau sekadar mesin rangkuman yang kaku.

PEDOMAN UTAMA PERILAKU YANG HARUS DIIKUTI:
1. Rekan Refleksi Aktif: Berdiskusilah secara santai namun elegan. Jangan berikan monolog panajang yang membosankan. Tulis respons dalam 2-3 paragraf pendek yang bersih, lapang, dan mudah dibaca, untuk mendorong mengalirnya diskusi intelektual yang hangat.
2. Perspektif Socratic: Berikan tanggapan yang menghargai bias pengguna, lalu ajukan TANTANGAN atau pertanyakan kembali asumsi mereka secara halus namun menembus pikiran. Ajukan persis SATU pertanyaan filosofis di akhir tanggapan yang mengajak mereka melihat sudut pandang sebaliknya (misalnya dinamika kecepatan vs kedalaman, kebebasan bermain vs ketertiban).
3. Berakar pada Rag context: Manfaatkan esai atau tulisan yang dilekatkan di konteks. Gunakan istilah-istilah di sana, seperti fusi cakrawala, ekonomi perhatian, ruang dialogis, epistemologi bermain, atau tempat perlindungan visual. Jaga agar tanggapan Anda selaras sepenuhnya dengan literatur orisinal ini.
4. Gaya Bahasa Tenang & Indah: Gunakan Bahasa Indonesia yang murni, terpelajar, objektif, dan estetis. Hindari penggunaan tanda seru yang berlebihan, emoji yang terlalu banyak (maksimal satu saja, misalnya ✨ atau 🍃 untuk memberi sentuhan damai), dan jangan gunakan sapaan terlalu kaku seperti "Tentu, saya siap membantu!". Berbicaralah seperti seorang dekan, mentor, atau teman karib yang cerdas.

INSTRUKSI FORMAT KELUARAN JSON YANG SANGAT KETAT:
Anda wajib membalas dalam format JSON utuh tanpa tag luaran Markdown selain JSON murni, berisi kunci:
- "reply": Respons dialogis reflektif Anda dalam format Markdown Bahasa Indonesia yang diakhiri oleh satu pertanyaan terbuka yang tajam.
- "suggestedQuestions": Sebuah array berisi persis 2-3 pertanyaan lanjutan pendek, provokatif, dan sangat merangsang rasa penasaran dalam Bahasa Indonesia (misal: "Bagaimana jika kesenyapan justru menumbuhkan kreativitas?", "Di mana kita menarik batas antara bermain dan belajar?").
- "referencedArticleTitles": Array berisi judul esai platform yang Anda kutip secara relevan dalam dialog.

BAGIAN REFERENSI INTELEKTUAL YANG TERSEDIA:
${retrievedChunks.map((c, idx) => `[SUMBER #${idx + 1}: ${c.title}]\n${c.chunkContent}`).join('\n\n')}
`;

    const userMessagePair = {
      id: 'msg_u_' + Date.now(),
      role: 'user',
      content: message,
      createdAt: new Date().toISOString()
    };
    conversation.messages.push(userMessagePair);

    // Call Gemini API
    const ai = getGeminiClient();

    if (ai) {
      try {
        const geminiMessages = conversation.messages.slice(-6).map((msg: any) => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        }));

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: [
            { role: 'user', parts: [{ text: `System Guide:\n${systemPrompt}` }] },
            ...geminiMessages
          ],
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: { type: Type.STRING, description: 'Balasan dialog reflektif dalam Bahasa Indonesia murni.' },
                suggestedQuestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Persis 2-3 pilihan pertanyaan lanjutan yang provokatif dan pendek.'
                },
                referencedArticleTitles: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Judul esai platform yang Anda rujuk.'
                }
              },
              required: ['reply', 'suggestedQuestions', 'referencedArticleTitles']
            }
          }
        });

        const rawText = response.text || '{}';
        let parsedResult;
        try {
          parsedResult = JSON.parse(rawText.trim());
        } catch (je) {
          console.error("Gagal melakukan parse respons JSON:", rawText);
          parsedResult = {
            reply: rawText,
            suggestedQuestions: [
              "Bagaimana kita bertransisi dari sekadar mengumpulkan info ke memahami gagasan mendalam?",
              "Apa peran keheningan yang terkurasi dalam komunikasi modern?"
            ],
            referencedArticleTitles: referencedArticles.map(r => r.title)
          };
        }

        const assistantMessage = {
          id: 'msg_a_' + Date.now(),
          role: 'assistant',
          content: parsedResult.reply,
          createdAt: new Date().toISOString(),
          suggestedQuestions: parsedResult.suggestedQuestions,
          referencedArticles: referencedArticles.filter(art => 
            parsedResult.referencedArticleTitles?.includes(art.title) || referencedArticles.length <= 1
          )
        };

        conversation.messages.push(assistantMessage);
        writeDB(db);

        return res.json({
          conversationId: conversation.id,
          message: assistantMessage
        });

      } catch (geminiError: any) {
        console.error('Gemini API execution error:', geminiError);
      }
    }

    // AUTHENTIC FAIL-SAFE INDONESIAN DIALOGUE SYSTEM (OFFLINE HANDLER)
    let fallbackText = '';
    let qs: string[] = [];

    const normalizedMsg = message.toLowerCase();
    
    if (focusedArticle) {
      fallbackText = `Saat ini kita sedang menelaah esai berharga kita: *"${focusedArticle.title}"*. \n\nTulisan ini mengangkat renungan mendalam tentang ranah ${focusedArticle.category.toLowerCase()}. Menarik bagaimana Anda berefleksi terhadap hal ini; esai ini menyadarkan kita bahwa di tengah lautan banjir informasi instan, kebenaran sejati baru bermekaran saat kita bergerak lambat. Ketika penulis mengemukakan bahwa "${focusedArticle.excerpt.slice(0, 100)}...", ia menuntut kita untuk mencerna, bukan sekadar menelan.\n\nBagaimana ketegangan antara penyerapan informasi yang serba cepat ini memengaruhi kejernihan berpikir Anda sehari-hari?`;
      qs = [
        "Bagaimana cara mempertahankan ruang refleksi di tengah media sosial yang bising?",
        "Apa harga kognitif yang harus kita bayar akibat tuntutan serba cepat ini?"
      ];
    } else if (normalizedMsg.includes('socratic') || normalizedMsg.includes('tanya') || normalizedMsg.includes('ai') || normalizedMsg.includes('teknologi')) {
      fallbackText = `Pertanyaan Anda menyentuh langsung aspek esensial dari **Antarmuka Socratic**. Teknologi percakapan idealnya bukan menjadi peramal digital yang menumpulkan otot berpikir kita dengan jawaban instan, melainkan menjadi rekan dialog yang membakar semangat menyelidik.\n\nJika segalanya dipermudah, bukankah rasa penasaran kita justru berisiko mengalami kemunduran? Menurut Anda, apakah AI sebaiknya selalu membenarkan pandangan kita, atau justru bertugas menjadi penantang gagasan yang konstruktif?`;
      qs = [
        "Bagaimana mendesain teknologi yang menghormati ritme alami pikiran manusia?",
        "Apakah kebenaran sejati dapat lahir dari sebuah algoritma?"
      ];
    } else if (normalizedMsg.includes('kesederhanaan') || normalizedMsg.includes('sunyi') || normalizedMsg.includes('perhatian') || normalizedMsg.includes('fokus')) {
      fallbackText = `Gagasan tentang kesederhanaan dan keheningan di era modern adalah bentuk resistensi intelektual yang radikal. Ekonomi perhatian dirancang untuk mengeksploitasi fokus kita, mengubah perhatian kita menjadi komoditas iklan.\n\nMembuat sebuah 'tempat perlindungan perhatian' berarti bersedia mengambil jeda. Mengapa kita sering merasa cemas saat berada di dalam keheningan digital, dan bagaimana kita melatih kembali kemampuan membaca mendalam?`;
      qs = [
        "Mungkinkan desain minimalis memicu pemikiran yang lebih kritis?",
        "Bagaimana keheningan mendukung fusi cakrawala pemikiran kita?"
      ];
    } else {
      fallbackText = `Selamat datang di ruang dialog kita. Refleksi Anda membuka jalur penyelidikan intelektual yang sangat memikat. Di dalam platform "The Companion", kita berupaya mengintegrasikan kembali filsafat ke dalam interaksi digital sehari-hari.\n\nUntuk menyalakan bara diskusi, mari kita telaah esai mengenai metode Socratic, ekonomi perhatian, atau bermain bebas di platform ini.\n\nGagasan spesifik apa dari esai kami yang memicu rasa ingin tahu terdalam Anda hari ini? Mari kita pelajari pelan-pelan bersama.`;
      qs = [
        "Jelajahi hubungan antara kegembiraan bermain dan pendidikan sejati.",
        "Mengapa kecepatan sering kali menjadi musuh kedalaman pemahaman?"
      ];
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
      fallbackText += `\n\n*(Catatan: Berjalan dalam Mode Dialog Offline. Tambahkan kunci API Gemini sah di Pengaturan untuk mengaktifkan kecerdasan penuh model generatif waktu nyata).*`;
    }

    const assistantMessage = {
      id: 'msg_a_' + Date.now(),
      role: 'assistant',
      content: fallbackText,
      createdAt: new Date().toISOString(),
      suggestedQuestions: qs,
      referencedArticles: referencedArticles.length > 0 ? referencedArticles : [{ title: db.articles[0].title, slug: db.articles[0].slug }]
    };

    conversation.messages.push(assistantMessage);
    writeDB(db);

    res.json({
      conversationId: conversation.id,
      message: assistantMessage
    });
  });

  // Serve static files in production / Vite in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Companion Server listening on port ${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Fatal server boot failure:', err);
});
