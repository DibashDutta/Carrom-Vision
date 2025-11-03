
import { CoinType } from './types';

export const BOARD_SIZE = 600;
export const BOARD_PADDING = 50;
export const BOARD_BORDER_WIDTH = 25;
export const POCKET_RADIUS = 25;
export const COIN_RADIUS = 15;
export const STRIKER_RADIUS = 20;
export const CENTER_CIRCLE_RADIUS = 75;
export const BASELINE_Y_OFFSET = 100;

export const POCKETS = [
  { x: BOARD_PADDING, y: BOARD_PADDING },
  { x: BOARD_SIZE - BOARD_PADDING, y: BOARD_PADDING },
  { x: BOARD_PADDING, y: BOARD_SIZE - BOARD_PADDING },
  { x: BOARD_SIZE - BOARD_PADDING, y: BOARD_SIZE - BOARD_PADDING },
];

export const COIN_COLORS: Record<CoinType, string> = {
  [CoinType.WHITE]: '#f0e6d2',
  [CoinType.BLACK]: '#333333',
  [CoinType.QUEEN]: '#e53e3e',
  [CoinType.STRIKER]: '#63b3ed',
};

export const PREDICTION_LINE_COLORS: Record<CoinType, string> = {
    [CoinType.WHITE]: 'rgba(255, 255, 255, 0.7)',
    [CoinType.BLACK]: 'rgba(200, 200, 200, 0.7)', // Using a lighter gray for visibility on dark board
    [CoinType.QUEEN]: 'rgba(255, 100, 100, 0.7)',
    [CoinType.STRIKER]: 'rgba(99, 179, 237, 0.7)',
}
