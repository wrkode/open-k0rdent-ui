'use client';

import { AlertTriangle, Trash2, X } from 'lucide-react';
import { useState } from 'react';

export interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isProcessing: boolean;
  title: string;
  resourceName: string;
  resourceType: string;
  description?: string;
  warning?: string;
  warningType?: 'warning' | 'error';
  error?: string | null;
  confirmButtonText?: string;
  processingText?: string;
  requireConfirmation?: boolean;
}

export default function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  isProcessing,
  title,
  resourceName,
  resourceType,
  description,
  warning,
  warningType = 'error',
  error,
  confirmButtonText,
  processingText,
  requireConfirmation = true
}: DeleteModalProps) {
  const [confirmationText, setConfirmationText] = useState('');

  if (!isOpen) return null;

  const defaultDescription = `Are you sure you want to delete the ${resourceType.toLowerCase()} <strong>${resourceName}</strong>?`;
  const defaultWarning = `This will permanently delete the ${resourceType.toLowerCase()} and cannot be reversed.`;
  const defaultConfirmText = 'Delete';
  const defaultProcessingText = 'Deleting...';

  const isConfirmationValid =
    !requireConfirmation || confirmationText.toLowerCase() === 'delete';

  const handleClose = () => {
    setConfirmationText('');
    onClose();
  };

  const handleConfirm = () => {
    if (isConfirmationValid) {
      onConfirm();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {title}
            </h2>
          </div>
          <button
            onClick={handleClose}
            disabled={isProcessing}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6">
          <div
            className="text-gray-700 dark:text-gray-300 mb-2"
            dangerouslySetInnerHTML={{
              __html: description || defaultDescription
            }}
          />

          {warning && (
            <div
              className={`mt-3 p-3 border rounded ${
                warningType === 'warning'
                  ? 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-400 dark:border-yellow-700'
                  : 'bg-red-100 dark:bg-red-900/30 border-red-400 dark:border-red-700'
              }`}
            >
              <p
                className={`text-sm ${
                  warningType === 'warning'
                    ? 'text-yellow-800 dark:text-yellow-300'
                    : 'text-red-800 dark:text-red-300'
                }`}
              >
                <strong>Warning:</strong> {warning}
              </p>
            </div>
          )}

          {!warning && (
            <div className="mt-3 p-3 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 rounded">
              <p className="text-sm text-red-800 dark:text-red-300">
                <strong>Warning:</strong> {defaultWarning}
              </p>
            </div>
          )}

          {requireConfirmation && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                To confirm deletion, type{' '}
                <span className="font-mono bg-gray-100 dark:bg-gray-700 px-1 rounded">
                  delete
                </span>{' '}
                in the text input field:
              </label>
              <input
                type="text"
                value={confirmationText}
                onChange={(e) => setConfirmationText(e.target.value)}
                placeholder="Type 'delete' to confirm"
                disabled={isProcessing}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-700 dark:text-white disabled:opacity-50"
                autoComplete="off"
              />
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded">
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={isProcessing}
            className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isProcessing || !isConfirmationValid}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                {processingText || defaultProcessingText}
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                {confirmButtonText || defaultConfirmText}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
