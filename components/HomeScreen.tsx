
import React from 'react';

interface HomeScreenProps {
  onStartLearning: () => void;
  onStartOverlay: () => void;
  isLearningComplete: boolean;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onStartLearning, onStartOverlay, isLearningComplete }) => {
  return (
    <div className="w-full h-screen flex items-center justify-center bg-gray-900 font-sans">
      <div className="text-center p-8 bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-700 max-w-lg mx-auto">
        <h1 className="text-5xl md:text-6xl font-extrabold mb-4">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Carrom Vision</span>
        </h1>
        <p className="text-lg text-gray-300 mb-10">Your Predictive Overlay Assistant</p>

        <div className="space-y-6">
          <button
            onClick={onStartLearning}
            disabled={isLearningComplete}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold py-4 px-6 rounded-xl text-xl shadow-lg transition-transform transform hover:scale-105 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed disabled:scale-100"
          >
            Learn Game Physics
          </button>
          
          <button
            onClick={onStartOverlay}
            disabled={!isLearningComplete}
            className="w-full bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-bold py-4 px-6 rounded-xl text-xl shadow-lg transition-transform transform hover:scale-105 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed disabled:scale-100"
          >
            Start Overlay
          </button>
        </div>
        
        {isLearningComplete ? (
           <p className="mt-8 text-green-400">Learning complete! Ready to start overlay.</p>
        ) : (
           <p className="mt-8 text-yellow-400">First time? Click "Learn Game Physics" to calibrate.</p>
        )}
      </div>
    </div>
  );
};
