import React from 'react';
import { Modal } from '../common/Modal';
import { AlertTriangle } from 'lucide-react';
import { RoadmapNode } from '../../types';

interface DeleteNodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  node: RoadmapNode | null;
}

export const DeleteNodeModal: React.FC<DeleteNodeModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  node
}) => {
  if (!node) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Delete "${node.title}"?`}
      maxWidth="sm"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3.5 bg-rose-50 rounded-2xl border border-rose-200 text-rose-900 text-xs">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-bold text-rose-950 mb-1">
              Are you sure you want to remove this node?
            </strong>
            <p className="leading-relaxed">
              This will remove &ldquo;{node.title}&rdquo; and its attached video lessons from your learning roadmap.
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </Modal>
  );
};
