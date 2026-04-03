import { useState, useEffect } from 'react';
import { Target, BookOpen, Brain, ArrowRight, RefreshCw, AlertCircle, Star } from 'lucide-react';
import { RadarChartComponent } from './components/RadarChart';
import { QuestionCard } from './components/QuestionCard';
import MOCK_QUESTIONS_RAW from './data/questions.json';

const MOCK_QUESTIONS = MOCK_QUESTIONS_RAW as {
  id: string;
  source: string;
  year?: string;
  content: string;
  options: Record<string, string>;
  correct_answer: string;
  analysis?: string;
}[];

type ViewMode = 'dashboard' | 'exam' | 'wrong_review' | 'bookmark_review';

function App() {
  const [view, setView] = useState<ViewMode>('dashboard');
  const [currentQIdx, setCurrentQIdx] = useState(0);
  
  const [wrongQuestionIds, setWrongQuestionIds] = useState<Set<string>>(new Set());
  const [bookmarkedQuestionIds, setBookmarkedQuestionIds] = useState<Set<string>>(new Set());
  const [currentExamList, setCurrentExamList] = useState<typeof MOCK_QUESTIONS>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 1. 本機快取初始化 (LocalStorage)
  useEffect(() => {
    const savedWrong = localStorage.getItem('esg_wrong_questions');
    if (savedWrong) setWrongQuestionIds(new Set(JSON.parse(savedWrong)));
    
    const savedFavs = localStorage.getItem('esg_bookmarked_questions');
    if (savedFavs) setBookmarkedQuestionIds(new Set(JSON.parse(savedFavs)));
    
    setIsLoaded(true);
  }, []);

  // 2. 狀態變更時寫回快取
  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('esg_wrong_questions', JSON.stringify([...wrongQuestionIds]));
  }, [wrongQuestionIds, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem('esg_bookmarked_questions', JSON.stringify([...bookmarkedQuestionIds]));
  }, [bookmarkedQuestionIds, isLoaded]);

  const startExam = () => {
    // 一般測驗：亂數抽取題庫或者照順序。此處為求簡潔與題庫海量，將題庫洗牌！
    const shuffledDeck = [...MOCK_QUESTIONS].sort(() => Math.random() - 0.5);
    setCurrentExamList(shuffledDeck);
    setCurrentQIdx(0);
    setView('exam');
  };

  const startWrongReview = () => {
    if (wrongQuestionIds.size === 0) return;
    const filtered = MOCK_QUESTIONS.filter(q => wrongQuestionIds.has(q.id));
    setCurrentExamList(filtered.sort(() => Math.random() - 0.5));
    setCurrentQIdx(0);
    setView('wrong_review');
  };

  const startBookmarkReview = () => {
    if (bookmarkedQuestionIds.size === 0) return;
    const filtered = MOCK_QUESTIONS.filter(q => bookmarkedQuestionIds.has(q.id));
    setCurrentExamList(filtered.sort(() => Math.random() - 0.5));
    setCurrentQIdx(0);
    setView('bookmark_review');
  };

  const handleToggleBookmark = (id: string) => {
    setBookmarkedQuestionIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const handleNextQ = (isAnswerCorrect: boolean) => {
    const currentQ = currentExamList[currentQIdx];

    setWrongQuestionIds(prev => {
      const newSet = new Set(prev);
      if (!isAnswerCorrect) {
        newSet.add(currentQ.id);
      } else {
        newSet.delete(currentQ.id); // 無論什麼模式，答對就洗白
      }
      return newSet;
    });

    if (currentQIdx < currentExamList.length - 1) {
      setCurrentQIdx(prev => prev + 1);
    } else {
      let msg = '測驗完成！紀錄已自動儲存。';
      if (view === 'wrong_review') msg = '錯題過關！答對的題目已移出錯題本。';
      alert(msg);
      setView('dashboard');
      setCurrentQIdx(0);
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="app-container">
      <header className="header">
        <div>
          <h1 className="title-glow" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Brain color="var(--accent-color)" />
            金研院還我錢-永續發展測驗
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
            總題庫共 {MOCK_QUESTIONS.length} 題，選項皆為防呆隨機排列
          </p>
        </div>
        {view !== 'dashboard' && (
          <button className="btn-outline" onClick={() => setView('dashboard')}>
            返回總覽
          </button>
        )}
      </header>

      {view === 'dashboard' ? (
        <div className="grid-dashboard animate-fade-in">
          <div className="glass-panel">
            <h2 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Target color="var(--accent-color)" /> 功能選單
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
              <div style={{ background: 'rgba(56, 189, 248, 0.1)', border: '1px solid var(--accent-color)', padding: '16px', borderRadius: '12px' }}>
                <h3 style={{ color: 'var(--accent-color)', marginBottom: '8px' }}>全真隨機測驗</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
                  從 {MOCK_QUESTIONS.length} 題庫中進行無限制隨機抽題。
                </p>
                <button className="btn-primary" style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }} onClick={startExam}>
                  開始測驗 <ArrowRight size={18} />
                </button>
              </div>

              <div style={{ background: wrongQuestionIds.size > 0 ? 'rgba(248, 113, 113, 0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${wrongQuestionIds.size > 0 ? 'var(--error)' : 'rgba(255,255,255,0.1)'}`, padding: '16px', borderRadius: '12px' }}>
                <h3 style={{ color: wrongQuestionIds.size > 0 ? 'var(--error)' : 'var(--text-secondary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertCircle size={18} /> 錯題本：{wrongQuestionIds.size} 題
                </h3>
                {wrongQuestionIds.size > 0 ? (
                  <button className="btn-outline" style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', borderColor: 'var(--error)', color: 'var(--error)', marginTop: '16px' }} onClick={startWrongReview}>
                    進入錯題複習 <RefreshCw size={18} />
                  </button>
                ) : (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>目前錯題本淨空，無需複習！</p>
                )}
              </div>

              <div style={{ background: bookmarkedQuestionIds.size > 0 ? 'rgba(250, 204, 21, 0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${bookmarkedQuestionIds.size > 0 ? '#facc15' : 'rgba(255,255,255,0.1)'}`, padding: '16px', borderRadius: '12px' }}>
                <h3 style={{ color: bookmarkedQuestionIds.size > 0 ? '#facc15' : 'var(--text-secondary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Star size={18} /> 收藏庫：{bookmarkedQuestionIds.size} 題
                </h3>
                {bookmarkedQuestionIds.size > 0 ? (
                  <button className="btn-outline" style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', borderColor: '#facc15', color: '#facc15', marginTop: '16px' }} onClick={startBookmarkReview}>
                    複習收藏題目 <Star size={18} fill="#facc15" />
                  </button>
                ) : (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>您尚未收藏任何題目，在測驗時點擊星星即可收藏。</p>
                )}
              </div>
            </div>
          </div>

          <div className="glass-panel">
            <h2 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen color="var(--accent-color)" /> 雷達看板
            </h2>
            <RadarChartComponent />
          </div>
        </div>
      ) : (
        <div>
          <div style={{ textAlign: 'center', marginBottom: '8px', color: 'var(--text-secondary)' }}>
            模式：{view === 'wrong_review' ? '【錯題複習】' : view === 'bookmark_review' ? '【收藏複習】' : '【全真隨機測驗】'}
          </div>
          <div style={{ textAlign: 'center', marginBottom: '24px', color: 'var(--text-secondary)' }}>
             進度：{currentQIdx + 1} / {currentExamList.length}
          </div>
          <QuestionCard 
            question={currentExamList[currentQIdx]}
            isBookmarked={bookmarkedQuestionIds.has(currentExamList[currentQIdx].id)}
            onToggleBookmark={handleToggleBookmark}
            onNext={handleNextQ}
          />
        </div>
      )}
      
      <footer style={{ marginTop: '60px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem', padding: '20px 0', borderTop: '1px solid var(--glass-border)' }}>
        © 2026 金研院還我錢-永續發展測驗. 紀錄已使用 localStorage 安全儲存在您的裝置上。
      </footer>
    </div>
  );
}

export default App;
