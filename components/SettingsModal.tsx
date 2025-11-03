
import React from 'react';
import { CloseIcon } from './icons/CloseIcon';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetLearning: () => void;
  opacity: number;
  setOpacity: (opacity: number) => void;
  overlayVisible: boolean;
  setOverlayVisible: (visible: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onResetLearning,
  opacity,
  setOpacity,
  overlayVisible,
  setOverlayVisible,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 transition-opacity">
      <div className="bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-8 w-11/12 max-w-md border border-gray-700 transform transition-all scale-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-cyan-400">Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-gray-700"
            aria-label="Close settings"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <label htmlFor="toggle-overlay" className="text-lg text-gray-300">
              Show Prediction Overlay
            </label>
            <button
              id="toggle-overlay"
              onClick={() => setOverlayVisible(!overlayVisible)}
              className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${
                overlayVisible ? 'bg-cyan-500' : 'bg-gray-600'
              }`}
            >
              <span
                className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${
                  overlayVisible ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div>
            <label htmlFor="opacity-slider" className="block text-lg text-gray-300 mb-2">
              Line Opacity: {Math.round(opacity * 100)}%
            </label>
            <input
              id="opacity-slider"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={opacity}
              onChange={(e) => setOpacity(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          <button
            onClick={onResetLearning}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105"
          >
            Reset Learning Data
          </button>
        </div>
      </div>
    </div>
  );
};
