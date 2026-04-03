import { useState, useMemo } from 'react';
import { CheckCircle2, XCircle, Star } from 'lucide-react';

interface QuestionProps {
  question: {
    id: string;
    year?: string;
    source?: string;
    content: string;
    options: Record<string, string>;
    correct_answer: string;
    analysis?: string;
  };
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onNext: (isAnswerCorrect: boolean) => void;
}

export const QuestionCard: React.FC<QuestionProps> = ({ question, isBookmarked, onToggleBookmark, onNext }) => {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  // 選項洗牌邏輯：為每個題目產生獨立的隨機排序，並且將其綁定到目前的 question.id 以避免切換選項時跳動
  const shuffledOptions = useMemo(() => {
    const entries = Object.entries(question.options);
    for (let i = entries.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [entries[i], entries[j]] = [entries[j], entries[i]];
    }
    // 把隨機排好的內容，重新映射成 A, B, C, D 供畫面顯示
    return entries.map(([origKey, text], idx) => ({
      origKey,
      text,
      displayLabel: String.fromCharCode(65 + idx) // 65 = 'A'
    }));
  }, [question.id]);

  const handleSelect = (origKey: string) => {
    if (selectedKey !== null) return; // 選擇後鎖定不允許更改
    setSelectedKey(origKey);
  };

  const isCorrect = selectedKey === question.correct_answer;

  const resetStateAndNext = () => {
    const answeredCorrectly = isCorrect;
    setSelectedKey(null);
    onNext(answeredCorrectly);
  };

  // 為了防止使用者找不出正確答案的「視覺選項是哪個」，我們需要找出正確答案目前的 visual label 是幾號
  const correctDisplayOption = shuffledOptions.find(opt => opt.origKey === question.correct_answer)?.displayLabel;

  return (
    <div className="glass-panel animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span className="tag">單選題</span>
          <span className="tag" style={{ borderStyle: 'solid', borderColor: '#8b5cf6', color: '#8b5cf6', background: 'transparent' }}>選項隨機排列</span>
          {question.year && <span className="tag" style={{ borderStyle: 'dashed' }}>{question.year}年度</span>}
          {question.source && <span className="tag" style={{ borderStyle: 'dashed' }}>{question.source}</span>}
        </div>
        
        <button 
          onClick={() => onToggleBookmark(question.id)}
          style={{ background: 'transparent', padding: '4px', display: 'flex', alignItems: 'center' }}
          title="加入/移除收藏"
        >
          <Star 
            size={24} 
            color={isBookmarked ? '#facc15' : 'var(--text-secondary)'} 
            fill={isBookmarked ? '#facc15' : 'transparent'} 
            style={{ transition: 'all 0.2s ease', filter: isBookmarked ? 'drop-shadow(0 0 8px rgba(250,204,21,0.5))' : 'none' }}
          />
        </button>
      </div>
      
      <h2 style={{ marginBottom: '24px', lineHeight: '1.5' }}>{question.content}</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {shuffledOptions.map((opt) => {
          const isSelected = selectedKey === opt.origKey;
          const isActuallyCorrect = opt.origKey === question.correct_answer;
          
          let btnClass = 'option-btn ';
          
          if (selectedKey !== null) {
            if (isActuallyCorrect) {
              btnClass += 'correct ';
            } else if (isSelected) {
              btnClass += 'wrong ';
            }
          }

          return (
            <button key={opt.displayLabel} className={btnClass} onClick={() => handleSelect(opt.origKey)}>
              <span style={{ fontWeight: 'bold', marginRight: '12px', minWidth: '24px', color: 'var(--accent-color)' }}>
                {opt.displayLabel}.
              </span>
              <span>{opt.text}</span>
            </button>
          );
        })}
      </div>

      {selectedKey !== null && (
        <div className="animate-fade-in" style={{ marginTop: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isCorrect ? 'var(--success)' : 'var(--error)', fontWeight: 'bold' }}>
              {isCorrect ? (
                <><CheckCircle2 size={20} /> 答對了</>
              ) : (
                <><XCircle size={20} /> 答錯了，正確答案為 {correctDisplayOption}</>
              )}
            </div>
            
            <button className="btn-primary" onClick={resetStateAndNext}>
              下一題
            </button>
          </div>

          {/* AI Analysis 解析區塊 */}
          {question.analysis && (
            <div className="ai-explanation" style={{ marginTop: '20px' }}>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.95rem' }}>
                <strong style={{ color: '#38bdf8' }}>解析：</strong> {question.analysis.replace('【解析】', '')}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
