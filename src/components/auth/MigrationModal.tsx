import React, { useState, useEffect } from 'react';
import { CloudUpload, Sparkles, Check, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../services/apiClient';

interface MigrationDataSummary {
  roadmapsCount: number;
  completedVideosCount: number;
  notesCount: number;
  quizzesCount: number;
}

export const MigrationModal: React.FC<{ onMigrationComplete?: () => void }> = ({
  onMigrationComplete,
}) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [summary, setSummary] = useState<MigrationDataSummary | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!user) return;

    const migrationKey = `learnpath_migrated_${user.id}`;
    if (localStorage.getItem(migrationKey) === 'true') {
      return;
    }

    // Inspect localStorage
    let roadmapsCount = 0;
    let completedVideosCount = 0;
    let notesCount = 0;
    let quizzesCount = 0;

    try {
      const rawRoadmaps = localStorage.getItem('learnpath_roadmaps');
      if (rawRoadmaps) {
        const parsed = JSON.parse(rawRoadmaps);
        if (Array.isArray(parsed)) {
          roadmapsCount = parsed.filter((r: any) => r.isCustom).length;
        }
      }
    } catch {}

    try {
      const rawProgress = localStorage.getItem('learnpath_progress');
      if (rawProgress) {
        const parsed = JSON.parse(rawProgress);
        if (Array.isArray(parsed.completedVideos)) {
          completedVideosCount = parsed.completedVideos.length;
        }
      }
    } catch {}

    try {
      const rawNotes = localStorage.getItem('learnpath_notes');
      if (rawNotes) {
        const parsed = JSON.parse(rawNotes);
        if (Array.isArray(parsed)) {
          notesCount = parsed.length;
        }
      }
    } catch {}

    try {
      const rawQuizzes = localStorage.getItem('learnpath_quiz_results');
      if (rawQuizzes) {
        const parsed = JSON.parse(rawQuizzes);
        if (Array.isArray(parsed)) {
          quizzesCount = parsed.length;
        }
      }
    } catch {}

    const totalItems = roadmapsCount + completedVideosCount + notesCount + quizzesCount;
    if (totalItems > 0) {
      setSummary({ roadmapsCount, completedVideosCount, notesCount, quizzesCount });
      setIsOpen(true);
    }
  }, [user]);

  if (!isOpen || !summary || !user) return null;

  const handleStartFresh = () => {
    localStorage.setItem(`learnpath_migrated_${user.id}`, 'true');
    setIsOpen(false);
  };

  const handleImport = async () => {
    setIsImporting(true);
    setImportResult(null);

    try {
      let roadmaps: any[] = [];
      let progress: any = {};
      let notes: any[] = [];
      let quizResults: any[] = [];

      try {
        const r = localStorage.getItem('learnpath_roadmaps');
        if (r) roadmaps = JSON.parse(r);
      } catch {}

      try {
        const p = localStorage.getItem('learnpath_progress');
        if (p) progress = JSON.parse(p);
      } catch {}

      try {
        const n = localStorage.getItem('learnpath_notes');
        if (n) notes = JSON.parse(n);
      } catch {}

      try {
        const q = localStorage.getItem('learnpath_quiz_results');
        if (q) quizResults = JSON.parse(q);
      } catch {}

      const res = await apiFetch<{ success: boolean; imported: any }>('/migration/import', {
        method: 'POST',
        body: JSON.stringify({ roadmaps, progress, notes, quizResults }),
      });

      localStorage.setItem(`learnpath_migrated_${user.id}`, 'true');
      setImportResult({
        success: true,
        message: `Successfully moved ${res.imported.notes} notes, ${res.imported.completedVideos} videos, and ${res.imported.roadmaps} roadmaps to your account!`,
      });

      setTimeout(() => {
        setIsOpen(false);
        if (onMigrationComplete) onMigrationComplete();
      }, 1500);
    } catch (err: any) {
      setImportResult({
        success: false,
        message: err.message || 'Import failed. Your local data remains safe on this device.',
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
            <CloudUpload className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 leading-tight">
              We found learning data on this device
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Would you like to move it to your LearnPath account?
            </p>
          </div>
        </div>

        {/* Data summary badges */}
        <div className="grid grid-cols-2 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/60">
            <span className="text-slate-600 font-medium">Roadmaps</span>
            <span className="font-bold text-slate-900">{summary.roadmapsCount}</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/60">
            <span className="text-slate-600 font-medium">Completed videos</span>
            <span className="font-bold text-slate-900">{summary.completedVideosCount}</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/60">
            <span className="text-slate-600 font-medium">Notes</span>
            <span className="font-bold text-slate-900">{summary.notesCount}</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/60">
            <span className="text-slate-600 font-medium">Quiz results</span>
            <span className="font-bold text-slate-900">{summary.quizzesCount}</span>
          </div>
        </div>

        {importResult && (
          <div
            className={`p-3 rounded-2xl text-xs font-medium flex items-center gap-2 ${
              importResult.success
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                : 'bg-rose-50 text-rose-900 border border-rose-200'
            }`}
          >
            {importResult.success ? (
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{importResult.message}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleStartFresh}
            disabled={isImporting}
            className="w-full sm:w-auto flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            Start Fresh
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={isImporting}
            className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50"
          >
            {isImporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Importing...</span>
              </>
            ) : (
              <>
                <span>Import My Data</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
