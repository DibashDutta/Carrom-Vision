
import React, { useState, useEffect, useCallback } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { GameScreen } from './components/GameScreen';
import { AppPhase } from './types';

function App() {
  const [phase, setPhase] = useState<AppPhase>(AppPhase.HOME);
  const [isLearningComplete, setIsLearningComplete] = useState<boolean>(false);

  useEffect(() => {
    const learningStatus = localStorage.getItem('carromVisionLearningComplete');
    if (learningStatus === 'true') {
      setIsLearningComplete(true);
    }
  }, []);

  const handleStartLearning = () => {
    setPhase(AppPhase.LEARNING);
  };

  const handleStartOverlay = () => {
    if (isLearningComplete) {
      setPhase(AppPhase.PLAYING);
    } else {
      alert("Please complete the 'Learn Game Physics' step first.");
    }
  };

  const handleLearningComplete = useCallback(() => {
    localStorage.setItem('carromVisionLearningComplete', 'true');
    setIsLearningComplete(true);
    // Automatically transition back home after a delay to show the message
    setTimeout(() => {
      setPhase(AppPhase.HOME);
    }, 3000);
  }, []);

  const renderContent = () => {
    switch (phase) {
      case AppPhase.LEARNING:
      case AppPhase.PLAYING:
        return <GameScreen phase={phase} onLearningComplete={handleLearningComplete} />;
      case AppPhase.HOME:
      default:
        return (
          <HomeScreen
            onStartLearning={handleStartLearning}
            onStartOverlay={handleStartOverlay}
            isLearningComplete={isLearningComplete}
          />
        );
    }
  };

  return (
    <div className="w-screen h-screen bg-gray-900 text-white overflow-hidden">
      {renderContent()}
    </div>
  );
}

export default App;
