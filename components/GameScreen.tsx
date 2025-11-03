import React, { useState, useEffect, useRef, useCallback } from 'react';
// FIX: Moved `AppPhase` from a type-only import to a value import because it is used in runtime comparisons.
import type { Coin, Vector2D, AISuggestion, GameState } from '../types';
import { AppPhase, CoinType } from '../types';
import { BOARD_SIZE, COIN_RADIUS, STRIKER_RADIUS, BASELINE_Y_OFFSET, COIN_COLORS } from '../constants';
import { getShotSuggestion } from '../services/geminiService';
import { PredictionOverlay } from './PredictionOverlay';
import { SettingsIcon } from './icons/SettingsIcon';
import { SettingsModal } from './SettingsModal';


const initialCoins: Coin[] = [
  // Center
  { id: 'q', position: { x: 300, y: 300 }, type: CoinType.QUEEN },
  // Surrounding queen
  { id: 'w1', position: { x: 300, y: 300 - COIN_RADIUS * 2.2 }, type: CoinType.WHITE },
  { id: 'w2', position: { x: 300, y: 300 + COIN_RADIUS * 2.2 }, type: CoinType.WHITE },
  { id: 'b1', position: { x: 300 - COIN_RADIUS * 2.2, y: 300 }, type: CoinType.BLACK },
  { id: 'b2', position: { x: 300 + COIN_RADIUS * 2.2, y: 300 }, type: CoinType.BLACK },
  // Outer ring
  { id: 'w3', position: { x: 265, y: 265 }, type: CoinType.WHITE },
  { id: 'w4', position: { x: 335, y: 265 }, type: CoinType.WHITE },
  { id: 'w5', position: { x: 265, y: 335 }, type: CoinType.WHITE },
  { id: 'w6', position: { x: 335, y: 335 }, type: CoinType.WHITE },
  { id: 'b3', position: { x: 300, y: 245 }, type: CoinType.BLACK },
  { id: 'b4', position: { x: 300, y: 355 }, type: CoinType.BLACK },
  { id: 'b5', position: { x: 245, y: 300 }, type: CoinType.BLACK },
  { id: 'b6', position: { x: 355, y: 300 }, type: CoinType.BLACK },
];


export const GameScreen: React.FC<{
  phase: AppPhase,
  onLearningComplete: () => void
}> = ({ phase, onLearningComplete }) => {
  const [coins, setCoins] = useState<Coin[]>(initialCoins);
  const [strikerPos, setStrikerPos] = useState<Vector2D>({ x: BOARD_SIZE / 2, y: BOARD_SIZE - BASELINE_Y_OFFSET });
  const [mousePos, setMousePos] = useState<Vector2D>({ x: BOARD_SIZE / 2, y: BOARD_SIZE / 2 });
  const boardRef = useRef<HTMLDivElement>(null);
  
  const [isLearningComplete, setIsLearningComplete] = useState(false);
  const [learningProgress, setLearningProgress] = useState(0);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [lineOpacity, setLineOpacity] = useState(0.7);

  const [aiSuggestion, setAiSuggestion] = useState<AISuggestion | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);

  useEffect(() => {
    if (phase === AppPhase.LEARNING && !isLearningComplete) {
      const interval = setInterval(() => {
        setLearningProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsLearningComplete(true);
            onLearningComplete();
            return 100;
          }
          return prev + 10;
        });
      }, 500);
      return () => clearInterval(interval);
    }
  }, [phase, isLearningComplete, onLearningComplete]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (boardRef.current) {
      const rect = boardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMousePos({ x, y });
    }
  };
  
  const handleResetLearning = () => {
    localStorage.removeItem('carromVisionLearningComplete');
    setIsLearningComplete(false);
    setLearningProgress(0);
    setIsSettingsOpen(false);
    // In a real app, you'd likely want to restart the phase, here we just reset state
    alert("Learning data has been reset. Please restart the learning process from the home screen.");
  };

  const handleGetSuggestion = useCallback(async () => {
    setIsSuggesting(true);
    setAiSuggestion(null);
    const gameState: GameState = {
        coins: coins,
        striker: strikerPos,
    };
    const suggestion = await getShotSuggestion(gameState);
    setAiSuggestion(suggestion);
    setIsSuggesting(false);
  }, [coins, strikerPos]);

  const isPredictionMode = phase === AppPhase.PLAYING;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gray-900 font-sans">
        <div className="relative" ref={boardRef} onMouseMove={handleMouseMove}>
            {/* Carrom Board */}
            <div
                className="bg-[#c49a6c] rounded-lg shadow-2xl overflow-hidden border-4 border-[#5a3a22]"
                style={{ width: BOARD_SIZE, height: BOARD_SIZE }}
            >
                {/* Board surface */}
                <div className="w-full h-full relative">
                    {/* Pockets */}
                    <div className="absolute top-2 left-2 w-12 h-12 bg-black rounded-full"></div>
                    <div className="absolute top-2 right-2 w-12 h-12 bg-black rounded-full"></div>
                    <div className="absolute bottom-2 left-2 w-12 h-12 bg-black rounded-full"></div>
                    <div className="absolute bottom-2 right-2 w-12 h-12 bg-black rounded-full"></div>

                    {/* Center Circle */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 border-4 border-red-700 rounded-full flex items-center justify-center">
                        <div className="w-10 h-10 bg-red-700 rounded-full"></div>
                    </div>
                    
                    {/* Baselines */}
                    <div className="absolute left-[100px] right-[100px] top-[100px] h-1 border-t-2 border-b-2 border-black"></div>
                    <div className="absolute left-[100px] right-[100px] bottom-[100px] h-1 border-t-2 border-b-2 border-black"></div>
                    <div className="absolute top-[100px] bottom-[100px] left-[100px] w-1 border-l-2 border-r-2 border-black"></div>
                    <div className="absolute top-[100px] bottom-[100px] right-[100px] w-1 border-l-2 border-r-2 border-black"></div>


                    {/* Coins */}
                    {coins.map(coin => (
                        <div
                            key={coin.id}
                            className="absolute rounded-full border-2 border-black/20"
                            style={{
                                width: COIN_RADIUS * 2,
                                height: COIN_RADIUS * 2,
                                left: coin.position.x - COIN_RADIUS,
                                top: coin.position.y - COIN_RADIUS,
                                backgroundColor: COIN_COLORS[coin.type],
                            }}
                        />
                    ))}

                    {/* Striker */}
                    <div
                        className="absolute rounded-full border-4 border-cyan-200 shadow-lg"
                        style={{
                        width: STRIKER_RADIUS * 2,
                        height: STRIKER_RADIUS * 2,
                        left: strikerPos.x - STRIKER_RADIUS,
                        top: strikerPos.y - STRIKER_RADIUS,
                        backgroundColor: COIN_COLORS[CoinType.STRIKER],
                        }}
                    />
                </div>
            </div>

            {overlayVisible && (
              <PredictionOverlay
                strikerPos={strikerPos}
                mousePos={mousePos}
                coins={coins}
                isPredictionMode={isPredictionMode}
                opacity={lineOpacity}
                aiSuggestion={aiSuggestion}
              />
            )}
            
            {phase === AppPhase.LEARNING && (
              <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white rounded-lg">
                  <h3 className="text-3xl font-bold mb-4 text-cyan-400">Learning Game Physics...</h3>
                  <div className="w-3/4 bg-gray-700 rounded-full h-4 mb-4">
                      <div className="bg-cyan-500 h-4 rounded-full" style={{ width: `${learningProgress}%`, transition: 'width 0.5s ease-in-out' }}></div>
                  </div>
                  <p className="text-lg">{learningProgress}% Complete</p>
                  {isLearningComplete && (
                      <div className="mt-6 p-4 bg-green-800/80 rounded-lg text-center animate-pulse">
                          <p className="font-bold text-xl">Learning Complete!</p>
                          <p>Please close and reopen Carrom Pool through Carrom Vision.</p>
                      </div>
                  )}
              </div>
            )}
        </div>

        <div className="mt-4 flex space-x-4 items-center">
            <button
                onClick={handleGetSuggestion}
                disabled={!isPredictionMode || isSuggesting}
                className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:scale-100"
            >
                {isSuggesting ? 'Analyzing...' : 'AI Suggest Shot'}
            </button>
             <button 
                onClick={() => setIsSettingsOpen(true)}
                className="p-3 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors"
                aria-label="Open settings"
             >
                <SettingsIcon className="text-white" />
            </button>
        </div>
        {aiSuggestion?.reasoning && (
          <div className="mt-4 p-3 bg-gray-800 border border-cyan-500 rounded-lg max-w-md text-center">
            <p className="text-sm text-cyan-300">AI Suggestion: <span className="text-white">{aiSuggestion.reasoning}</span></p>
          </div>
        )}

        <SettingsModal 
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            onResetLearning={handleResetLearning}
            opacity={lineOpacity}
            setOpacity={setLineOpacity}
            overlayVisible={overlayVisible}
            setOverlayVisible={setOverlayVisible}
        />
    </div>
  );
};