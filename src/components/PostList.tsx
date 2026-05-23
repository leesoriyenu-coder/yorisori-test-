'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

// Supabase posts 테이블의 데이터 타입 정의
interface Post {
  id: number;
  title: string;
  category: string;
  categoryName?: string;
  summary: string;
  content: string;
  isPremium: boolean;
  author: string;
  date: string;
  image?: string;
}

export default function PostList() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPosts() {
      try {
        setLoading(true);
        setError(null);

        // Supabase 'posts' 테이블로부터 데이터 가져오기
        const { data, error: fetchError } = await supabase
          .from('posts')
          .select('*')
          .order('date', { ascending: false }); // 최신 날짜순 정렬

        if (fetchError) {
          throw fetchError;
        }

        setPosts(data || []);
      } catch (err: any) {
        console.error('글 목록을 불러오는 중 에러가 발생했습니다:', err);
        setError(err.message || '데이터를 불러오는 데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, []);

  // 1. 로딩 상태 뷰 (스피너 및 스켈레톤 스타일)
  if (loading) {
    return (
      <div className="yori-post-list-container loading">
        <div className="spinner-container">
          <div className="classic-spinner"></div>
          <p className="loading-text">정갈한 매거진 글을 불러오는 중입니다...</p>
        </div>
        <style>{`
          .yori-post-list-container.loading {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 300px;
          }
          .spinner-container {
            text-align: center;
          }
          .classic-spinner {
            width: 40px;
            height: 40px;
            margin: 0 auto 1rem;
            border: 3px solid rgba(197, 168, 128, 0.2);
            border-top: 3px solid #c5a880;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          .loading-text {
            color: #888888;
            font-family: 'Noto Serif KR', serif;
            font-size: 0.95rem;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // 2. 에러 상태 뷰
  if (error) {
    return (
      <div className="yori-post-list-container error">
        <div className="error-box">
          <span className="error-icon">⚠️</span>
          <p className="error-message">데이터를 불러오는 중 오류가 발생했습니다.</p>
          <span className="error-detail">{error}</span>
        </div>
        <style>{`
          .yori-post-list-container.error {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 300px;
            padding: 2rem;
          }
          .error-box {
            text-align: center;
            padding: 2.5rem;
            background: #fffcf8;
            border: 1px solid #ebdcb7;
            border-radius: 12px;
            max-width: 450px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
          }
          .error-icon {
            font-size: 2.5rem;
            display: block;
            margin-bottom: 1rem;
          }
          .error-message {
            font-family: 'Noto Serif KR', serif;
            font-size: 1.2rem;
            color: #1a1a1a;
            margin-bottom: 0.5rem;
            font-weight: 600;
          }
          .error-detail {
            font-size: 0.85rem;
            color: #a64b2a;
            background: rgba(166, 75, 42, 0.05);
            padding: 0.4rem 0.8rem;
            border-radius: 6px;
            display: inline-block;
          }
        `}</style>
      </div>
    );
  }

  // 3. 작성된 글이 없을 때 뷰 (요청하신 필수 조건 반영)
  if (posts.length === 0) {
    return (
      <div className="yori-post-list-container empty">
        <div className="empty-box">
          <span className="empty-icon">🍃</span>
          <h4 className="empty-title">작성된 글이 없습니다.</h4>
          <p className="empty-subtitle">요리소리의 깊고 정갈한 소식을 준비 중입니다. 잠시만 기다려 주세요.</p>
        </div>
        <style>{`
          .yori-post-list-container.empty {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 350px;
            padding: 2rem;
          }
          .empty-box {
            text-align: center;
            padding: 3rem;
            border: 1px dashed #c5a880;
            background: #fcfaf5;
            border-radius: 16px;
            max-width: 500px;
            width: 100%;
          }
          .empty-icon {
            font-size: 3rem;
            display: block;
            margin-bottom: 1.2rem;
            opacity: 0.85;
          }
          .empty-title {
            font-family: 'Noto Serif KR', serif;
            font-size: 1.35rem;
            color: #1a1a1a;
            margin-bottom: 0.6rem;
            font-weight: 700;
          }
          .empty-subtitle {
            font-size: 0.9rem;
            color: #888888;
            line-height: 1.5;
          }
        `}</style>
      </div>
    );
  }

  // 4. 정상적인 포스트 목록 뷰 (요리소리 프리미엄 테마)
  return (
    <div className="yori-post-list-container">
      <div className="post-grid">
        {posts.map((post) => (
          <article key={post.id} className={`post-card ${post.isPremium ? 'premium-tag' : ''}`}>
            {post.image && (
              <div className="post-img-wrap">
                <img src={post.image} alt={post.title} className="post-card-img" />
                {post.isPremium && (
                  <span className="premium-badge-icon">🔑 Premium</span>
                )}
              </div>
            )}
            <div className="post-card-body">
              <div className="post-card-meta">
                <span className="post-category-tag">{post.categoryName || post.category}</span>
                <span className="meta-dot">•</span>
                <span className="post-date-tag">{post.date}</span>
              </div>
              <h3 className="post-card-title">{post.title}</h3>
              <p className="post-card-summary">{post.summary}</p>
              <div className="post-card-footer">
                <span className="post-author-name">By {post.author}</span>
                <button className="btn-read-post">
                  더 읽어보기
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="arrow-icon">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <style>{`
        .yori-post-list-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 1rem;
        }
        .post-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 2.5rem;
        }
        .post-card {
          background: #ffffff;
          border: 1px solid #ebdcb7;
          border-radius: 16px;
          overflow: hidden;
          transition: all 0.35s cubic-bezier(0.25, 0.8, 0.25, 1);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.02);
          display: flex;
          flex-direction: column;
        }
        .post-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 30px rgba(197, 168, 128, 0.15);
          border-color: #c5a880;
        }
        .post-card.premium-tag {
          border: 1.5px solid #c5a880;
        }
        .post-img-wrap {
          position: relative;
          width: 100%;
          height: 220px;
          overflow: hidden;
          background: #f1ede2;
        }
        .post-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s ease;
        }
        .post-card:hover .post-card-img {
          transform: scale(1.05);
        }
        .premium-badge-icon {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: rgba(26, 26, 26, 0.85);
          backdrop-filter: blur(4px);
          color: #c5a880;
          font-family: 'Noto Serif KR', serif;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.4rem 0.8rem;
          border-radius: 20px;
          border: 1px solid #c5a880;
        }
        .post-card-body {
          padding: 1.8rem;
          display: flex;
          flex-direction: column;
          flex-grow: 1;
        }
        .post-card-meta {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          color: #888888;
          margin-bottom: 0.8rem;
        }
        .post-category-tag {
          color: #c5a880;
          font-weight: 600;
          letter-spacing: -0.3px;
        }
        .meta-dot {
          opacity: 0.5;
        }
        .post-card-title {
          font-family: 'Noto Serif KR', serif;
          font-size: 1.25rem;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 0.8rem;
          line-height: 1.45;
          height: 2.9rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .post-card-summary {
          font-size: 0.9rem;
          color: #666666;
          line-height: 1.6;
          margin-bottom: 1.8rem;
          height: 4.3rem;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .post-card-footer {
          margin-top: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 1.2rem;
          border-top: 1px solid #f1ede2;
        }
        .post-author-name {
          font-size: 0.85rem;
          color: #555555;
          font-weight: 500;
        }
        .btn-read-post {
          background: none;
          border: none;
          color: #1a1a1a;
          font-family: 'Noto Serif KR', serif;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0;
          transition: color 0.25s ease;
        }
        .btn-read-post:hover {
          color: #c5a880;
        }
        .arrow-icon {
          transition: transform 0.25s ease;
        }
        .btn-read-post:hover .arrow-icon {
          transform: translateX(4px);
        }
      `}</style>
    </div>
  );
}
