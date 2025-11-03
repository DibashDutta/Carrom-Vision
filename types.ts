
export enum AppPhase {
  HOME,
  LEARNING,
  PLAYING,
}

export enum CoinType {
  WHITE = 'white',
  BLACK = 'black',
  QUEEN = 'red',
  STRIKER = 'striker',
}

export interface Vector2D {
  x: number;
  y: number;
}

export interface Coin {
  id: string;
  position: Vector2D;
  type: CoinType;
}

export interface GameState {
  coins: Coin[];
  striker: Vector2D;
}

export interface AISuggestion {
  targetCoin: Vector2D;
  angle: number;
  reasoning: string;
}
