import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FileText,
  Search,
  Filter,
  Play,
  Edit2,
  Trash2,
  Sparkles,
  BookOpen,
  GitFork,
  X,
  Save,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { Note } from '../types';
import { DeleteNoteModal } from '../components/notes/DeleteNoteModal';

export const NotesPage: React.FC = () => {
  const navigate = useNavigate();
  const { notesList, roadmaps, updateNote, deleteNote } = useLearning();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('all');
  const [filterReflectionsOnly, setFilterReflectionsOnly] = useState<boolean>(false);

  // Edit note state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState<string>('');

  // Delete note state
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  // Available nodes based on selected roadmap
  const availableNodes = useMemo(() => {
    if (selectedRoadmapId === 'all') {
      return roadmaps.flatMap((r) => r.nodes);
    }
    const rm = roadmaps.find((r) => r.id === selectedRoadmapId);
    return rm ? rm.nodes : [];
  }, [roadmaps, selectedRoadmapId]);

  // Client-side filtering & search
  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return notesList.filter((note) => {
      // Roadmap filter
      if (selectedRoadmapId !== 'all' && note.roadmapId !== selectedRoadmapId) {
        return false;
      }

      // Node filter
      if (selectedNodeId !== 'all' && note.nodeId !== selectedNodeId) {
        return false;
      }

      // Reflection filter
      if (filterReflectionsOnly && !note.isReflection) {
        return false;
      }

      // Text search
      if (!q) return true;

      const inContent = note.content.toLowerCase().includes(q);
      const inVideoTitle = (note.videoTitle || '').toLowerCase().includes(q);
      const inRoadmapTitle = (note.roadmapTitle || '').toLowerCase().includes(q);
      const inNodeTitle = (note.nodeTitle || '').toLowerCase().includes(q);

      return inContent || inVideoTitle || inRoadmapTitle || inNodeTitle;
    });
  }, [notesList, searchQuery, selectedRoadmapId, selectedNodeId, filterReflectionsOnly]);

  const handleStartEdit = (note: Note) => {
    setEditingNoteId(note.id);
    setEditingContent(note.content);
  };

  const handleSaveEdit = (noteId: string) => {
    if (!editingContent.trim()) return;
    updateNote(noteId, editingContent.trim());
    setEditingNoteId(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              My Notes
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {notesList.length} total
            </span>
          </div>
          <p className="text-slate-600 text-xs sm:text-sm mt-1">
            Review your formulas, active recall reflections, and conceptual notes across all subjects.
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-subtle space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 Search my notes by content, video title, topic, or roadmap..."
              className="w-full pl-10 pr-10 py-2.5 rounded-xl text-xs sm:text-sm text-slate-800 bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter: Roadmap */}
          <div className="w-full md:w-auto flex items-center gap-2">
            <select
              value={selectedRoadmapId}
              onChange={(e) => {
                setSelectedRoadmapId(e.target.value);
                setSelectedNodeId('all');
              }}
              className="w-full md:w-48 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Roadmaps</option>
              {roadmaps.map((rm) => (
                <option key={rm.id} value={rm.id}>
                  {rm.title}
                </option>
              ))}
            </select>

            {/* Filter: Node */}
            <select
              value={selectedNodeId}
              onChange={(e) => setSelectedNodeId(e.target.value)}
              className="w-full md:w-48 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Topics</option>
              {availableNodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setFilterReflectionsOnly(!filterReflectionsOnly)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
              filterReflectionsOnly
                ? 'bg-indigo-600 text-white font-semibold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Reflections Only</span>
          </button>

          {(searchQuery || selectedRoadmapId !== 'all' || selectedNodeId !== 'all' || filterReflectionsOnly) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedRoadmapId('all');
                setSelectedNodeId('all');
                setFilterReflectionsOnly(false);
              }}
              className="text-xs text-rose-600 hover:underline font-medium pl-2"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Notes List */}
      {filteredNotes.length > 0 ? (
        <div className="space-y-4">
          {filteredNotes.map((note) => {
            const isEditing = editingNoteId === note.id;

            return (
              <div
                key={note.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-subtle space-y-3 hover:border-slate-300 transition-all"
              >
                {/* Roadmap & Topic Metadata Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {note.roadmapTitle && (
                      <span className="font-semibold text-slate-700 flex items-center gap-1">
                        <GitFork className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{note.roadmapTitle}</span>
                      </span>
                    )}

                    {note.nodeTitle && (
                      <>
                        <span className="text-slate-300">/</span>
                        <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                          {note.nodeTitle}
                        </span>
                      </>
                    )}

                    {note.isReflection && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                        <Sparkles className="w-3 h-3" />
                        <span>Reflection</span>
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] font-mono text-slate-400">
                    {new Date(note.updatedAt || note.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                {/* Content or Edit Box */}
                {isEditing ? (
                  <div className="space-y-3 pt-1">
                    <textarea
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      rows={5}
                      className="w-full p-3.5 rounded-xl text-xs sm:text-sm font-mono text-slate-800 bg-slate-50 border border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingNoteId(null)}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(note.id)}
                        className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs sm:text-sm text-slate-800 font-mono whitespace-pre-line leading-relaxed">
                      "{note.content}"
                    </p>

                    {/* Associated Video & Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
                      {note.videoTitle ? (
                        <span className="text-slate-500 text-[11px] truncate max-w-sm">
                          Video: <strong className="text-slate-700">{note.videoTitle}</strong>
                        </span>
                      ) : (
                        <span />
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(note)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setNoteToDelete(note)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>

                        {note.videoId && (
                          <button
                            type="button"
                            onClick={() => navigate(`/video/${note.videoId}`)}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-sm"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Open Video</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {searchQuery || selectedRoadmapId !== 'all' || selectedNodeId !== 'all'
              ? 'No matching notes found'
              : 'No notes created yet'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery || selectedRoadmapId !== 'all' || selectedNodeId !== 'all'
              ? 'Try changing your search terms or clearing selected filters to see your notes.'
              : 'As you study lectures and progress through roadmaps, capture your insights in the Notes section.'}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('/roadmaps')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <span>Explore Roadmaps</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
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
