import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  Save,
  Check,
  Clock,
  Copy,
  Plus,
  Edit2,
  Trash2,
  X,
  Sparkles,
  Loader2,
  ChevronDown,
  Download,
  RefreshCw,
} from 'lucide-react';
import { useLearning } from '../../context/LearningContext';
import { Note, AIAssistAction } from '../../types';
import { DeleteNoteModal } from '../notes/DeleteNoteModal';
import { assistNotes } from '../../services/aiService';

interface NotesEditorProps {
  videoId: string;
  videoTitle?: string;
  roadmapId?: string;
  roadmapTitle?: string;
  nodeId?: string;
  nodeTitle?: string;
}

const ASSIST_ACTIONS: { action: AIAssistAction; label: string; description: string }[] = [
  { action: 'summarize', label: 'Summarize', description: 'Condense into bullet points' },
  { action: 'improve', label: 'Improve', description: 'Enhance clarity and completeness' },
  { action: 'explain', label: 'Explain', description: 'Explain key concepts simply' },
  { action: 'questions', label: 'Questions', description: 'Generate active recall questions' },
];

export const NotesEditor: React.FC<NotesEditorProps> = ({
  videoId,
  videoTitle,
  roadmapId,
  roadmapTitle,
  nodeId,
  nodeTitle,
}) => {
  const { notesList, createNote, updateNote, deleteNote } = useLearning();

  const [newContent, setNewContent] = useState<string>('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [isSavedSuccess, setIsSavedSuccess] = useState<boolean>(false);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  // AI Assist state
  const [showAssistMenu, setShowAssistMenu] = useState(false);
  const [isAssistLoading, setIsAssistLoading] = useState(false);
  const [assistPreview, setAssistPreview] = useState<string | null>(null);
  const [assistError, setAssistError] = useState<string | null>(null);
  const assistMenuRef = useRef<HTMLDivElement>(null);

  // Close assist menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (assistMenuRef.current && !assistMenuRef.current.contains(e.target as Node)) {
        setShowAssistMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const videoNotes = notesList.filter((n) => n.videoId === videoId);

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;

    createNote({
      videoId,
      videoTitle,
      roadmapId,
      roadmapTitle,
      nodeId,
      nodeTitle,
      content: newContent.trim(),
    });

    setNewContent('');
    setAssistPreview(null);
    setIsSavedSuccess(true);
    setTimeout(() => setIsSavedSuccess(false), 2000);
  };

  const handleStartEdit = (note: Note) => {
    setEditingNoteId(note.id);
    setEditingContent(note.content);
  };

  const handleSaveEdit = (noteId: string) => {
    if (!editingContent.trim()) return;
    updateNote(noteId, editingContent.trim());
    setEditingNoteId(null);
  };

  const handleInsertTimestamp = () => {
    setNewContent((prev) => prev + '\n[Notes @ study point]: ');
  };

  const handleCopyAll = () => {
    if (videoNotes.length === 0) return;
    const combined = videoNotes
      .map((n, i) => `Note ${i + 1} (${new Date(n.createdAt).toLocaleDateString()}):\n${n.content}`)
      .join('\n\n---\n\n');
    navigator.clipboard.writeText(combined);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAssistAction = async (action: AIAssistAction) => {
    if (!newContent.trim()) {
      setAssistError('Write some notes first, then use AI Assist.');
      setShowAssistMenu(false);
      return;
    }

    setShowAssistMenu(false);
    setIsAssistLoading(true);
    setAssistError(null);
    setAssistPreview(null);

    try {
      const { result } = await assistNotes(newContent, action, videoTitle, nodeTitle);
      setAssistPreview(result);
    } catch (err) {
      setAssistError(err instanceof Error ? err.message : 'AI assist failed. Please try again.');
    } finally {
      setIsAssistLoading(false);
    }
  };

  const handleInsertPreview = () => {
    if (!assistPreview) return;
    setNewContent((prev) => prev + (prev.trim() ? '\n\n' : '') + assistPreview);
    setAssistPreview(null);
  };

  const handleReplaceWithPreview = () => {
    if (!assistPreview) return;
    setNewContent(assistPreview);
    setAssistPreview(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base text-slate-900">My Notes</h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {videoNotes.length} {videoNotes.length === 1 ? 'note' : 'notes'}
              </span>
            </div>
            <p className="text-xs text-slate-500">Private study notes — saved to your device</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleInsertTimestamp}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 transition-colors"
            title="Insert timestamp marker"
          >
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Timestamp</span>
          </button>

          {videoNotes.length > 0 && (
            <button
              type="button"
              onClick={handleCopyAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 transition-colors"
              title="Copy all notes"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy All</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Note Composer */}
      <form onSubmit={handleCreateNote} className="space-y-3">
        <textarea
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="Write your notes here... Formulas, key concepts, derivations, or questions to review."
          rows={4}
          className="w-full p-4 rounded-xl text-sm font-normal text-slate-800 bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white resize-y transition-all placeholder:text-slate-400 font-mono leading-relaxed"
        />

        {/* AI Assist Preview */}
        {assistPreview && (
          <div className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/60 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-indigo-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                AI Assist Preview
              </span>
              <button
                type="button"
                onClick={() => setAssistPreview(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-slate-700 font-mono whitespace-pre-wrap leading-relaxed border-l-2 border-indigo-300 pl-3">
              {assistPreview}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleInsertPreview}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-100 hover:bg-indigo-200 border border-indigo-200 transition-colors"
              >
                <Plus className="w-3 h-3" />
                Insert below
              </button>
              <button
                type="button"
                onClick={handleReplaceWithPreview}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                Replace
              </button>
            </div>
          </div>
        )}

        {assistError && (
          <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
            {assistError}
          </p>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">Markdown supported</span>

            {/* AI Assist button */}
            <div className="relative" ref={assistMenuRef}>
              <button
                type="button"
                disabled={isAssistLoading}
                onClick={() => setShowAssistMenu((prev) => !prev)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors disabled:opacity-50"
                title="AI Assist — Summarize, Improve, Explain, or generate Questions"
              >
                {isAssistLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{isAssistLoading ? 'Working...' : 'AI Assist'}</span>
                {!isAssistLoading && <ChevronDown className="w-3 h-3" />}
              </button>

              {showAssistMenu && (
                <div className="absolute bottom-full mb-1 left-0 z-50 w-56 bg-white border border-slate-200 rounded-2xl shadow-lg py-1">
                  {ASSIST_ACTIONS.map(({ action, label, description }) => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => handleAssistAction(action)}
                      className="w-full text-left px-4 py-2.5 hover:bg-indigo-50 transition-colors"
                    >
                      <p className="text-xs font-semibold text-slate-900">{label}</p>
                      <p className="text-[11px] text-slate-500">{description}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isSavedSuccess && (
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 animate-fadeIn">
                <Check className="w-3.5 h-3.5" /> Note Saved!
              </span>
            )}

            <button
              type="submit"
              disabled={!newContent.trim()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-40 transition-all shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Note</span>
            </button>
          </div>
        </div>
      </form>

      {/* Existing Notes List */}
      {videoNotes.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Saved Notes for this Lesson
          </h4>

          <div className="space-y-3">
            {videoNotes.map((note) => {
              const isEditing = editingNoteId === note.id;

              return (
                <div
                  key={note.id}
                  className={`p-4 rounded-xl border transition-all ${
                    note.isReflection
                      ? 'bg-indigo-50/40 border-indigo-100'
                      : 'bg-slate-50/70 border-slate-200/80 hover:bg-white'
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <textarea
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        rows={4}
                        className="w-full p-3 rounded-lg text-xs font-mono text-slate-800 bg-white border border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingNoteId(null)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(note.id)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Changes</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      {note.isReflection && (
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold text-indigo-700 bg-indigo-100/80 mb-2">
                          <Sparkles className="w-3 h-3" />
                          <span>Reflection</span>
                        </div>
                      )}

                      <p className="text-xs text-slate-800 whitespace-pre-line font-mono leading-relaxed">
                        {note.content}
                      </p>

                      <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-200/60 text-[11px] text-slate-400">
                        <span>
                          {new Date(note.updatedAt || note.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(note)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors font-medium"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setNoteToDelete(note)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition-colors font-medium"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteNoteModal
        isOpen={Boolean(noteToDelete)}
        onClose={() => setNoteToDelete(null)}
        onConfirm={() => {
          if (noteToDelete) {
            deleteNote(noteToDelete.id);
            setNoteToDelete(null);
          }
        }}
        notePreview={noteToDelete?.content}
      />
    </div>
  );
};
