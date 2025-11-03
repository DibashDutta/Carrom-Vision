
import React from 'react';
import type { Coin, Vector2D, AISuggestion } from '../types';
import { CoinType } from '../types';
import { BOARD_SIZE, COIN_RADIUS, STRIKER_RADIUS, POCKET_RADIUS, BOARD_PADDING, PREDICTION_LINE_COLORS } from '../constants';

interface PredictionOverlayProps {
  strikerPos: Vector2D;
  mousePos: Vector2D;
  coins: Coin[];
  isPredictionMode: boolean;
  opacity: number;
  aiSuggestion: AISuggestion | null;
}

// Simplified geometry functions
const getAngle = (p1: Vector2D, p2: Vector2D) => Math.atan2(p2.y - p1.y, p2.x - p1.x);
const getDistance = (p1: Vector2D, p2: Vector2D) => Math.hypot(p1.x - p2.x, p1.y - p2.y);
const toDegrees = (rad: number) => (rad * 180) / Math.PI;
const toRadians = (deg: number) => (deg * Math.PI) / 180;

const POCKETS = [
    { x: BOARD_PADDING, y: BOARD_PADDING },
    { x: BOARD_SIZE - BOARD_PADDING, y: BOARD_PADDING },
    { x: BOARD_PADDING, y: BOARD_SIZE - BOARD_PADDING },
    { x: BOARD_SIZE - BOARD_PADDING, y: BOARD_SIZE - BOARD_PADDING },
];

export const PredictionOverlay: React.FC<PredictionOverlayProps> = ({
  strikerPos,
  mousePos,
  coins,
  isPredictionMode,
  opacity,
  aiSuggestion,
}) => {
  if (!isPredictionMode) return null;

  // Determine angle from user mouse or AI suggestion
  let angleRad: number;
  if(aiSuggestion){
    angleRad = toRadians(aiSuggestion.angle - 90); // Adjust for SVG coordinate system
  } else {
    angleRad = getAngle(strikerPos, mousePos);
  }

  const MAX_LINE_LENGTH = BOARD_SIZE * 2;
  const strikerLineEnd: Vector2D = {
    x: strikerPos.x + Math.cos(angleRad) * MAX_LINE_LENGTH,
    y: strikerPos.y + Math.sin(angleRad) * MAX_LINE_LENGTH,
  };

  // Simplified collision detection
  let firstCollision: { coin: Coin; point: Vector2D; dist: number } | null = null;
  
  for (const coin of coins) {
      const distToLine = Math.abs(
          (strikerLineEnd.y - strikerPos.y) * coin.position.x -
          (strikerLineEnd.x - strikerPos.x) * coin.position.y +
          strikerLineEnd.x * strikerPos.y -
          strikerLineEnd.y * strikerPos.x
      ) / getDistance(strikerPos, strikerLineEnd);

      if (distToLine < COIN_RADIUS + STRIKER_RADIUS) {
          const strikerToCoin: Vector2D = { x: coin.position.x - strikerPos.x, y: coin.position.y - strikerPos.y };
          const lineDir: Vector2D = { x: strikerLineEnd.x - strikerPos.x, y: strikerLineEnd.y - strikerPos.y };

          const dotProduct = strikerToCoin.x * lineDir.x + strikerToCoin.y * lineDir.y;

          if (dotProduct > 0) { // Check if coin is in front of striker
              const dist = getDistance(strikerPos, coin.position);
              if (!firstCollision || dist < firstCollision.dist) {
                  firstCollision = { coin, point: coin.position, dist };
              }
          }
      }
  }

  const renderPath = (start: Vector2D, angle: number, color: string, forCoin: boolean = false) => {
    let currentPos = { ...start };
    let currentAngle = angle;
    let path = `M ${start.x} ${start.y}`;
    let pocketGlow: Vector2D | null = null;

    for (let i = 0; i < 2; i++) { // Max 1 rebound
        const endX = currentPos.x + Math.cos(currentAngle) * MAX_LINE_LENGTH;
        const endY = currentPos.y + Math.sin(currentAngle) * MAX_LINE_LENGTH;
        
        // Wall collision
        let t = Infinity;
        let wall: 'T' | 'B' | 'L' | 'R' | null = null;

        if (endY < BOARD_PADDING) { const t_ = (BOARD_PADDING - currentPos.y) / (endY - currentPos.y); if (t_ < t) { t = t_; wall = 'T'; } }
        if (endY > BOARD_SIZE - BOARD_PADDING) { const t_ = (BOARD_SIZE - BOARD_PADDING - currentPos.y) / (endY - currentPos.y); if (t_ < t) { t = t_; wall = 'B'; } }
        if (endX < BOARD_PADDING) { const t_ = (BOARD_PADDING - currentPos.x) / (endX - currentPos.x); if (t_ < t) { t = t_; wall = 'L'; } }
        if (endX > BOARD_SIZE - BOARD_PADDING) { const t_ = (BOARD_SIZE - BOARD_PADDING - currentPos.x) / (endX - currentPos.x); if (t_ < t) { t = t_; wall = 'R'; } }

        const intersect: Vector2D = {
            x: currentPos.x + t * (endX - currentPos.x),
            y: currentPos.y + t * (endY - currentPos.y),
        };

        // Pocket check
        for (const pocket of POCKETS) {
            if (getDistance(intersect, pocket) < POCKET_RADIUS * 1.5) {
                pocketGlow = pocket;
                path += ` L ${intersect.x} ${intersect.y}`;
                return { path, pocketGlow };
            }
        }

        path += ` L ${intersect.x} ${intersect.y}`;
        currentPos = intersect;

        if (wall === 'T' || wall === 'B') currentAngle = -currentAngle;
        if (wall === 'L' || wall === 'R') currentAngle = Math.PI - currentAngle;
    }
    return { path, pocketGlow };
  };

  const strikerPathData = renderPath(strikerPos, angleRad, PREDICTION_LINE_COLORS.striker);
  let coinPathData: { path: string, pocketGlow: Vector2D | null } | null = null;

  if (firstCollision) {
    const impactAngle = getAngle(strikerPos, firstCollision.coin.position);
    coinPathData = renderPath(firstCollision.coin.position, impactAngle, PREDICTION_LINE_COLORS[firstCollision.coin.type], true);
  }
  
  const allPocketGlows = [strikerPathData.pocketGlow, coinPathData?.pocketGlow].filter(p => p !== null) as Vector2D[];
  
  return (
    <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ opacity }}>
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      
      {/* Pocket Glows */}
      {allPocketGlows.map((pos, i) => (
        <circle key={i} cx={pos.x} cy={pos.y} r={POCKET_RADIUS} fill="rgba(74, 222, 128, 0.7)" filter="url(#glow)" />
      ))}
      
      {/* Striker initial line */}
      <path d={strikerPathData.path} stroke={PREDICTION_LINE_COLORS.striker} strokeWidth="2" strokeDasharray="5,5" fill="none" />
      
      {/* Coin path after collision */}
      {firstCollision && coinPathData && (
          <path d={coinPathData.path} stroke={PREDICTION_LINE_COLORS[firstCollision.coin.type]} strokeWidth="2" fill="none" />
      )}
      
      {/* AI Suggestion Highlight */}
      {aiSuggestion && (
        <>
            <circle cx={aiSuggestion.targetCoin.x} cy={aiSuggestion.targetCoin.y} r={COIN_RADIUS + 5} fill="none" stroke="yellow" strokeWidth="3" strokeDasharray="4,4" />
            <path d={strikerPathData.path} stroke="yellow" strokeWidth="3" fill="none" />
            {coinPathData && (
                 <path d={coinPathData.path} stroke="yellow" strokeWidth="2.5" fill="none" strokeDasharray="6,6" />
            )}
        </>
      )}

    </svg>
  );
};
