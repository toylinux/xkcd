'use client';

import { useState, useEffect, useRef } from 'react';
import { ComicWithLikes } from './model/xkcd';

interface ComicResponse {
  data: ComicWithLikes | null;
  loading: boolean;
  error: string | null;
}

export default function Home() {
  const [comicState, setComicState] = useState<ComicResponse>({
    data: null,
    loading: true,
    error: null,
  });
  const [isLatest, setIsLatest] = useState(false);
  const [likes, setLikes] = useState(0);
  const [isLiking, setIsLiking] = useState(false);
  const likeButtonRef = useRef<HTMLButtonElement>(null);

  // 获取漫画数据
  const fetchComic = async (num?: string) => {
    setComicState({ data: null, loading: true, error: null });
    try {
      let url = '/api/comic/latest';
      if (num && num !== 'latest') {
        url = `/api/comic/${num}`;
      }
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch comic');
      }
      
      const data = await response.json();
      setComicState({ data, loading: false, error: null });
      setLikes(data.likes);
      
      // 检查是否为最新漫画
      if (!num || num === 'latest') {
        setIsLatest(true);
      } else {
        // 为了确认是否为最新漫画，我们需要获取最新漫画的编号
        const latestResponse = await fetch('/api/comic/latest');
        if (latestResponse.ok) {
          const latestData = await latestResponse.json();
          setIsLatest(parseInt(num) === latestData.num);
        }
      }
    } catch (error) {
      setComicState({
        data: null,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  };

  // 初始加载最新漫画
  useEffect(() => {
    fetchComic();
  }, []);

  // 导航函数
  const navigateToFirst = () => fetchComic('1');
  const navigateToPrevious = () => {
    if (comicState.data && comicState.data.num > 1) {
      fetchComic((comicState.data.num - 1).toString());
    }
  };
  const navigateToNext = () => {
    if (comicState.data && !isLatest) {
      fetchComic((comicState.data.num + 1).toString());
    }
  };
  const navigateToRandom = () => fetchComic('random');

  // 处理点赞
  const handleLike = async () => {
    if (comicState.data && !isLiking) {
      setIsLiking(true);
      
      // 添加点赞动画
      if (likeButtonRef.current) {
        likeButtonRef.current.classList.add('like-animation');
        setTimeout(() => {
          likeButtonRef.current?.classList.remove('like-animation');
        }, 300);
      }
      
      try {
        const response = await fetch(`/api/comic/${comicState.data.num}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        if (response.ok) {
          const data = await response.json();
          setLikes(data.likes);
        }
      } catch (error) {
        console.error('Error liking comic:', error);
      } finally {
        setIsLiking(false);
      }
    }
  };

  // 加载状态组件
  const LoadingComponent = () => (
    <div className="flex flex-col justify-center items-center h-screen space-y-4">
      <div className="w-12 h-12 border-4 border-t-primary border-gray-300 dark:border-gray-700 rounded-full loading"></div>
      <p className="text-lg text-gray-600 dark:text-gray-300">Loading comic...</p>
    </div>
  );

  // 错误状态组件
  const ErrorComponent = () => (
    <div className="flex flex-col justify-center items-center h-screen space-y-4 p-4">
      <div className="text-6xl mb-2">⚠️</div>
      <h2 className="text-2xl font-bold text-error">Oops!</h2>
      <p className="text-center text-gray-600 dark:text-gray-300 max-w-md">
        {comicState.error || 'No data available'}
      </p>
      <button
        onClick={() => fetchComic()}
        className="mt-4 px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-md transition-colors"
      >
        Try Again
      </button>
    </div>
  );

  if (comicState.loading) {
    return <LoadingComponent />;
  }

  if (comicState.error || !comicState.data) {
    return <ErrorComponent />;
  }

  const { data } = comicState;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="py-6 px-4 bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-center bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            XKCD Comic Viewer
          </h1>
        </div>
      </header>

      <main className="flex-grow p-4 md:p-8 max-w-5xl w-full mx-auto">
        {/* Comic Display Card */}
        <div className="mb-10 bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
          <div className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">{data.title}</h2>
              <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
                #{data.num}
              </span>
            </div>
            
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Published: {data.month}/{data.day}/{data.year}
            </p>
            
            {/* Comic Image Container with Responsive Behavior */}
            <div className="mb-6 flex justify-center bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
              <img 
                src={data.img} 
                alt={data.title} 
                className="max-w-full h-auto mx-auto shadow-sm"
                title={data.alt} // Tooltip with alt text on hover
              />
            </div>
            
            {/* Alt Text Section */}
            {data.alt && (
              <div className="mb-6 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">Hover Text:</h3>
                <p className="text-gray-700 dark:text-gray-200 italic">
                  {data.alt}
                </p>
              </div>
            )}

            {/* Like Button Section */}
            <div className="flex items-center space-x-3">
              <button 
                ref={likeButtonRef}
                onClick={handleLike}
                disabled={isLiking}
                className={`flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-md transition-all ${isLiking ? 'opacity-70' : ''}`}
              >
                <span>👍</span>
                <span>Like</span>
              </button>
              <span className="text-gray-700 dark:text-gray-300 font-medium">
                Likes: {likes}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 md:p-6">
          <h3 className="text-lg font-semibold mb-4 text-center text-gray-800 dark:text-white">Navigation</h3>
          
          <div className="flex flex-wrap justify-center gap-3 md:gap-4">
            <button 
              onClick={navigateToFirst}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white rounded-md transition-colors flex items-center gap-1"
            >
              <span>⏮️</span>
              <span className="hidden sm:inline">First</span>
            </button>
            
            <button 
              onClick={navigateToPrevious}
              disabled={data.num <= 1}
              className={`px-4 py-2 rounded-md transition-colors flex items-center gap-1 ${data.num <= 1 ? 'bg-gray-50 text-gray-400 dark:bg-gray-900 dark:text-gray-600 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white'}`}
            >
              <span>◀️</span>
              <span className="hidden sm:inline">Previous</span>
            </button>
            
            <button 
              onClick={navigateToNext}
              disabled={isLatest}
              className={`px-4 py-2 rounded-md transition-colors flex items-center gap-1 ${isLatest ? 'bg-gray-50 text-gray-400 dark:bg-gray-900 dark:text-gray-600 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white'}`}
            >
              <span className="hidden sm:inline">Next</span>
              <span>▶️</span>
            </button>
            
            <button 
              onClick={navigateToRandom}
              className="px-4 py-2 bg-accent/10 hover:bg-accent/20 dark:bg-accent/20 dark:hover:bg-accent/30 text-accent dark:text-accent rounded-md transition-colors flex items-center gap-1"
            >
              <span>🎲</span>
              <span className="hidden sm:inline">Random</span>
            </button>
          </div>
          
          {/* Current Status Indicator */}
          <div className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
            {isLatest && <span className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 px-3 py-1 rounded-full">Viewing latest comic</span>}
          </div>
        </div>
      </main>

      <footer className="py-6 px-4 bg-white dark:bg-gray-800 shadow-inner text-center">
        <p className="text-gray-500 dark:text-gray-400">
          XKCD Comic Viewer - Data from <a href="https://xkcd.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">xkcd.com</a>
        </p>
      </footer>
    </div>
  );
}
