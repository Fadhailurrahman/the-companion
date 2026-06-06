/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  tags: string[];
  readingTime: number; // in minutes
  createdAt: string;
  updatedAt: string;
}

export interface ArticleChunk {
  id: string;
  articleId: string;
  chunkContent: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  suggestedQuestions?: string[];
  referencedArticles?: { title: string; slug: string }[];
}

export interface Conversation {
  id: string;
  sessionId: string;
  messages: Message[];
  createdAt: string;
}

export interface ProjectStats {
  articlesCount: number;
  conversationsCount: number;
  categories: string[];
}
