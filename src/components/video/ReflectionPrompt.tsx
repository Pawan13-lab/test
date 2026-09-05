import React, { useState } from 'react';
import { Sparkles, Brain, Check, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { useLearning } from '../../context/LearningContext';

interface ReflectionPromptProps {
  videoId: string;
  videoTitle?: string;
  roadmapId?: string;
  roadmapTitle?: string;
  nodeId?: string;
  nodeTitle?: string;
}

export const ReflectionPrompt: React.FC<ReflectionPromptProps> = ({
  videoId,
  videoTitle,
  roadmapId,
  roadmapTitle,
  nodeId,
  nodeTitle,
}) => {
  const { createNote } = useLearning();
  const [reflectionText, setReflectionText] = useState<string>('');
  const [activePromptType, setActivePromptType] = useState<'main_idea' | 'three_points'>('main_idea');
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  const promptTitle =
    activePromptType === 'main_idea'
      ? 'What was the most important idea you learned?'
      : 'Without looking back: What are the three main ideas from this lesson?';

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionText.trim()) return;

    createNote({
      videoId,
      videoTitle,
      roadmapId,
      roadmapTitle,
      nodeId,
      nodeTitle,
      content: `[Reflection - ${activePromptType === 'main_idea' ? 'Core Insight' : 'Three Main Ideas'}]:\n${reflectionText.trim()}`,
      isReflection: true,
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setReflectionText('');
    }, 2500);
  };

  return (
    <div className="p-5 bg-gradient-to-br from-indigo-50/80 via-slate-50 to-emerald-50/60 rounded-2xl border border-indigo-100/90 shadow-sm space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Brain className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider">
                Active Recall Reflection
              </span>
              <span className="text-[11px] font-normal text-slate-400">• Optional</span>
            </div>
            <h4 className="text-sm font-bold text-slate-900">Before moving on...</h4>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Prompt type toggle */}
          <div className="hidden sm:flex bg-white rounded-lg p-0.5 border border-slate-200 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setActivePromptType('main_idea')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                activePromptType === 'main_idea'
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Core Idea
            </button>
            <button
              type="button"
              onClick={() => setActivePromptType('three_points')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                activePromptType === 'three_points'
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3 Main Ideas
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 text-slate-400 hover:text-slate-700 transition-colors"
            title={isExpanded ? 'Collapse reflection' : 'Expand reflection'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <form onSubmit={handleSaveReflection} className="space-y-3">
          <p className="text-xs font-semibold text-indigo-950 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>{promptTitle}</span>
          </p>

          <textarea
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            placeholder="Write a short reflection to cement your mental model..."
            rows={3}
            className="w-full p-3 rounded-xl text-xs font-normal text-slate-800 bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-y transition-all placeholder:text-slate-400"
          />

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-slate-400">
              Saved automatically to your personal notes library.
            </span>

            <div className="flex items-center gap-2">
              {savedSuccess ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-100/70 px-3 py-1.5 rounded-xl animate-fadeIn">
                  <Check className="w-3.5 h-3.5" />
                  <span>Reflection Saved!</span>
                </span>
              ) : (
                <button
                  type="submit"
                  disabled={!reflectionText.trim()}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-40 transition-all shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Save Reflection</span>
                </button>
              )}
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
